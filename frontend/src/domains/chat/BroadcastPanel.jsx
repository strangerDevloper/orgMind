import { useState } from 'react'
import { Send, Loader } from 'lucide-react'
import { useMutation } from '@tanstack/react-query'
import { getAgentById } from '../../data/agents'
import { chatApi } from './chatApi'
import { UpgradeModal } from '../billing/UpgradeModal'
import { useAuth } from '../auth/useAuth'

export function BroadcastPanel({ orgId, agents }) {
  const { user } = useAuth()
  const [message, setMessage] = useState('')
  const [responses, setResponses] = useState({})
  const [showUpgrade, setShowUpgrade] = useState(false)

  const isFreePlan = user?.plan === 'FREE'

  const broadcastMutation = useMutation({
    mutationFn: (content) => chatApi.broadcast({ orgId, content }),
    onSuccess: (data) => {
      setResponses(data.responses || {})
      setMessage('')
    },
  })

  const handleBroadcast = (e) => {
    e.preventDefault()
    if (!message.trim()) return

    if (isFreePlan) {
      setShowUpgrade(true)
      return
    }

    broadcastMutation.mutate(message)
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-gray-700">
        <h3 className="font-semibold text-white">Broadcast to Organization</h3>
        <p className="text-xs text-gray-400 mt-1">Send a message to all agents</p>
      </div>

      {/* Responses */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {Object.keys(responses).length === 0 ? (
          <div className="text-center text-gray-400 py-8">
            <p className="text-sm">No broadcasts yet. Send a message to see all agents respond.</p>
          </div>
        ) : (
          Object.entries(responses).map(([agentId, response]) => {
            const agent = agents.find(a => a.id === agentId)
            const agentDef = agent ? getAgentById(agent.agentDefId) : { name: agentId, icon: '🤖' }

            return (
              <div key={agentId} className="bg-gray-700 rounded-lg p-3 border border-gray-600">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-lg">{agentDef.icon}</span>
                  <span className="font-semibold text-white text-sm">{agentDef.name}</span>
                </div>
                <p className="text-gray-200 text-sm">{response}</p>
              </div>
            )
          })
        )}
        {broadcastMutation.isPending && (
          <div className="flex justify-center py-4">
            <div className="flex items-center gap-2 text-gray-400">
              <Loader className="animate-spin" size={16} />
              <span className="text-sm">Waiting for responses...</span>
            </div>
          </div>
        )}
      </div>

      {/* Blurred overlay for FREE plan */}
      {isFreePlan && (
        <div className="absolute inset-0 bg-black/40 rounded-r-lg backdrop-blur-sm flex items-center justify-center">
          <div className="text-center">
            <p className="text-white font-semibold mb-3">Broadcast limited</p>
            <button
              onClick={() => setShowUpgrade(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              Upgrade to Pro
            </button>
          </div>
        </div>
      )}

      {/* Input */}
      {!isFreePlan && (
        <div className="p-4 border-t border-gray-700">
          <form onSubmit={handleBroadcast} className="space-y-3">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type a message for your entire organization..."
              disabled={broadcastMutation.isPending}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-indigo-500 disabled:opacity-50 resize-none h-24"
            />
            <button
              type="submit"
              disabled={broadcastMutation.isPending || !message.trim()}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold py-2 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              {broadcastMutation.isPending ? (
                <>
                  <Loader className="animate-spin" size={18} />
                  Sending...
                </>
              ) : (
                <>
                  <Send size={18} />
                  Broadcast to all
                </>
              )}
            </button>
          </form>
        </div>
      )}

      <UpgradeModal
        isOpen={showUpgrade}
        onClose={() => setShowUpgrade(false)}
        feature="Broadcast"
      />
    </div>
  )
}
