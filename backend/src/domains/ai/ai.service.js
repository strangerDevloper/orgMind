import prisma from '../../config/db.js'
import { config } from '../../config/env.js'
import { decrypt } from '../../config/encryption.js'
import { callProvider } from '../../providers/index.js'
import { buildSystemPrompt } from './systemPrompt.builder.js'
import { shouldExtract, runExtraction } from './extraction.service.js'
import { PLAN_LIMITS, checkMessageLimit, getMonthlyUsage } from '../usage/usage.service.js'

// ─── Helpers ─────────────────────────────────────────────────────────────────

function resolveApiKey(agent, user) {
  const planSupportsByok = ['PRO', 'TEAM', 'ENTERPRISE'].includes(user.plan)
  if (planSupportsByok && agent.byokKey) {
    try { return decrypt(agent.byokKey) } catch { /* fall through to server key */ }
  }
  const keys = {
    CLAUDE: config.ANTHROPIC_API_KEY,
    OPENAI: config.OPENAI_API_KEY,
    GEMINI: config.GEMINI_API_KEY,
    GROQ:   config.GROQ_API_KEY,
  }
  return keys[agent.provider] || config.ANTHROPIC_API_KEY
}

function isByok(agent, user) {
  const planSupportsByok = ['PRO', 'TEAM', 'ENTERPRISE'].includes(user.plan)
  return !!(planSupportsByok && agent.byokKey)
}

// ─── Chat ────────────────────────────────────────────────────────────────────

export async function chat(orgId, agentInstanceId, userId, message) {
  // 1. Load org, verify ownership
  const org = await prisma.organization.findFirst({ where: { id: orgId, userId } })
  if (!org) {
    const err = new Error('Organization not found'); err.statusCode = 404; throw err
  }

  // 2. Load agent, verify it belongs to this org
  const agent = await prisma.agentInstance.findUnique({ where: { id: agentInstanceId } })
  if (!agent || agent.organizationId !== orgId) {
    const err = new Error('Agent not found'); err.statusCode = 404; throw err
  }

  // 3. Load user, check monthly limit
  const user = await prisma.user.findUnique({ where: { id: userId } })
  await checkMessageLimit(userId, user.plan)

  // 4. Resolve API key (BYOK or server key)
  const apiKey  = resolveApiKey(agent, user)
  const usedByok = isByok(agent, user)

  // 5. Build dynamic system prompt
  const systemPrompt = buildSystemPrompt(agent.agentDefId, org.context, org.businessProfile)

  // 6. Call provider with full chat history
  const chatHistory = Array.isArray(agent.chatHistory) ? agent.chatHistory : []
  const messages = [...chatHistory, { role: 'user', content: message }]
  const result = await callProvider(agent.provider, systemPrompt, messages, apiKey)

  // 7. Persist updated history + increment messageCount
  const newHistory = [...messages, { role: 'assistant', content: result.reply }]
  const newMessageCount = agent.messageCount + 1
  await prisma.agentInstance.update({
    where: { id: agentInstanceId },
    data: { chatHistory: newHistory, messageCount: newMessageCount },
  })

  // 8. Log usage
  await prisma.usageLog.create({
    data: { userId, agentId: agentInstanceId, provider: agent.provider,
            tokens: result.tokensUsed, type: 'chat', byok: usedByok },
  })

  // 9. Write chat Activity
  await prisma.activity.create({
    data: { organizationId: orgId, type: 'chat', agentDefId: agent.agentDefId,
            summary: result.reply.slice(0, 120), payload: {} },
  })

  // 10. Flag decision if reply contains recommendation signal
  const lower = result.reply.toLowerCase()
  if (lower.includes('i recommend') || lower.includes('you should') || lower.includes('decision:')) {
    await prisma.activity.create({
      data: { organizationId: orgId, type: 'decision_flagged', agentDefId: agent.agentDefId,
              summary: result.reply.slice(0, 120), payload: {} },
    })
  }

  // 11. Smart extraction — non-blocking, fire and forget
  if (shouldExtract(message, newMessageCount, false)) {
    runExtraction(orgId, newHistory).catch(e => console.error('Extraction error:', e))
  }

  // 12. Compute remaining messages
  const used = await getMonthlyUsage(userId)
  const limit = PLAN_LIMITS[user.plan]?.messages ?? 50
  const messagesRemaining = Math.max(0, limit - used)

  return { reply: result.reply, model: result.model, tokensUsed: result.tokensUsed, messagesRemaining }
}

// ─── Broadcast ───────────────────────────────────────────────────────────────

export async function broadcast(orgId, userId, message) {
  // 1. Authenticate & check plan
  const org = await prisma.organization.findFirst({ where: { id: orgId, userId } })
  if (!org) {
    const err = new Error('Organization not found'); err.statusCode = 404; throw err
  }

  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!PLAN_LIMITS[user.plan]?.broadcast) {
    const err = new Error('Broadcast requires Pro plan or higher')
    err.statusCode = 403
    err.body = { error: 'plan_limit_exceeded', upgradeRequired: true, currentPlan: user.plan, feature: 'broadcast' }
    throw err
  }

  await checkMessageLimit(userId, user.plan)

  // 2. Load all agents for the org
  const agents = await prisma.agentInstance.findMany({ where: { organizationId: orgId } })
  if (agents.length === 0) return { results: [] }

  // 3 & 4. Fan out with Promise.all — each agent uses its own provider / key
  const results = await Promise.all(agents.map(async (agent) => {
    try {
      const apiKey  = resolveApiKey(agent, user)
      const usedByok = isByok(agent, user)
      const systemPrompt = buildSystemPrompt(agent.agentDefId, org.context, org.businessProfile)
      const chatHistory = Array.isArray(agent.chatHistory) ? agent.chatHistory : []
      const messages = [...chatHistory, { role: 'user', content: message }]
      const result = await callProvider(agent.provider, systemPrompt, messages, apiKey)

      // 5. Persist each agent's updated history
      const newHistory = [...messages, { role: 'assistant', content: result.reply }]
      const newMessageCount = agent.messageCount + 1
      await prisma.agentInstance.update({
        where: { id: agent.id },
        data: { chatHistory: newHistory, messageCount: newMessageCount },
      })

      // 8. Log usage per agent
      await prisma.usageLog.create({
        data: { userId, agentId: agent.id, provider: agent.provider,
                tokens: result.tokensUsed, type: 'broadcast', byok: usedByok },
      })

      // 7. Extraction unconditional for broadcast — always high-signal
      runExtraction(orgId, newHistory).catch(e => console.error('Extraction error:', e))

      return { agentInstanceId: agent.id, agentDefId: agent.agentDefId, reply: result.reply, model: result.model }
    } catch (err) {
      console.error(`Broadcast failed for agent ${agent.id}:`, err)
      return { agentInstanceId: agent.id, agentDefId: agent.agentDefId, reply: null, error: err.message }
    }
  }))

  // 9. One broadcast Activity record
  await prisma.activity.create({
    data: {
      organizationId: orgId,
      type: 'broadcast',
      summary: message.slice(0, 120),
      payload: { responses: results.map(r => ({ agentDefId: r.agentDefId, reply: r.reply?.slice(0, 120) ?? null })) },
    },
  })

  return { results }
}
