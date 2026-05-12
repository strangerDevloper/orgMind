const PLAN_HIERARCHY = {
  FREE: 0,
  PRO: 1,
  TEAM: 2,
  ENTERPRISE: 3
}

export function requirePlan(minPlan) {
  return (req, res, next) => {
    const userPlan = req.user?.plan || 'FREE'
    const userLevel = PLAN_HIERARCHY[userPlan] ?? 0
    const requiredLevel = PLAN_HIERARCHY[minPlan] ?? 0

    if (userLevel < requiredLevel) {
      return res.status(403).json({
        error: 'plan_required',
        requiredPlan: minPlan
      })
    }

    next()
  }
}
