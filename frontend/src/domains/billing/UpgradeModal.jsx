import { Modal } from '../../shared/components/Modal'
import { useNavigate } from 'react-router-dom'

export function UpgradeModal({ isOpen, onClose, feature = 'Feature' }) {
  const navigate = useNavigate()

  const handleUpgrade = () => {
    onClose()
    navigate('/pricing')
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Upgrade Required" size="sm">
      <div className="space-y-4">
        <div>
          <p className="text-gray-300 mb-2">
            <span className="font-semibold">{feature}</span> is only available on paid plans.
          </p>
          <p className="text-sm text-gray-400">
            Upgrade your account to unlock more features and increase your message limits.
          </p>
        </div>

        <div className="bg-gray-700 rounded-lg p-4">
          <h4 className="font-semibold text-white mb-2">Pro Plan includes:</h4>
          <ul className="space-y-1 text-sm text-gray-300">
            <li>✓ Unlimited agents</li>
            <li>✓ 10K messages/month</li>
            <li>✓ Full memory access</li>
            <li>✓ Broadcast to all</li>
            <li>✓ Bring your own keys</li>
          </ul>
        </div>

        <div className="flex gap-3 justify-end">
          <button
            onClick={onClose}
            className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg transition-colors"
          >
            Maybe later
          </button>
          <button
            onClick={handleUpgrade}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition-colors font-medium"
          >
            View Plans
          </button>
        </div>
      </div>
    </Modal>
  )
}
