import { useState } from 'react'
import { Search, GripHorizontal } from 'lucide-react'
import { AGENTS } from '../../data/agents'

export function AgentLibrary({ onAgentDragStart }) {
  const [searchQuery, setSearchQuery] = useState('')

  const filteredAgents = AGENTS.filter(
    agent =>
      agent.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      agent.role.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleDragStart = (e, agent) => {
    e.dataTransfer.effectAllowed = 'copy'
    e.dataTransfer.setData('application/json', JSON.stringify(agent))
    onAgentDragStart?.(agent)
  }

  return (
    <div className="h-full flex flex-col bg-gray-800 border-r border-gray-700">
      <div className="p-4 border-b border-gray-700">
        <h3 className="text-sm font-semibold text-white mb-3">Agent Library</h3>
        <div className="relative">
          <Search className="absolute left-3 top-2 text-gray-500" size={16} />
          <input
            type="text"
            placeholder="Search agents..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-gray-700 border border-gray-600 rounded-lg pl-9 pr-3 py-2 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="p-3 space-y-2">
          {filteredAgents.length === 0 ? (
            <p className="text-center text-gray-400 text-sm py-4">No agents found</p>
          ) : (
            filteredAgents.map(agent => (
              <div
                key={agent.id}
                draggable
                onDragStart={(e) => handleDragStart(e, agent)}
                className="bg-gray-700 hover:bg-gray-600 border border-gray-600 rounded-lg p-3 cursor-grab active:cursor-grabbing transition-colors group"
              >
                <div className="flex items-start gap-2">
                  <GripHorizontal size={16} className="text-gray-500 group-hover:text-gray-300 mt-0.5 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{agent.icon}</span>
                      <span className="text-white font-medium text-sm">{agent.name}</span>
                    </div>
                    <p className="text-gray-400 text-xs mt-1">{agent.role}</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
