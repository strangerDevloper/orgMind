import { callClaude } from './claude.js'
import { callOpenAI } from './openai.js'
import { callGemini } from './gemini.js'
import { callGroq } from './groq.js'

export async function callProvider(provider, systemPrompt, messages, apiKey) {
  switch (provider) {
    case 'CLAUDE':
      return callClaude(systemPrompt, messages, apiKey)
    case 'OPENAI':
      return callOpenAI(systemPrompt, messages, apiKey)
    case 'GEMINI':
      return callGemini(systemPrompt, messages, apiKey)
    case 'GROQ':
      return callGroq(systemPrompt, messages, apiKey)
    default:
      throw new Error(`Unknown provider: ${provider}`)
  }
}
