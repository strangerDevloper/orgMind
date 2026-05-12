import * as agentsService from './agents.service.js'

export async function createAgent(req, res, next) {
  try {
    const agent = await agentsService.createAgent(req.params.orgId, req.user.id, req.body)
    return res.status(201).json(agent)
  } catch (err) {
    next(err)
  }
}

export async function getAgents(req, res, next) {
  try {
    const agents = await agentsService.getAgents(req.params.orgId, req.user.id)
    return res.json(agents)
  } catch (err) {
    next(err)
  }
}

export async function getAgent(req, res, next) {
  try {
    const agent = await agentsService.getAgent(
      req.params.orgId,
      req.params.agentId,
      req.user.id
    )
    return res.json(agent)
  } catch (err) {
    next(err)
  }
}

export async function updateAgent(req, res, next) {
  try {
    const agent = await agentsService.updateAgent(
      req.params.orgId,
      req.params.agentId,
      req.user.id,
      req.body
    )
    return res.json(agent)
  } catch (err) {
    next(err)
  }
}

export async function deleteAgent(req, res, next) {
  try {
    const result = await agentsService.deleteAgent(
      req.params.orgId,
      req.params.agentId,
      req.user.id
    )
    return res.json(result)
  } catch (err) {
    next(err)
  }
}
