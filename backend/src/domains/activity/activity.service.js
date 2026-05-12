import prisma from '../../config/db.js'
import { PLAN_LIMITS } from '../usage/usage.service.js'

export async function createActivity(orgId, type, summary, payload, agentDefId) {
  const activity = await prisma.activity.create({
    data: {
      organizationId: orgId,
      type,
      summary,
      payload: payload || {},
      agentDefId: agentDefId || null
    }
  })

  return activity
}

export async function getActivities(orgId, userId, cursor, limit = 20, plan = 'FREE') {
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

  const planLimit = PLAN_LIMITS[plan]

  const activities = await prisma.activity.findMany({
    where: { organizationId: orgId },
    take: Math.min(limit, planLimit.activityItems === Infinity ? limit : planLimit.activityItems),
    skip: cursor ? 1 : 0,
    cursor: cursor ? { id: cursor } : undefined,
    orderBy: { createdAt: 'desc' }
  })

  const nextCursor =
    activities.length === limit && activities.length > 0
      ? activities[activities.length - 1].id
      : null

  return {
    activities,
    nextCursor
  }
}
