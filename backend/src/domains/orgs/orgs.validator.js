import { z } from 'zod'

export const createOrgSchema = z.object({
  name: z.string().min(1).optional(),
  context: z.string().optional()
})

export const updateOrgSchema = z.object({
  name: z.string().min(1).optional(),
  context: z.string().optional(),
  canvasState: z.record(z.any()).optional(),
  businessProfile: z.record(z.any()).optional()
})
