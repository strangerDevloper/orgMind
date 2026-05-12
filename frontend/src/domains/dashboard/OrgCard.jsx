import { Link } from 'react-router-dom'
import { Trash2, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { Modal } from '../../shared/components/Modal'

export function OrgCard({ org, onDelete }) {
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async () => {
    setIsDeleting(true)
    try {
      await onDelete(org.id)
      setShowDeleteModal(false)
    } finally {
      setIsDeleting(false)
    }
  }

  const createdDate = new Date(org.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })

  return (
    <>
      <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 hover:border-gray-600 transition-colors flex flex-col">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-white mb-2">{org.name}</h3>
          <p className="text-gray-400 text-sm mb-1">
            {org.agents?.length || 0} agents
          </p>
          <p className="text-gray-500 text-sm">
            Created {createdDate}
          </p>
        </div>

        <div className="flex gap-2 mt-4 pt-4 border-t border-gray-700">
          <Link
            to={`/canvas/${org.id}`}
            className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium flex items-center justify-center gap-2 transition-colors"
          >
            Open Canvas
            <ChevronRight size={18} />
          </Link>
          <button
            onClick={() => setShowDeleteModal(true)}
            className="bg-gray-700 hover:bg-red-900 text-gray-300 hover:text-red-300 p-2 rounded-lg transition-colors"
            title="Delete organization"
          >
            <Trash2 size={20} />
          </button>
        </div>
      </div>

      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete Organization"
      >
        <div className="space-y-4">
          <p className="text-gray-300">
            Are you sure you want to delete <span className="font-semibold">{org.name}</span>?
            This action cannot be undone.
          </p>
          <div className="flex gap-3 justify-end">
            <button
              onClick={() => setShowDeleteModal(false)}
              className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg transition-colors"
            >
              {isDeleting ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </div>
      </Modal>
    </>
  )
}
