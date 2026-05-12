import * as billingService from './billing.service.js'
import { verifyWebhook, handleWebhookEvent } from './billing.webhook.js'

export async function createCheckoutSession(req, res, next) {
  try {
    const { plan } = req.body

    if (!plan) {
      return res.status(400).json({
        error: 'validation_error',
        details: [{ message: 'plan is required' }]
      })
    }

    const result = await billingService.createCheckoutSession(
      req.user.id,
      req.user.email,
      plan
    )
    return res.json(result)
  } catch (err) {
    next(err)
  }
}

export async function createPortalSession(req, res, next) {
  try {
    const result = await billingService.createPortalSession(req.user.id)
    return res.json(result)
  } catch (err) {
    next(err)
  }
}

export async function webhook(req, res, next) {
  try {
    const signature = req.headers['stripe-signature']

    if (!signature) {
      return res.status(400).json({ error: 'missing_signature' })
    }

    const event = verifyWebhook(req.body, signature)
    await handleWebhookEvent(event)

    return res.json({ received: true })
  } catch (err) {
    console.error('Webhook error:', err)
    return res.status(400).json({ error: err.message })
  }
}
