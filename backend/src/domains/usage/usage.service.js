import prisma from '../../config/db.js'

export const PLAN_LIMITS = {
  FREE: {
    orgs: 1,
    agents: 5,
    messages: 50,
    broadcast: false,
    memory: false,
    byok: false,
    activityItems: 20
  },
  PRO: {
    orgs: 5,
    agents: 20,
    messages: 500,
    broadcast: true,
    memory: true,
    byok: true,
    activityItems: Infinity
  },
  TEAM: {
    orgs: 20,
    agents: 50,
    messages: 2000,
    broadcast: true,
    memory: true,
    byok: true,
    activityItems: Infinity
  },
  ENTERPRISE: {
    orgs: Infinity,
    agents: Infinity,
    messages: Infinity,
    broadcast: true,
    memory: true,
    byok: true,
    activityItems: Infinity
  }
}

export async function getMonthlyUsage(userId) {
  const now = new Date()
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)

  const usage = await prisma.usageLog.aggregate({
    where: {
      userId,
      createdAt: { gte: monthStart }
    },
    _sum: {
      tokens: true
    },
    _count: true
  })

  return {
    messageCount: usage._count || 0,
    tokenCount: usage._sum.tokens || 0
  }
}

export async function getUsageStats(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId }
  })

  if (!user) {
    const error = new Error('User not found')
    error.statusCode = 404
    throw error
  }

  const usage = await getMonthlyUsage(userId)
  const limit = PLAN_LIMITS[user.plan]

  const now = new Date()
  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1)

  return {
    messagesThisMonth: usage.messageCount,
    limit: limit.messages,
    plan: user.plan,
    resetDate: nextMonth.toISOString(),
    percentUsed: limit.messages === Infinity ? 0 : Math.round((usage.messageCount / limit.messages) * 100)
  }
}

export async function checkMessageLimit(userId, plan) {
  const limit = PLAN_LIMITS[plan]

  if (limit.messages === Infinity) {
    return
  }

  const usage = await getMonthlyUsage(userId)

  if (usage.messageCount >= limit.messages) {
    const error = new Error(`Message limit (${limit.messages}) reached for ${plan} plan`)
    error.statusCode = 429
    error.code = 'plan_limit_exceeded'
    throw error
  }
}
