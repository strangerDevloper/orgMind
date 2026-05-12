import { useQuery, useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { Edit2, Save, X, Lock } from 'lucide-react'
import { canvasApi } from '../canvas/canvasApi'
import { useAuth } from '../auth/useAuth'
import { useToast } from '../../shared/components/Toast'

export function MemoryPanel({ orgId }) {
  const { user } = useAuth()
  const { addToast } = useToast()
  const [isEditing, setIsEditing] = useState(false)
  const [editData, setEditData] = useState(null)

  const isFreePlan = user?.plan === 'FREE'

  const { data: org, isLoading } = useQuery({
    queryKey: ['org', orgId],
    queryFn: () => canvasApi.getOrg(orgId).then(res => res.data),
  })

  const updateMutation = useMutation({
    mutationFn: (data) => canvasApi.updateOrg(orgId, data),
    onSuccess: () => {
      setIsEditing(false)
      addToast('Memory updated', 'success')
    },
    onError: (err) => {
      addToast(err.response?.data?.message || 'Failed to update memory', 'error')
    },
  })

  const handleEdit = () => {
    setEditData({ ...org.businessProfile })
    setIsEditing(true)
  }

  const handleSave = () => {
    updateMutation.mutate({ businessProfile: editData })
  }

  const profile = org?.businessProfile || {}

  if (isLoading) {
    return <div className="p-4 text-gray-400 text-sm">Loading...</div>
  }

  return (
    <div className="flex flex-col h-full relative">
      {/* Header */}
      <div className="p-4 border-b border-gray-700 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-white">Business Memory</h3>
          <p className="text-xs text-gray-400 mt-1">Organization context & decisions</p>
        </div>
        {!isEditing && !isFreePlan && (
          <button
            onClick={handleEdit}
            className="text-gray-400 hover:text-white transition-colors"
            title="Edit memory"
          >
            <Edit2 size={18} />
          </button>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {isEditing ? (
          <div className="space-y-4">
            {/* Company Name */}
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-2">
                Company Name
              </label>
              <input
                type="text"
                value={editData?.companyName || ''}
                onChange={(e) => setEditData({ ...editData, companyName: e.target.value })}
                className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            {/* Industry */}
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-2">
                Industry
              </label>
              <input
                type="text"
                value={editData?.industry || ''}
                onChange={(e) => setEditData({ ...editData, industry: e.target.value })}
                className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            {/* Stage */}
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-2">
                Stage
              </label>
              <select
                value={editData?.stage || ''}
                onChange={(e) => setEditData({ ...editData, stage: e.target.value })}
                className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="">Select stage</option>
                <option value="Idea">Idea</option>
                <option value="Pre-revenue">Pre-revenue</option>
                <option value="Early stage">Early stage</option>
                <option value="Growth">Growth</option>
                <option value="Scaling">Scaling</option>
              </select>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-2">
                Description
              </label>
              <textarea
                value={editData?.description || ''}
                onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm text-white focus:outline-none focus:border-indigo-500 resize-none h-20"
              />
            </div>

            {/* Target Customer */}
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-2">
                Target Customer
              </label>
              <input
                type="text"
                value={editData?.targetCustomer || ''}
                onChange={(e) => setEditData({ ...editData, targetCustomer: e.target.value })}
                className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {profile.companyName && (
              <div>
                <p className="text-xs text-gray-400 uppercase font-semibold">Company</p>
                <p className="text-white mt-1">{profile.companyName}</p>
              </div>
            )}
            {profile.industry && (
              <div>
                <p className="text-xs text-gray-400 uppercase font-semibold">Industry</p>
                <p className="text-white mt-1">{profile.industry}</p>
              </div>
            )}
            {profile.stage && (
              <div>
                <p className="text-xs text-gray-400 uppercase font-semibold">Stage</p>
                <p className="text-white mt-1">{profile.stage}</p>
              </div>
            )}
            {profile.description && (
              <div>
                <p className="text-xs text-gray-400 uppercase font-semibold">Description</p>
                <p className="text-white mt-1 text-sm">{profile.description}</p>
              </div>
            )}
            {profile.targetCustomer && (
              <div>
                <p className="text-xs text-gray-400 uppercase font-semibold">Target Customer</p>
                <p className="text-white mt-1">{profile.targetCustomer}</p>
              </div>
            )}
            {profile.challenges?.length > 0 && (
              <div>
                <p className="text-xs text-gray-400 uppercase font-semibold">Challenges</p>
                <ul className="mt-1 space-y-1">
                  {profile.challenges.map((c, i) => (
                    <li key={i} className="text-white text-sm">• {c}</li>
                  ))}
                </ul>
              </div>
            )}
            {profile.decisions?.length > 0 && (
              <div>
                <p className="text-xs text-gray-400 uppercase font-semibold">Key Decisions</p>
                <ul className="mt-1 space-y-1">
                  {profile.decisions.map((d, i) => (
                    <li key={i} className="text-white text-sm">• {d}</li>
                  ))}
                </ul>
              </div>
            )}
            {Object.keys(profile).length === 0 && (
              <div className="text-center py-8 text-gray-400">
                <p className="text-sm">No business memory yet. Edit to add context.</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Blurred overlay for FREE plan */}
      {isFreePlan && (
        <div className="absolute inset-0 bg-black/40 rounded-b-lg backdrop-blur-sm flex items-center justify-center">
          <div className="text-center">
            <Lock className="mx-auto mb-2 text-gray-400" size={24} />
            <p className="text-white font-semibold mb-2">Memory locked</p>
            <p className="text-gray-300 text-sm mb-3">Full memory available in Pro plan</p>
          </div>
        </div>
      )}

      {/* Footer Buttons */}
      {isEditing && (
        <div className="p-4 border-t border-gray-700 flex gap-2">
          <button
            onClick={() => setIsEditing(false)}
            className="flex-1 bg-gray-700 hover:bg-gray-600 text-white px-3 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors"
          >
            <X size={16} />
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={updateMutation.isPending}
            className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-3 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors"
          >
            <Save size={16} />
            Save
          </button>
        </div>
      )}
    </div>
  )
}
