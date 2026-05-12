import crypto from 'crypto'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

function decryptWithKey(encryptedData, key) {
  const parts = encryptedData.split(':')
  if (parts.length !== 3) {
    throw new Error('Invalid encrypted data format')
  }

  const iv = Buffer.from(parts[0], 'hex')
  const authTag = Buffer.from(parts[1], 'hex')
  const encrypted = parts[2]

  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv)
  decipher.setAuthTag(authTag)

  let decrypted = decipher.update(encrypted, 'hex', 'utf8')
  decrypted += decipher.final('utf8')

  return decrypted
}

function encryptWithKey(text, key) {
  const iv = crypto.randomBytes(16)
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv)

  let encrypted = cipher.update(text, 'utf8', 'hex')
  encrypted += cipher.final('hex')

  const authTag = cipher.getAuthTag()

  return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`
}

async function rotateEncryptionKey() {
  const oldKey = process.env.OLD_ENCRYPTION_KEY
  const newKey = process.env.NEW_ENCRYPTION_KEY

  if (!oldKey || !newKey) {
    throw new Error('OLD_ENCRYPTION_KEY and NEW_ENCRYPTION_KEY must be set in environment')
  }

  const oldKeyBuf = Buffer.from(oldKey, 'hex')
  const newKeyBuf = Buffer.from(newKey, 'hex')

  if (oldKeyBuf.length !== 32 || newKeyBuf.length !== 32) {
    throw new Error('Both keys must be 32 bytes (64 hex characters)')
  }

  const agents = await prisma.agentInstance.findMany({
    where: {
      byokKey: { not: null }
    }
  })

  console.log(`Found ${agents.length} agents with BYOK keys`)

  let rotated = 0
  for (const agent of agents) {
    try {
      const decrypted = decryptWithKey(agent.byokKey, oldKeyBuf)
      const reencrypted = encryptWithKey(decrypted, newKeyBuf)

      await prisma.agentInstance.update({
        where: { id: agent.id },
        data: { byokKey: reencrypted }
      })

      rotated++
      console.log(`Rotated key for agent ${agent.id}`)
    } catch (err) {
      console.error(`Failed to rotate key for agent ${agent.id}:`, err.message)
    }
  }

  console.log(`Key rotation completed: ${rotated}/${agents.length} agents updated`)
}

rotateEncryptionKey()
  .catch((err) => {
    console.error('Rotation failed:', err)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
