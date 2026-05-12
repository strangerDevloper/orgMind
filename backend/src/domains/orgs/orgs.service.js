import prisma from '../../config/db.js'
import { PLAN_LIMITS } from '../usage/usage.service.js'

export async function createOrg(userId, name, context) {
  const user = await prisma.user.findUnique({ where: { id: userId } })

  if (!user) {
    const error = new Error('User not found')
    error.statusCode = 404
    throw error
  }

  const limit = PLAN_LIMITS[user.plan]
  const existingOrgCount = await prisma.organization.count({
    where: { userId }
  })

  if (existingOrgCount >= limit.orgs) {
    const error = new Error('Organization limit reached for this plan')
    error.statusCode = 403
    error.code = 'plan_limit_exceeded'
    throw error
  }

  const org = await prisma.organization.create({
    data: {
      userId,
      name: name || 'My Organization',
      context: context || null
    },
    include: {
      agents: true
    }
  })

  return {
    ...org,
    agentCount: org.agents.length
  }
}

export async function getOrgs(userId) {
  const orgs = await prisma.organization.findMany({
    where: { userId },
    include: {
      agents: true
    }
  })

  return orgs.map((org) => ({
    ...org,
    agentCount: org.agents.length,
    agents: undefined
  }))
}

export async function getOrg(orgId, userId) {
  const org = await prisma.organization.findFirst({
    where: {
      id: orgId,
      userId
    },
    include: {
      agents: true
    }
  })

  if (!org) {
    const error = new Error('Organization not found')
    error.statusCode = 404
    throw error
  }

  return {
    ...org,
    agentCount: org.agents.length,
    agents: undefined
  }
}

export async function updateOrg(orgId, userId, data) {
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

  const updatedOrg = await prisma.organization.update({
    where: { id: orgId },
    data: {
      name: data.name ?? undefined,
      context: data.context ?? undefined,
      canvasState: data.canvasState ?? undefined,
      businessProfile: data.businessProfile ?? undefined
    },
    include: {
      agents: true
    }
  })

  return {
    ...updatedOrg,
    agentCount: updatedOrg.agents.length,
    agents: undefined
  }
}

export async function deleteOrg(orgId, userId) {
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

  await prisma.organization.delete({
    where: { id: orgId }
  })

  return { message: 'deleted' }
}
