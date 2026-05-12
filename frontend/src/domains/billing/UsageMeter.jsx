import { useQuery } from '@tanstack/react-query'
import { Loader } from 'lucide-react'
import { billingApi } from './billingApi'

export function UsageMeter() {
  const { data: usage, isLoading } = useQuery({
    queryKey: ['usage'],
    queryFn: () => billingApi.getUsage().then(res => res.data),
    staleTime: 60_000,
  })

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 text-gray-400">
        <Loader className="animate-spin" size={16} />
        <span className="text-sm">Loading usage...</span>
      </div>
    )
  }

  if (!usage) return null

  const percentage = usage.limit > 0 ? (usage.count / usage.limit) * 100 : 0
  const isNearLimit = percentage > 80

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-medium text-gray-300">
          {usage.count} / {usage.limit} messages this month
        </span>
        <span className="text-xs text-gray-400">
          Resets {new Date(usage.resetAt).toLocaleDateString()}
        </span>
      </div>
      <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all ${
            isNearLimit ? 'bg-red-600' : 'bg-indigo-600'
          }`}
          style={{ width: `${Math.min(percentage, 100)}%` }}
        />
      </div>
      {isNearLimit && (
        <p className="text-xs text-red-400 mt-2">You're approaching your limit</p>
      )}
    </div>
  )
}
