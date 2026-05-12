import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Eye, EyeOff, Trash2, Save, Lock } from 'lucide-react'
import { settingsApi } from './settingsApi'
import { useToast } from '../../shared/components/Toast'
import { PlanBadge } from '../billing/PlanBadge'

const PROVIDERS = {
  claude: { name: 'Claude (Anthropic)', icon: '🤖' },
  openai: { name: 'OpenAI (GPT-4)', icon: '🔵' },
  gemini: { name: 'Gemini (Google)', icon: '🔴' },
  groq: { name: 'Groq', icon: '⚡' },
}

export function ApiKeyInput({ provider, orgId, agentId, currentValue, plan }) {
  const [isEditing, setIsEditing] = useState(false)
  const [inputValue, setInputValue] = useState('')
  const [showValue, setShowValue] = useState(false)
  const { addToast } = useToast()
  const isFreePlan = plan === 'FREE'

  const updateMutation = useMutation({
    mutationFn: () => settingsApi.updateAgentKey(orgId, agentId, inputValue),
    onSuccess: () => {
      setIsEditing(false)
      setInputValue('')
      addToast(`${PROVIDERS[provider].name} key saved`, 'success')
    },
    onError: (err) => {
      addToast(err.response?.data?.message || 'Failed to save key', 'error')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: () => settingsApi.deleteAgentKey(orgId, agentId),
    onSuccess: () => {
      addToast(`${PROVIDERS[provider].name} key removed`, 'success')
    },
    onError: (err) => {
      addToast(err.response?.data?.message || 'Failed to delete key', 'error')
    },
  })

  const handleSave = () => {
    if (!inputValue.trim()) {
      addToast('API key is required', 'error')
      return
    }
    updateMutation.mutate()
  }

  const maskValue = (value) => {
    if (!value) return ''
    const parts = value.split('-')
    if (parts.length > 1) {
      return `${parts[0]}-${parts[1]}-...${value.slice(-4)}`
    }
    return `${value.slice(0, 3)}...${value.slice(-4)}`
  }

  const providerInfo = PROVIDERS[provider]

  return (
    <div className="bg-gray-700 border border-gray-600 rounded-lg p-4 relative">
      {isFreePlan && (
        <div className="absolute top-2 right-2">
          <PlanBadge plan="FREE" />
        </div>
      )}

      <div className="flex items-center gap-2 mb-3">
        <span className="text-lg">{providerInfo.icon}</span>
        <span className="font-semibold text-white">{providerInfo.name}</span>
      </div>

      {currentValue && !isEditing ? (
        // Display saved key
        <div className="space-y-2">
          <div className="flex items-center gap-2 bg-gray-600 rounded px-3 py-2">
            <code className="text-gray-300 text-sm flex-1">
              {showValue ? currentValue : maskValue(currentValue)}
            </code>
            <button
              onClick={() => setShowValue(!showValue)}
              className="text-gray-400 hover:text-gray-200 transition-colors"
              title={showValue ? 'Hide' : 'Show'}
            >
              {showValue ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          <button
            onClick={() => deleteMutation.mutate()}
            disabled={isFreePlan || deleteMutation.isPending}
            className="w-full bg-red-900 hover:bg-red-800 disabled:opacity-50 disabled:cursor-not-allowed text-red-200 px-3 py-2 rounded flex items-center justify-center gap-2 text-sm font-medium transition-colors"
          >
            <Trash2 size={16} />
            Delete
          </button>
        </div>
      ) : isEditing ? (
        // Edit mode
        <div className="space-y-2">
          <input
            type="password"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={`Paste your ${providerInfo.name} API key`}
            className="w-full bg-gray-600 border border-gray-500 rounded px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:border-indigo-500 text-sm font-mono"
            autoFocus
          />
          <div className="flex gap-2">
            <button
              onClick={() => {
                setIsEditing(false)
                setInputValue('')
              }}
              className="flex-1 bg-gray-600 hover:bg-gray-500 text-white px-3 py-2 rounded text-sm font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={updateMutation.isPending || !inputValue.trim()}
              className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-3 py-2 rounded flex items-center justify-center gap-1 text-sm font-medium transition-colors"
            >
              <Save size={16} />
              Save
            </button>
          </div>
        </div>
      ) : (
        // No key saved
        <div className="space-y-2">
          {isFreePlan ? (
            <div className="flex items-center gap-2 text-gray-300 py-2">
              <Lock size={16} />
              <span className="text-sm">Available with Pro plan</span>
            </div>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-2 rounded text-sm font-medium transition-colors"
            >
              Add API Key
            </button>
          )}
        </div>
      )}

      <p className="text-xs text-gray-400 mt-2">
        Your API keys are encrypted and never shared.
      </p>
    </div>
  )
}
