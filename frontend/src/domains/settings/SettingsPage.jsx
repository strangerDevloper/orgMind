import { useAuth } from '../auth/useAuth'
import { useNavigate } from 'react-router-dom'
import { PlanBadge } from '../billing/PlanBadge'
import { billingApi } from '../billing/billingApi'
import { useMutation } from '@tanstack/react-query'
import { useToast } from '../../shared/components/Toast'
import { Loader } from 'lucide-react'

export function SettingsPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { addToast } = useToast()

  const portalMutation = useMutation({
    mutationFn: () => billingApi.createPortal(),
    onSuccess: (data) => {
      if (data.portalUrl) {
        window.location.href = data.portalUrl
      }
    },
    onError: (err) => {
      addToast(err.response?.data?.message || 'Failed to open billing portal', 'error')
    },
  })

  const handleManageBilling = () => {
    portalMutation.mutate()
  }

  const handleUpgrade = () => {
    navigate('/pricing')
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <h1 className="text-3xl font-bold text-white mb-8">Settings</h1>

        {/* Profile Section */}
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-8 mb-6">
          <h2 className="text-xl font-semibold text-white mb-6">Profile</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Name</label>
              <div className="bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white">
                {user?.name || 'Not set'}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Email</label>
              <div className="bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white">
                {user?.email}
              </div>
            </div>
          </div>
        </div>

        {/* Plan Section */}
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-8 mb-6">
          <h2 className="text-xl font-semibold text-white mb-6">Plan & Billing</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Current Plan</label>
              <div className="flex items-center gap-3">
                <PlanBadge plan={user?.plan} />
                <span className="text-gray-400">
                  {user?.plan === 'FREE'
                    ? 'Free forever plan'
                    : `Billing cycle: ${new Date(user?.billingCycleStart).toLocaleDateString()}`}
                </span>
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              {user?.plan !== 'FREE' && (
                <button
                  onClick={handleManageBilling}
                  disabled={portalMutation.isPending}
                  className="bg-gray-700 hover:bg-gray-600 disabled:opacity-50 text-white px-6 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
                >
                  {portalMutation.isPending && <Loader className="animate-spin" size={18} />}
                  Manage Billing
                </button>
              )}
              <button
                onClick={handleUpgrade}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
              >
                {user?.plan === 'FREE' ? 'Upgrade' : 'Change Plan'}
              </button>
            </div>
          </div>
        </div>

        {/* API Keys Section */}
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-8 mb-6">
          <h2 className="text-xl font-semibold text-white mb-2">API Keys</h2>
          <p className="text-gray-400 text-sm mb-6">
            Configure API keys for AI providers. These are used for BYOK (Bring Your Own Keys) mode.
          </p>

          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-medium text-gray-300 mb-2">Claude (Anthropic)</h3>
              <p className="text-xs text-gray-400 mb-2">
                Get your API key from{' '}
                <a
                  href="https://console.anthropic.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-400 hover:text-indigo-300"
                >
                  console.anthropic.com
                </a>
              </p>
              <div className="bg-gray-700 border border-gray-600 rounded px-4 py-2 text-gray-400 text-sm">
                Global API keys coming soon
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-300 mb-2">OpenAI (GPT-4)</h3>
              <p className="text-xs text-gray-400 mb-2">
                Get your API key from{' '}
                <a
                  href="https://platform.openai.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-400 hover:text-indigo-300"
                >
                  platform.openai.com
                </a>
              </p>
              <div className="bg-gray-700 border border-gray-600 rounded px-4 py-2 text-gray-400 text-sm">
                Global API keys coming soon
              </div>
            </div>
          </div>

          <p className="text-xs text-gray-500 mt-6">
            Note: Per-agent API keys are configured in the Canvas when you add an agent.
          </p>
        </div>

        {/* Security Section */}
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-8">
          <h2 className="text-xl font-semibold text-white mb-6">Security</h2>
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-medium text-white mb-2">Sessions</h3>
              <p className="text-gray-400 text-sm mb-4">
                You're currently logged in. Your session is secure with automatic token refresh.
              </p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-white mb-2">Two-Factor Authentication</h3>
              <p className="text-gray-400 text-sm">Coming soon</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
