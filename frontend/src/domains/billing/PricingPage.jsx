import { Link } from 'react-router-dom'
import { Check } from 'lucide-react'

const PLANS = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    description: 'Great for trying OrgMind',
    features: [
      'Up to 3 agents',
      '100 messages/month',
      'Basic memory',
      'Community support',
      'Standard agents',
    ],
    cta: 'Get Started',
    ctaHref: '/register',
  },
  {
    name: 'Pro',
    price: '$29',
    period: 'per month',
    description: 'Perfect for small teams',
    features: [
      'Unlimited agents',
      '10,000 messages/month',
      'Full business memory',
      'Broadcast to all',
      'Bring your own keys (BYOK)',
      'Email support',
      'Multi-model AI support',
    ],
    cta: 'Upgrade Now',
    ctaHref: '/register',
    highlighted: true,
  },
  {
    name: 'Team',
    price: '$99',
    period: 'per month',
    description: 'For growing organizations',
    features: [
      'Everything in Pro',
      'Multi-user access',
      'Team activity tracking',
      '50,000 messages/month',
      'Priority email support',
      'Advanced analytics',
      'Custom integrations',
    ],
    cta: 'Upgrade Now',
    ctaHref: '/register',
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: 'pricing',
    description: 'For large organizations',
    features: [
      'Unlimited everything',
      'Dedicated support',
      'Custom integrations',
      'SLA guarantees',
      'On-premise option',
      'Advanced security',
      'Custom training',
    ],
    cta: 'Contact Sales',
    ctaHref: 'mailto:sales@orgmind.ai',
  },
]

export function PricingPage() {
  return (
    <div className="min-h-screen bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-white mb-4">Simple, transparent pricing</h1>
          <p className="text-xl text-gray-400">
            Choose the perfect plan for your organization. Always pay for what you use.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {PLANS.map((plan, idx) => (
            <div
              key={idx}
              className={`rounded-lg border ${
                plan.highlighted
                  ? 'bg-indigo-900/20 border-indigo-500 ring-2 ring-indigo-500 lg:scale-105'
                  : 'bg-gray-800 border-gray-700'
              } p-8 flex flex-col`}
            >
              {plan.highlighted && (
                <div className="text-indigo-400 text-sm font-semibold mb-2 uppercase">
                  Popular
                </div>
              )}

              <h3 className="text-2xl font-bold text-white mb-1">{plan.name}</h3>
              <p className="text-gray-400 text-sm mb-4">{plan.description}</p>

              <div className="mb-6">
                <span className="text-5xl font-bold text-white">{plan.price}</span>
                {plan.period && <span className="text-gray-400 text-sm ml-2">/{plan.period}</span>}
              </div>

              <ul className="space-y-3 flex-1 mb-8">
                {plan.features.map((feature, featureIdx) => (
                  <li key={featureIdx} className="flex items-start gap-3">
                    <Check size={20} className="text-green-500 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-300 text-sm">{feature}</span>
                  </li>
                ))}
              </ul>

              <Link
                to={plan.ctaHref}
                className={`w-full py-2 px-4 rounded-lg font-semibold transition-colors text-center ${
                  plan.highlighted
                    ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
                    : 'bg-gray-700 hover:bg-gray-600 text-white'
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>

        {/* FAQ Section */}
        <div className="max-w-3xl mx-auto mt-20 pt-12 border-t border-gray-700">
          <h2 className="text-2xl font-bold text-white mb-8 text-center">Frequently asked questions</h2>

          <div className="space-y-6">
            <div>
              <h4 className="text-lg font-semibold text-white mb-2">Can I change plans anytime?</h4>
              <p className="text-gray-400">
                Yes, you can upgrade or downgrade your plan at any time. Changes take effect at your next billing cycle.
              </p>
            </div>

            <div>
              <h4 className="text-lg font-semibold text-white mb-2">What happens if I exceed my message limit?</h4>
              <p className="text-gray-400">
                We'll notify you when you're approaching your limit. You can upgrade to a higher plan to continue using OrgMind.
              </p>
            </div>

            <div>
              <h4 className="text-lg font-semibold text-white mb-2">Do you offer annual billing discounts?</h4>
              <p className="text-gray-400">
                Contact our sales team for custom pricing on annual plans. We also offer volume discounts for organizations.
              </p>
            </div>

            <div>
              <h4 className="text-lg font-semibold text-white mb-2">Is there a free trial for Pro?</h4>
              <p className="text-gray-400">
                Start with Free and upgrade anytime. We offer a 14-day money-back guarantee on Pro upgrades.
              </p>
            </div>

            <div>
              <h4 className="text-lg font-semibold text-white mb-2">What payment methods do you accept?</h4>
              <p className="text-gray-400">
                We accept all major credit cards, bank transfers, and wire transfers for Enterprise plans.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
