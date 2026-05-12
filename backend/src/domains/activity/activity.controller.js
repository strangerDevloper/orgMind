import * as activityService from './activity.service.js'

export async function getActivities(req, res, next) {
  try {
    const { cursor, limit } = req.query
    const result = await activityService.getActivities(
      req.params.orgId,
      req.user.id,
      cursor || null,
      limit ? parseInt(limit, 10) : 20,
      req.user.plan
    )
    return res.json(result)
  } catch (err) {
    next(err)
  }
}
