import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Plus, Loader } from 'lucide-react'
import { useAuth } from '../auth/useAuth'
import { useToast } from '../../shared/components/Toast'
import { dashboardApi } from './dashboardApi'
import { OrgCard } from './OrgCard'
import { Modal } from '../../shared/components/Modal'
import { PlanBadge } from '../billing/PlanBadge'
import { UsageMeter } from '../billing/UsageMeter'

export function DashboardPage() {
  const { user } = useAuth()
  const { addToast } = useToast()
  const queryClient = useQueryClient()
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [newOrgName, setNewOrgName] = useState('')

  const { data: orgs = [], isLoading } = useQuery({
    queryKey: ['orgs'],
    queryFn: () => dashboardApi.getOrgs().then(res => res.data),
  })

  const createMutation = useMutation({
    mutationFn: () => dashboardApi.createOrg({ name: newOrgName }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orgs'] })
      setNewOrgName('')
      setShowCreateModal(false)
      addToast('Organization created', 'success')
    },
    onError: (err) => {
      addToast(err.response?.data?.message || 'Failed to create organization', 'error')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => dashboardApi.deleteOrg(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orgs'] })
      addToast('Organization deleted', 'success')
    },
    onError: (err) => {
      addToast(err.response?.data?.message || 'Failed to delete organization', 'error')
    },
  })

  const handleCreateOrg = (e) => {
    e.preventDefault()
    if (!newOrgName.trim()) {
      addToast('Organization name is required', 'error')
      return
    }
    createMutation.mutate()
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Dashboard</h1>
            <p className="text-gray-400">
              Welcome back, {user?.name || user?.email}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <PlanBadge plan={user?.plan} />
          </div>
        </div>

        {/* Usage Meter */}
        <div className="mb-8">
          <UsageMeter />
        </div>

        {/* Create Org Button */}
        <div className="mb-8">
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-semibold flex items-center gap-2 transition-colors"
          >
            <Plus size={20} />
            New Organization
          </button>
        </div>

        {/* Organizations Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader className="animate-spin text-indigo-600" size={32} />
          </div>
        ) : orgs.length === 0 ? (
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-12 text-center">
            <h2 className="text-xl font-semibold text-white mb-2">No organizations yet</h2>
            <p className="text-gray-400 mb-6">Create your first organization to get started</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-medium transition-colors inline-flex items-center gap-2"
            >
              <Plus size={18} />
              Create Organization
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {orgs.map(org => (
              <OrgCard
                key={org.id}
                org={org}
                onDelete={(id) => deleteMutation.mutateAsync(id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Create Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create Organization"
      >
        <form onSubmit={handleCreateOrg} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Organization Name
            </label>
            <input
              type="text"
              value={newOrgName}
              onChange={(e) => setNewOrgName(e.target.value)}
              placeholder="e.g., Acme Corp"
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              autoFocus
            />
          </div>
          <div className="flex gap-3 justify-end">
            <button
              type="button"
              onClick={() => setShowCreateModal(false)}
              className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg transition-colors"
            >
              {createMutation.isPending ? 'Creating...' : 'Create'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
