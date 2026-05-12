import { config } from '../../config/env.js'
import { callProvider } from '../../providers/index.js'

export async function getSuggestedAgents(businessDescription) {
  const prompt = `Given this business description, suggest which agent roles would be most valuable for the founding team to get diverse perspectives and advice.

Business: ${businessDescription}

Return ONLY valid JSON (no other text) with this structure:
{
  "suggestedAgentDefIds": ["ROLE1", "ROLE2", "ROLE3"],
  "reasoning": "brief explanation"
}

Choose from: CEO, COO, CFO, CTO, CMO, VP_SALES, VP_PRODUCT, VP_ENGINEERING, VP_MARKETING, HR_DIRECTOR, LEGAL_COUNSEL, DATA_ANALYST, CUSTOMER_SUCCESS, GROWTH_HACKER, BRAND_STRATEGIST

Return 4-6 most relevant roles.`

  try {
    const result = await callProvider(
      'CLAUDE',
      'You are an expert at building diverse advisory boards.',
      [{ role: 'user', content: prompt }],
      config.ANTHROPIC_API_KEY
    )

    const jsonMatch = result.reply.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      return {
        suggestedAgentDefIds: ['CEO', 'CTO', 'CFO'],
        starterConnections: []
      }
    }

    const parsed = JSON.parse(jsonMatch[0])
    return {
      suggestedAgentDefIds: parsed.suggestedAgentDefIds || [],
      starterConnections: []
    }
  } catch (err) {
    console.error('Onboarding suggestion error:', err)
    return {
      suggestedAgentDefIds: ['CEO', 'CTO', 'CFO'],
      starterConnections: []
    }
  }
}
