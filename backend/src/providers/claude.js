import Anthropic from '@anthropic-ai/sdk'

export async function callClaude(systemPrompt, messages, apiKey) {
  const client = new Anthropic({ apiKey })

  const anthropicMessages = messages.map((m) => ({
    role: m.role === 'user' ? 'user' : 'assistant',
    content: m.content
  }))

  const response = await client.messages.create({
    model: 'claude-3-5-sonnet-20241022',
    max_tokens: 1024,
    system: systemPrompt,
    messages: anthropicMessages
  })

  return {
    reply: response.content[0].text,
    model: response.model,
    tokensUsed: response.usage.input_tokens + response.usage.output_tokens
  }
}
