import prisma from '../../config/db.js'
import { encrypt, decrypt } from '../../config/encryption.js'
import { PLAN_LIMITS } from '../usage/usage.service.js'

function maskByokKey(agent) {
  if (!agent) return agent
  const copy = { ...agent }
  if (copy.byokKey) {
    copy.byokKey = '***masked***'
  }
  return copy
}

export async function getAgents(orgId, userId) {
  const org = await prisma.organization.findFirst({
    where: {
      id: orgId,
      userId
    }
  })

  if (!org) {
    const error = new Error('Organization not found')
    error.statusCode = 404
    throw error
  }

  const agents = await prisma.agentInstance.findMany({
    where: { organizationId: orgId }
  })

  return agents.map(maskByokKey)
}

export async function getAgent(orgId, agentId, userId) {
  const org = await prisma.organization.findFirst({
    where: {
      id: orgId,
      userId
    }
  })

  if (!org) {
    const error = new Error('Organization not found')
    error.statusCode = 404
    throw error
  }

  const agent = await prisma.agentInstance.findUnique({
    where: { id: agentId }
  })

  if (!agent || agent.organizationId !== orgId) {
    const error = new Error('Agent not found')
    error.statusCode = 404
    throw error
  }

  return maskByokKey(agent)
}

export async function createAgent(orgId, userId, data) {
  const org = await prisma.organization.findFirst({
    where: {
      id: orgId,
      userId
    }
  })

  if (!org) {
    const error = new Error('Organization not found')
    error.statusCode = 404
    throw error
  }

  const user = await prisma.user.findUnique({
    where: { id: userId }
  })

  const limit = PLAN_LIMITS[user.plan]
  const existingAgentCount = await prisma.agentInstance.count({
    where: { organizationId: orgId }
  })

  if (existingAgentCount >= limit.agents) {
    const error = new Error('Agent limit reached for this plan')
    error.statusCode = 403
    error.code = 'plan_limit_exceeded'
    throw error
  }

  const agent = await prisma.agentInstance.create({
    data: {
      organizationId: orgId,
      agentDefId: data.agentDefId,
      provider: data.provider || 'CLAUDE',
      byokKey: data.byokKey ? encrypt(data.byokKey) : null,
      nodePosition: data.nodePosition,
      chatHistory: [],
      messageCount: 0
    }
  })

  return maskByokKey(agent)
}

export async function updateAgent(orgId, agentId, userId, data) {
  const org = await prisma.organization.findFirst({
    where: {
      id: orgId,
      userId
    }
  })

  if (!org) {
    const error = new Error('Organization not found')
    error.statusCode = 404
    throw error
  }

  const agent = await prisma.agentInstance.findUnique({
    where: { id: agentId }
  })

  if (!agent || agent.organizationId !== orgId) {
    const error = new Error('Agent not found')
    error.statusCode = 404
    throw error
  }

  const updateData = {}
  if (data.provider !== undefined) updateData.provider = data.provider
  if (data.nodePosition !== undefined) updateData.nodePosition = data.nodePosition
  if (data.chatHistory !== undefined) updateData.chatHistory = data.chatHistory
  if (data.byokKey !== undefined) {
    updateData.byokKey = data.byokKey ? encrypt(data.byokKey) : null
  }

  const updated = await prisma.agentInstance.update({
    where: { id: agentId },
    data: updateData
  })

  return maskByokKey(updated)
}

export async function deleteAgent(orgId, agentId, userId) {
  const org = await prisma.organization.findFirst({
    where: {
      id: orgId,
      userId
    }
  })

  if (!org) {
    const error = new Error('Organization not found')
    error.statusCode = 404
    throw error
  }

  const agent = await prisma.agentInstance.findUnique({
    where: { id: agentId }
  })

  if (!agent || agent.organizationId !== orgId) {
    const error = new Error('Agent not found')
    error.statusCode = 404
    throw error
  }

  await prisma.agentInstance.delete({
    where: { id: agentId }
  })

  return { message: 'deleted' }
}

export function getDecryptedByokKey(agent) {
  if (!agent.byokKey) return null
  try {
    return decrypt(agent.byokKey)
  } catch {
    return null
  }
}
