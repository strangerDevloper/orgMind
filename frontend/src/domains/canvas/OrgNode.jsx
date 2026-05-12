import { Handle, Position } from 'reactflow'
import { getAgentById } from '../../data/agents'

export function OrgNode({ data, selected }) {
  const agentDef = getAgentById(data.agentDefId)

  return (
    <div
      style={{
        borderColor: agentDef.color,
        borderWidth: selected ? 3 : 2,
      }}
      className={`bg-gray-800 rounded-xl p-4 min-w-[140px] cursor-pointer transition-all border-2 ${
        selected ? 'shadow-lg shadow-indigo-500/20 ring-2 ring-indigo-500' : ''
      }`}
    >
      <Handle type="target" position={Position.Top} className="!bg-gray-600" />
      <div className="flex flex-col items-center gap-1">
        <span className="text-2xl">{agentDef.icon}</span>
        <span className="text-white font-semibold text-sm text-center">{agentDef.name}</span>
        <span className="text-gray-400 text-xs text-center">{agentDef.role}</span>
      </div>
      <Handle type="source" position={Position.Bottom} className="!bg-gray-600" />
    </div>
  )
}
