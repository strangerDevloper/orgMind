import { GoogleGenerativeAI } from '@google/generative-ai'

export async function callGemini(systemPrompt, messages, apiKey) {
  const genAI = new GoogleGenerativeAI(apiKey)
  const model = genAI.getGenerativeModel({
    model: 'gemini-1.5-flash',
    systemInstruction: systemPrompt
  })

  const history = messages.slice(0, -1).map((m) => ({
    role: m.role === 'user' ? 'user' : 'model',
    parts: [{ text: m.content }]
  }))

  const chat = model.startChat({ history })
  const lastMessage = messages[messages.length - 1]
  const result = await chat.sendMessage(lastMessage?.content || '')
  const text = result.response.text()

  return {
    reply: text,
    model: 'gemini-1.5-flash',
    tokensUsed: result.response.usageMetadata?.totalTokenCount || 0
  }
}
