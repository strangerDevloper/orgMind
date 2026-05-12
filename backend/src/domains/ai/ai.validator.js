import { z } from 'zod'

export const chatSchema = z.object({
  orgId:           z.string().min(1),
  agentInstanceId: z.string().min(1),
  message:         z.string().min(1).max(10000),
})

export const broadcastSchema = z.object({
  orgId:   z.string().min(1),
  message: z.string().min(1).max(10000),
})
