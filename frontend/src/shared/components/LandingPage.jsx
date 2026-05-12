import { Link } from 'react-router-dom'
import { ArrowRight, Zap, Brain, Lock, Volume2, Activity, CreditCard } from 'lucide-react'

export function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800">
      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h1 className="text-5xl sm:text-6xl font-bold text-white mb-6">
            Build your AI-powered organization
          </h1>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Orchestrate a team of intelligent agents that understand your business, collaborate seamlessly, and evolve with your needs.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/register"
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              Get Started Free <ArrowRight size={20} />
            </Link>
            <Link
              to="/pricing"
              className="bg-gray-700 hover:bg-gray-600 text-white px-8 py-3 rounded-lg font-semibold transition-colors"
            >
              View Pricing
            </Link>
          </div>
        </div>
      </section>

      {/* Three-step workflow */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="text-3xl font-bold text-white text-center mb-16">How it works</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-8">
            <div className="text-4xl mb-4">1</div>
            <h3 className="text-xl font-semibold text-white mb-2">Build your org</h3>
            <p className="text-gray-400">Drag AI agents from our library to design your team structure. No code required.</p>
          </div>
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-8">
            <div className="text-4xl mb-4">2</div>
            <h3 className="text-xl font-semibold text-white mb-2">Brief your team</h3>
            <p className="text-gray-400">Send messages to all agents at once or chat one-on-one. They understand context instantly.</p>
          </div>
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-8">
            <div className="text-4xl mb-4">3</div>
            <h3 className="text-xl font-semibold text-white mb-2">Watch it evolve</h3>
            <p className="text-gray-400">Agents learn and remember decisions. Your org becomes smarter over time.</p>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="text-3xl font-bold text-white text-center mb-16">Powerful features</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 hover:border-indigo-500 transition-colors">
            <Zap className="text-indigo-500 mb-4" size={28} />
            <h3 className="text-lg font-semibold text-white mb-2">Multi-model AI</h3>
            <p className="text-gray-400">Use Claude, GPT-4, Gemini, or Groq. Pick the best model for each agent.</p>
          </div>
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 hover:border-indigo-500 transition-colors">
            <Brain className="text-indigo-500 mb-4" size={28} />
            <h3 className="text-lg font-semibold text-white mb-2">Business Memory</h3>
            <p className="text-gray-400">Agents remember your company profile, decisions, and context across conversations.</p>
          </div>
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 hover:border-indigo-500 transition-colors">
            <Lock className="text-indigo-500 mb-4" size={28} />
            <h3 className="text-lg font-semibold text-white mb-2">Bring Your Own Keys</h3>
            <p className="text-gray-400">Use your own API keys. We never store your model credentials.</p>
          </div>
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 hover:border-indigo-500 transition-colors">
            <Volume2 className="text-indigo-500 mb-4" size={28} />
            <h3 className="text-lg font-semibold text-white mb-2">Broadcast to All</h3>
            <p className="text-gray-400">Send one message. Get perspectives from all agents instantly.</p>
          </div>
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 hover:border-indigo-500 transition-colors">
            <Activity className="text-indigo-500 mb-4" size={28} />
            <h3 className="text-lg font-semibold text-white mb-2">Activity Feed</h3>
            <p className="text-gray-400">See everything: who chatted, what decisions were made, memory updates.</p>
          </div>
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 hover:border-indigo-500 transition-colors">
            <CreditCard className="text-indigo-500 mb-4" size={28} />
            <h3 className="text-lg font-semibold text-white mb-2">Flexible Plans</h3>
            <p className="text-gray-400">Start free. Scale as you grow. Only pay for what you use.</p>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="text-3xl font-bold text-white text-center mb-16">Simple pricing</h2>
        <div className="grid md:grid-cols-4 gap-6">
          <PricingTier
            name="Free"
            price="$0"
            features={['3 agents', '100 messages/mo', 'Basic memory', 'Community support']}
          />
          <PricingTier
            name="Pro"
            price="$29/mo"
            features={['Unlimited agents', '10K messages/mo', 'Full memory', 'Email support', 'BYOK']}
            highlighted
          />
          <PricingTier
            name="Team"
            price="$99/mo"
            features={['Everything in Pro', 'Multi-user', 'Team activity', '50K messages/mo', 'Priority support']}
          />
          <PricingTier
            name="Enterprise"
            price="Custom"
            features={['Unlimited everything', 'Custom integrations', 'Dedicated support', 'SLA guarantee']}
          />
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-700 py-8 mt-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-gray-400">
          <p>&copy; 2024 OrgMind. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}

function PricingTier({ name, price, features, highlighted = false }) {
  return (
    <div
      className={`rounded-lg border ${
        highlighted
          ? 'bg-indigo-900/20 border-indigo-500 ring-2 ring-indigo-500 scale-105'
          : 'bg-gray-800 border-gray-700'
      } p-6 flex flex-col`}
    >
      {highlighted && <div className="text-indigo-400 text-sm font-semibold mb-2">POPULAR</div>}
      <h3 className="text-xl font-semibold text-white mb-2">{name}</h3>
      <div className="text-3xl font-bold text-white mb-6">{price}</div>
      <ul className="space-y-3 flex-1 mb-6">
        {features.map((feature, i) => (
          <li key={i} className="text-gray-300 text-sm">✓ {feature}</li>
        ))}
      </ul>
      <Link
        to="/register"
        className={`w-full py-2 px-4 rounded-lg font-semibold transition-colors text-center ${
          highlighted
            ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
            : 'bg-gray-700 hover:bg-gray-600 text-white'
        }`}
      >
        Get Started
      </Link>
    </div>
  )
}
