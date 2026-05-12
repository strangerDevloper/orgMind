import { useState } from 'react'
import { X, ChevronRight } from 'lucide-react'

const TOOLTIPS = [
  {
    title: 'Chat with your agents',
    description: 'Click any agent to open a conversation. They understand your business context.',
    target: 'Select an agent on the canvas',
  },
  {
    title: 'Broadcast to everyone',
    description: 'Switch to the Broadcast tab to send a message to your entire team at once.',
    target: 'Use the Broadcast tab',
  },
  {
    title: 'Track your memory',
    description: 'Check the Memory tab to see what your organization has learned over time.',
    target: 'Explore the Memory tab',
  },
]

export function OnboardingTooltips({ onComplete }) {
  const [step, setStep] = useState(0)

  const currentTooltip = TOOLTIPS[step]
  const isLastStep = step === TOOLTIPS.length - 1

  return (
    <div className="fixed inset-0 z-40 pointer-events-none">
      {/* Semi-transparent overlay */}
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm pointer-events-auto" onClick={onComplete} />

      {/* Tooltip box */}
      <div className="absolute bottom-20 right-20 pointer-events-auto bg-gray-800 border border-gray-700 rounded-lg shadow-2xl p-6 max-w-sm">
        <div className="flex items-start justify-between mb-3">
          <h3 className="text-lg font-semibold text-white">{currentTooltip.title}</h3>
          <button
            onClick={onComplete}
            className="text-gray-400 hover:text-gray-200 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <p className="text-gray-300 text-sm mb-4">{currentTooltip.description}</p>

        <div className="flex items-center justify-between">
          <div className="flex gap-1">
            {TOOLTIPS.map((_, i) => (
              <div
                key={i}
                className={`h-2 w-2 rounded-full transition-colors ${
                  i <= step ? 'bg-indigo-600' : 'bg-gray-600'
                }`}
              />
            ))}
          </div>

          <div className="flex gap-2">
            {step > 0 && (
              <button
                onClick={() => setStep(step - 1)}
                className="text-gray-400 hover:text-gray-200 transition-colors text-sm font-medium"
              >
                Back
              </button>
            )}
            {isLastStep ? (
              <button
                onClick={onComplete}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                Got it!
              </button>
            ) : (
              <button
                onClick={() => setStep(step + 1)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-1 transition-colors"
              >
                Next
                <ChevronRight size={16} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
