import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Loader } from 'lucide-react'
import { onboardingApi } from './onboardingApi'
import { useToast } from '../../shared/components/Toast'

const STAGES = [
  { value: 'Idea', label: 'Idea' },
  { value: 'Pre-revenue', label: 'Pre-revenue' },
  { value: 'Early stage', label: 'Early stage' },
  { value: 'Growth', label: 'Growth' },
  { value: 'Scaling', label: 'Scaling' },
]

export function QuickStartModal({ orgId, onComplete }) {
  const [description, setDescription] = useState('')
  const [stage, setStage] = useState('Early stage')
  const { addToast } = useToast()

  const suggestMutation = useMutation({
    mutationFn: () =>
      onboardingApi.suggest({ orgId, description, stage }).then(res => res.data),
    onSuccess: (data) => {
      onComplete(data)
    },
    onError: (err) => {
      addToast(err.response?.data?.message || 'Failed to get suggestions', 'error')
    },
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!description.trim()) {
      addToast('Please describe your company', 'error')
      return
    }
    suggestMutation.mutate()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-gray-800 rounded-lg shadow-2xl border border-gray-700 w-full max-w-md p-8">
        <h1 className="text-2xl font-bold text-white mb-2">Welcome to OrgMind</h1>
        <p className="text-gray-400 mb-6">Tell us about your company and we'll suggest a starting organization.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              What does your company do?
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g., We build AI-powered sales software for SMBs..."
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-indigo-500 resize-none h-24"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              What stage are you at?
            </label>
            <div className="space-y-2">
              {STAGES.map(s => (
                <label key={s.value} className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="radio"
                    name="stage"
                    value={s.value}
                    checked={stage === s.value}
                    onChange={(e) => setStage(e.target.value)}
                    className="w-4 h-4 text-indigo-600 bg-gray-700 border-gray-600"
                  />
                  <span className="text-gray-300">{s.label}</span>
                </label>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={suggestMutation.isPending}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold py-2 rounded-lg transition-colors flex items-center justify-center gap-2 mt-6"
          >
            {suggestMutation.isPending ? (
              <>
                <Loader className="animate-spin" size={18} />
                Building your org...
              </>
            ) : (
              'Build my org'
            )}
          </button>
        </form>
      </div>
    </div>
  )
}
