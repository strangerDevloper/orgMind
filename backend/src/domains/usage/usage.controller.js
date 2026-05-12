import * as usageService from './usage.service.js'

export async function getUsageStats(req, res, next) {
  try {
    const stats = await usageService.getUsageStats(req.user.id)
    return res.json(stats)
  } catch (err) {
    next(err)
  }
}
