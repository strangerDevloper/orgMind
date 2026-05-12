import { z } from 'zod'

export const createAgentSchema = z.object({
  agentDefId: z.string().min(1),
  provider: z.enum(['CLAUDE', 'OPENAI', 'GEMINI', 'GROQ']).optional().default('CLAUDE'),
  byokKey: z.string().optional(),
  nodePosition: z.object({
    x: z.number(),
    y: z.number()
  })
})

export const updateAgentSchema = z.object({
  provider: z.enum(['CLAUDE', 'OPENAI', 'GEMINI', 'GROQ']).optional(),
  byokKey: z.string().optional(),
  nodePosition: z.object({
    x: z.number(),
    y: z.number()
  }).optional(),
  chatHistory: z.array(z.any()).optional()
})
