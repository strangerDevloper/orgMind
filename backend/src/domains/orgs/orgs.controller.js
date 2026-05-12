import * as orgsService from './orgs.service.js'

export async function createOrg(req, res, next) {
  try {
    const { name, context } = req.body
    const org = await orgsService.createOrg(req.user.id, name, context)
    return res.status(201).json(org)
  } catch (err) {
    next(err)
  }
}

export async function getOrgs(req, res, next) {
  try {
    const orgs = await orgsService.getOrgs(req.user.id)
    return res.json(orgs)
  } catch (err) {
    next(err)
  }
}

export async function getOrg(req, res, next) {
  try {
    const org = await orgsService.getOrg(req.params.id, req.user.id)
    return res.json(org)
  } catch (err) {
    next(err)
  }
}

export async function updateOrg(req, res, next) {
  try {
    const org = await orgsService.updateOrg(req.params.id, req.user.id, req.body)
    return res.json(org)
  } catch (err) {
    next(err)
  }
}

export async function deleteOrg(req, res, next) {
  try {
    const result = await orgsService.deleteOrg(req.params.id, req.user.id)
    return res.json(result)
  } catch (err) {
    next(err)
  }
}
