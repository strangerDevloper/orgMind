import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import api from '../../shared/lib/apiClient'
import { useAuth } from '../auth/useAuth'

const ACTIVITY_TYPE_COLORS = {
  org_created: 'bg-indigo-900 text-indigo-200',
  agent_added: 'bg-green-900 text-green-200',
  chat: 'bg-blue-900 text-blue-200',
  broadcast: 'bg-purple-900 text-purple-200',
  memory_update: 'bg-yellow-900 text-yellow-200',
  decision_flagged: 'bg-red-900 text-red-200',
}

const ACTIVITY_TYPE_ICONS = {
  org_created: '📦',
  agent_added: '👤',
  chat: '💬',
  broadcast: '📢',
  memory_update: '🧠',
  decision_flagged: '🚩',
}

export function ActivityPanel({ orgId }) {
  const { user } = useAuth()
  const [cursor, setCursor] = useState(null)

  const isFreePlan = user?.plan === 'FREE'

  const { data: activity, isLoading, hasNextPage, fetchNextPage } = useQuery({
    queryKey: ['activity', orgId, cursor],
    queryFn: () =>
      api.get(`/api/orgs/${orgId}/activity`, {
        params: { cursor, limit: isFreePlan ? 20 : 100 }
      }).then(res => res.data),
  })

  const handleLoadMore = () => {
    if (activity?.nextCursor) {
      setCursor(activity.nextCursor)
    }
  }

  const getRelativeTime = (date) => {
    const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000)
    if (seconds < 60) return 'just now'
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`
    return new Date(date).toLocaleDateString()
  }

  if (isLoading) {
    return <div className="p-4 text-gray-400 text-sm">Loading...</div>
  }

  const items = activity?.items || []

  return (
    <div className="flex flex-col h-full relative">
      {/* Header */}
      <div className="p-4 border-b border-gray-700">
        <h3 className="font-semibold text-white">Activity Feed</h3>
        <p className="text-xs text-gray-400 mt-1">Organization events and updates</p>
      </div>

      {/* Activity Items */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {items.length === 0 ? (
          <div className="text-center text-gray-400 py-8">
            <p className="text-sm">No activity yet.</p>
          </div>
        ) : (
          items.map(item => {
            const colors = ACTIVITY_TYPE_COLORS[item.type] || 'bg-gray-700 text-gray-200'
            const icon = ACTIVITY_TYPE_ICONS[item.type] || '📌'

            return (
              <div key={item.id} className="border-l-2 border-gray-700 pl-3 py-1">
                <div className="flex items-start gap-2">
                  <span className="text-sm mt-0.5">{icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded ${colors}`}>
                        {item.type.replace(/_/g, ' ')}
                      </span>
                      <span className="text-xs text-gray-400">
                        {getRelativeTime(item.timestamp)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-200 break-words">{item.summary}</p>
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Load More / Blurred Overlay */}
      {isFreePlan && items.length >= 20 && (
        <div className="absolute inset-0 bg-black/40 rounded-b-lg backdrop-blur-sm flex items-center justify-center">
          <div className="text-center">
            <p className="text-white font-semibold mb-2">Activity history limited</p>
            <p className="text-gray-300 text-sm mb-3">See more with Pro plan</p>
          </div>
        </div>
      )}

      {/* Load More Button */}
      {activity?.nextCursor && !isFreePlan && (
        <div className="p-4 border-t border-gray-700">
          <button
            onClick={handleLoadMore}
            className="w-full bg-gray-700 hover:bg-gray-600 text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            Load more
          </button>
        </div>
      )}
    </div>
  )
}
