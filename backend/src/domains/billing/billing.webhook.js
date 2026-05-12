import Stripe from 'stripe'
import { config } from '../../config/env.js'
import * as billingService from './billing.service.js'

const stripe = new Stripe(config.STRIPE_SECRET_KEY)

export function verifyWebhook(rawBody, signature) {
  try {
    const event = stripe.webhooks.constructEvent(
      rawBody,
      signature,
      config.STRIPE_WEBHOOK_SECRET
    )
    return event
  } catch (err) {
    throw new Error(`Webhook verification failed: ${err.message}`)
  }
}

export async function handleWebhookEvent(event) {
  switch (event.type) {
    case 'checkout.session.completed':
      await billingService.handleCheckoutSessionCompleted(event.data.object)
      break

    case 'customer.subscription.updated':
      await billingService.handleCustomerSubscriptionUpdated(event.data.object)
      break

    case 'customer.subscription.deleted':
      await billingService.handleCustomerSubscriptionDeleted(event.data.object)
      break

    default:
      console.log(`Unhandled event type: ${event.type}`)
  }
}
