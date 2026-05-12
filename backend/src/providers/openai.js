import OpenAI from 'openai'

export async function callOpenAI(systemPrompt, messages, apiKey) {
  const client = new OpenAI({ apiKey })

  const openaiMessages = [
    { role: 'system', content: systemPrompt },
    ...messages.map((m) => ({ role: m.role, content: m.content }))
  ]

  const response = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: openaiMessages,
    max_tokens: 1024
  })

  return {
    reply: response.choices[0].message.content,
    model: response.model,
    tokensUsed: response.usage.total_tokens
  }
}
