import * as aiService from './ai.service.js'

// POST /api/ai/chat
export async function chat(req, res, next) {
  try {
    const { orgId, agentInstanceId, message } = req.body
    const result = await aiService.chat(orgId, agentInstanceId, req.user.id, message)
    return res.json(result)
  } catch (err) {
    next(err)
  }
}

// POST /api/ai/broadcast
export async function broadcast(req, res, next) {
  try {
    const { orgId, message } = req.body
    const result = await aiService.broadcast(orgId, req.user.id, message)
    return res.json(result)
  } catch (err) {
    next(err)
  }
}
