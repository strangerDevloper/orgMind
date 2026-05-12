import Stripe from 'stripe'
import prisma from '../../config/db.js'
import { config } from '../../config/env.js'

const stripe = new Stripe(config.STRIPE_SECRET_KEY)

const PLAN_PRICES = {
  PRO: 'price_pro_monthly',
  TEAM: 'price_team_monthly',
  ENTERPRISE: 'price_enterprise_monthly'
}

export async function createCheckoutSession(userId, userEmail, plan) {
  if (!PLAN_PRICES[plan]) {
    const error = new Error(`Invalid plan: ${plan}`)
    error.statusCode = 400
    throw error
  }

  const user = await prisma.user.findUnique({
    where: { id: userId }
  })

  if (!user) {
    const error = new Error('User not found')
    error.statusCode = 404
    throw error
  }

  const session = await stripe.checkout.sessions.create({
    customer_email: userEmail,
    line_items: [
      {
        price: PLAN_PRICES[plan],
        quantity: 1
      }
    ],
    mode: 'subscription',
    success_url: `${config.CLIENT_URL}/billing/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${config.CLIENT_URL}/billing/cancel`,
    metadata: {
      userId,
      plan
    }
  })

  return {
    checkoutUrl: session.url
  }
}

export async function createPortalSession(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId }
  })

  if (!user || !user.stripeCustomerId) {
    const error = new Error('User not found or not a billing customer')
    error.statusCode = 404
    throw error
  }

  const session = await stripe.billingPortal.sessions.create({
    customer: user.stripeCustomerId,
    return_url: `${config.CLIENT_URL}/settings/billing`
  })

  return {
    portalUrl: session.url
  }
}

export async function handleCheckoutSessionCompleted(session) {
  const { userId, plan } = session.metadata

  if (!userId) {
    console.error('No userId in checkout session metadata')
    return
  }

  const customer = await stripe.customers.retrieve(session.customer)

  await prisma.user.update({
    where: { id: userId },
    data: {
      plan,
      stripeCustomerId: session.customer,
      stripeSubId: session.subscription
    }
  })

  console.log(`User ${userId} upgraded to plan ${plan}`)
}

export async function handleCustomerSubscriptionUpdated(subscription) {
  const customer = await stripe.customers.retrieve(subscription.customer)
  const userId = Array.from(customer.metadata || {}).find((m) => m[0] === 'userId')?.[1]

  if (!userId) {
    console.error('No userId found for subscription update')
    return
  }

  let newPlan = 'FREE'
  if (subscription.items.data.length > 0) {
    const priceId = subscription.items.data[0].price.id
    for (const [plan, price] of Object.entries(PLAN_PRICES)) {
      if (price === priceId) {
        newPlan = plan
        break
      }
    }
  }

  await prisma.user.update({
    where: { id: userId },
    data: { plan: newPlan }
  })

  console.log(`User ${userId} subscription updated to plan ${newPlan}`)
}

export async function handleCustomerSubscriptionDeleted(subscription) {
  const customer = await stripe.customers.retrieve(subscription.customer)
  const userId = Array.from(customer.metadata || {}).find((m) => m[0] === 'userId')?.[1]

  if (!userId) {
    console.error('No userId found for subscription deletion')
    return
  }

  await prisma.user.update({
    where: { id: userId },
    data: { plan: 'FREE', stripeSubId: null }
  })

  console.log(`User ${userId} subscription canceled, downgraded to FREE`)
}
