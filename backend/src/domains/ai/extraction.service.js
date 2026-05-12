/**
 * Smart extraction service
 * Extracts business facts from conversations and merges them into
 * the organization's businessProfile.
 *
 * Always uses the server's Anthropic key — never BYOK — so extraction
 * cost is predictable and bounded to max_tokens: 300 per call.
 */

import Anthropic from '@anthropic-ai/sdk'
import prisma from '../../config/db.js'
import { config } from '../../config/env.js'

// ─── Trigger Logic ────────────────────────────────────────────────────────────

const BUSINESS_SIGNALS = [
  'we decided', 'our product', 'our customers', 'we launched',
  'our revenue', "we're building", 'our team', 'we raised',
  'our users', 'we pivoted', 'our pricing', 'we hired',
]

export function shouldExtract(message, messageCount, isBroadcast) {
  if (isBroadcast) return true                                   // always extract on broadcast
  if (messageCount % 5 === 0) return true                       // every 5th message
  const lower = (message || '').toLowerCase()
  return BUSINESS_SIGNALS.some(s => lower.includes(s))          // keyword signal
}

// ─── Extraction ───────────────────────────────────────────────────────────────

const EXTRACTION_SYSTEM_PROMPT = `You are a business intelligence extractor. Given a short conversation between a user and their AI business advisor, extract any new facts about the user's business. Look for: company name, industry, stage (idea/pre-revenue/early/growth/scaling), products, target customers, challenges, key metrics (revenue, users, burn rate), or decisions made. Return only a valid JSON object with the keys you found. If nothing new is present, return {}. Do not invent or infer facts not explicitly stated.`

export async function runExtraction(orgId, fullChatHistory) {
  const org = await prisma.organization.findUnique({ where: { id: orgId } })
  if (!org) return

  // Use only the last 3 message pairs (6 messages max) to keep context short
  const recentMessages = fullChatHistory.slice(-6)
  if (recentMessages.length === 0) return

  try {
    // Always use server's Anthropic key — never BYOK
    const client = new Anthropic({ apiKey: config.ANTHROPIC_API_KEY })

    const response = await client.messages.create({
      model: 'claude-3-5-haiku-20241022',  // cheap + fast for extraction
      max_tokens: 300,
      system: EXTRACTION_SYSTEM_PROMPT,
      messages: recentMessages.map(m => ({
        role: m.role === 'user' ? 'user' : 'assistant',
        content: m.content,
      })),
    })

    const text = response.content[0]?.text || ''
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (!jsonMatch) return

    let extracted
    try { extracted = JSON.parse(jsonMatch[0]) } catch { return }

    if (!extracted || Object.keys(extracted).length === 0) return

    // Deep-merge extracted facts into existing businessProfile
    const oldProfile = org.businessProfile || {}
    const newProfile = deepMerge(oldProfile, extracted)

    // Determine which fields actually changed
    const changedFields = Object.keys(extracted).filter(k => {
      const oldVal = JSON.stringify(oldProfile[k])
      const newVal = JSON.stringify(newProfile[k])
      return oldVal !== newVal
    })

    if (changedFields.length === 0) return

    // Persist updated profile
    await prisma.organization.update({
      where: { id: orgId },
      data: { businessProfile: newProfile },
    })

    // Log a memory_update Activity
    await prisma.activity.create({
      data: {
        organizationId: orgId,
        type: 'memory_update',
        summary: `Business profile updated: ${changedFields.join(', ')}`,
        payload: { changedFields, extracted },
      },
    })
  } catch (err) {
    console.error('Extraction failed (non-fatal):', err.message)
  }
}

// ─── Deep Merge ───────────────────────────────────────────────────────────────
// Arrays: append without duplicating
// Strings: overwrite only if new value is non-empty
// Objects: recurse

function deepMerge(target, source) {
  const result = { ...target }

  for (const key of Object.keys(source)) {
    const srcVal = source[key]
    if (srcVal === null || srcVal === undefined) continue

    if (Array.isArray(srcVal)) {
      const existing = Array.isArray(result[key]) ? result[key] : []
      // Append new items, skip duplicates
      const newItems = srcVal.filter(v => v && !existing.includes(v))
      result[key] = [...existing, ...newItems]
    } else if (typeof srcVal === 'string') {
      if (srcVal.trim()) result[key] = srcVal  // only overwrite if non-empty
    } else if (typeof srcVal === 'object') {
      result[key] = deepMerge(result[key] || {}, srcVal)
    } else {
      result[key] = srcVal
    }
  }

  return result
}
