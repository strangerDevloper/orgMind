import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const existingUser = await prisma.user.findUnique({
    where: { email: 'test@example.com' }
  })

  if (existingUser) {
    console.log('Test user already exists')
    return
  }

  const passwordHash = await bcrypt.hash('password123', 10)

  const user = await prisma.user.create({
    data: {
      email: 'test@example.com',
      passwordHash,
      name: 'Test User',
      plan: 'FREE'
    }
  })

  const org = await prisma.organization.create({
    data: {
      userId: user.id,
      name: 'Test Organization',
      context: 'A test organization for development'
    }
  })

  console.log(`Seed completed: User ${user.email}, Organization ${org.name}`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
