import Groq from 'groq-sdk'

export async function callGroq(systemPrompt, messages, apiKey) {
  const client = new Groq({ apiKey })

  const groqMessages = [
    { role: 'system', content: systemPrompt },
    ...messages.map((m) => ({ role: m.role, content: m.content }))
  ]

  const response = await client.chat.completions.create({
    model: 'llama-3.1-8b-instant',
    messages: groqMessages,
    max_tokens: 1024
  })

  return {
    reply: response.choices[0].message.content,
    model: response.model,
    tokensUsed: response.usage?.total_tokens || 0
  }
}
