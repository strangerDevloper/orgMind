import * as onboardingService from './onboarding.service.js'

export async function getSuggestedAgents(req, res, next) {
  try {
    const { businessDescription } = req.body

    if (!businessDescription) {
      return res.status(400).json({
        error: 'validation_error',
        details: [{ message: 'businessDescription is required' }]
      })
    }

    const suggestions = await onboardingService.getSuggestedAgents(businessDescription)
    return res.json(suggestions)
  } catch (err) {
    next(err)
  }
}
