import { useParams, useNavigate } from 'react-router-dom'
import { useState, useEffect, useCallback } from 'react'
import ReactFlow, {
  Controls, Background,
  useNodesState, useEdgesState,
  useReactFlow, ReactFlowProvider,
} from 'reactflow'
import 'reactflow/dist/style.css'
import { ChevronLeft, Trash2, Loader } from 'lucide-react'
import { useCanvas } from './useCanvas'
import { OrgNode } from './OrgNode'
import { OrgEdge } from './OrgEdge'
import { AgentLibrary } from './AgentLibrary'
import { ChatPanel } from '../chat/ChatPanel'
import { BroadcastPanel } from '../chat/BroadcastPanel'
import { MemoryPanel } from '../chat/MemoryPanel'
import { ActivityPanel } from '../chat/ActivityPanel'
import { QuickStartModal } from '../onboarding/QuickStartModal'
import { OnboardingTooltips } from '../onboarding/OnboardingTooltips'
import { useToast } from '../../shared/components/Toast'

const nodeTypes = { orgNode: OrgNode }
const edgeTypes = { orgEdge: OrgEdge }

// ─── Inner canvas component — must be a child of ReactFlowProvider ────────────
function CanvasInner({ orgId, org, agents, isLoading, canvasNodes, canvasEdges,
                       handleNodeDragStop, handleConnect, handleAddAgent, handleDeleteAgent }) {
  const navigate = useNavigate()
  const { addToast } = useToast()
  const { screenToFlowPosition } = useReactFlow()

  const [nodes, setNodes, onNodesChange] = useNodesState([])
  const [edges, setEdges, onEdgesChange] = useEdgesState([])
  const [selectedNodeId, setSelectedNodeId] = useState(null)
  const [rightPanelTab, setRightPanelTab] = useState('broadcast')
  const [showQuickStart, setShowQuickStart] = useState(false)
  const [showOnboarding, setShowOnboarding] = useState(false)

  // Sync from canvas hook state
  useEffect(() => { setNodes(canvasNodes) }, [canvasNodes, setNodes])
  useEffect(() => { setEdges(canvasEdges) }, [canvasEdges, setEdges])

  // Show quick start if no agents after load
  useEffect(() => {
    if (!isLoading && agents.length === 0) setShowQuickStart(true)
  }, [agents.length, isLoading])

  const handleNodeClick = useCallback((_, node) => {
    setSelectedNodeId(node.id)
    setRightPanelTab('chat')
  }, [])

  const handlePaneClick = useCallback(() => setSelectedNodeId(null), [])

  const handleDragOver = useCallback((e) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'copy'
  }, [])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    const raw = e.dataTransfer.getData('application/json')
    if (!raw) return
    try {
      const agentDef = JSON.parse(raw)
      const position = screenToFlowPosition({ x: e.clientX, y: e.clientY })
      handleAddAgent(agentDef.id, position)
      addToast(`Added ${agentDef.name}`, 'success')
    } catch { /* ignore bad data */ }
  }, [screenToFlowPosition, handleAddAgent, addToast])

  const handleDeleteSelected = useCallback(() => {
    if (!selectedNodeId) return
    handleDeleteAgent(selectedNodeId)
    setSelectedNodeId(null)
    addToast('Agent removed', 'success')
  }, [selectedNodeId, handleDeleteAgent, addToast])

  const handleQuickStartComplete = useCallback((data) => {
    if (data.suggestedAgentDefIds?.length) {
      const cols = 3
      data.suggestedAgentDefIds.forEach((agentDefId, idx) => {
        const col = idx % cols
        const row = Math.floor(idx / cols)
        handleAddAgent(agentDefId, { x: col * 220 + 100, y: row * 180 + 80 })
      })
    }
    setShowQuickStart(false)
    setShowOnboarding(true)
  }, [handleAddAgent])

  const selectedAgent = selectedNodeId ? agents.find(a => a.id === selectedNodeId) : null

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900">
        <Loader className="animate-spin text-indigo-500" size={36} />
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-gray-900 overflow-hidden">
      {/* ── Left Sidebar: Agent Library ── */}
      <div className="w-64 flex-shrink-0 border-r border-gray-700 flex flex-col overflow-hidden">
        <AgentLibrary />
      </div>

      {/* ── Main Canvas Area ── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Bar */}
        <div className="h-14 flex-shrink-0 bg-gray-800 border-b border-gray-700 flex items-center justify-between px-5">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 text-gray-300 hover:text-white transition-colors text-sm"
          >
            <ChevronLeft size={18} />
            <span className="font-semibold truncate max-w-[200px]">{org?.name || 'Organization'}</span>
          </button>
          {selectedAgent && (
            <button
              onClick={handleDeleteSelected}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-900/60 hover:bg-red-800 text-red-300 text-xs transition-colors"
            >
              <Trash2 size={14} /> Remove
            </button>
          )}
        </div>

        {/* Canvas */}
        <div
          className="flex-1 overflow-hidden"
          onDragOver={handleDragOver}
          onDrop={handleDrop}
        >
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={handleConnect}
            onNodeClick={handleNodeClick}
            onPaneClick={handlePaneClick}
            onNodeDragStop={(_, node) => handleNodeDragStop(node.id, node.position)}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            fitView
            deleteKeyCode="Delete"
          >
            <Background color="#374151" gap={20} />
            <Controls />
          </ReactFlow>
        </div>
      </div>

      {/* ── Right Panel: tabs ── */}
      <div className="w-96 flex-shrink-0 border-l border-gray-700 bg-gray-800 flex flex-col overflow-hidden">
        {/* Tab Bar */}
        <div className="flex border-b border-gray-700 flex-shrink-0">
          {[
            { id: 'broadcast', label: 'Broadcast', icon: '📢' },
            { id: 'chat',      label: 'Chat',      icon: '💬' },
            { id: 'memory',    label: 'Memory',    icon: '🧠' },
            { id: 'activity',  label: 'Activity',  icon: '📊' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setRightPanelTab(tab.id)}
              className={`flex-1 py-3 px-1 text-xs font-medium transition-colors border-b-2 ${
                rightPanelTab === tab.id
                  ? 'border-indigo-500 text-white bg-gray-900/30'
                  : 'border-transparent text-gray-400 hover:text-gray-200'
              }`}
            >
              <span className="block">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Panel Content */}
        <div className="flex-1 overflow-y-auto">
          {rightPanelTab === 'chat' && selectedAgent
            ? <ChatPanel agent={selectedAgent} orgId={orgId} />
            : rightPanelTab === 'chat'
            ? <div className="p-6 text-gray-400 text-center text-sm mt-8">Click an agent on the canvas to chat</div>
            : rightPanelTab === 'broadcast'
            ? <BroadcastPanel orgId={orgId} agents={agents} />
            : rightPanelTab === 'memory'
            ? <MemoryPanel orgId={orgId} />
            : <ActivityPanel orgId={orgId} />
          }
        </div>
      </div>

      {/* Modals */}
      {showQuickStart && (
        <QuickStartModal orgId={orgId} onComplete={handleQuickStartComplete} />
      )}
      {showOnboarding && agents.length > 0 && (
        <OnboardingTooltips onComplete={() => setShowOnboarding(false)} />
      )}
    </div>
  )
}

// ─── Outer shell: wraps in ReactFlowProvider ──────────────────────────────────
export function CanvasPage() {
  const { orgId } = useParams()
  const { org, agents, nodes, edges, isLoading,
          handleNodeDragStop, handleConnect, handleAddAgent, handleDeleteAgent } = useCanvas(orgId)

  return (
    <ReactFlowProvider>
      <CanvasInner
        orgId={orgId}
        org={org}
        agents={agents}
        isLoading={isLoading}
        canvasNodes={nodes}
        canvasEdges={edges}
        handleNodeDragStop={handleNodeDragStop}
        handleConnect={handleConnect}
        handleAddAgent={handleAddAgent}
        handleDeleteAgent={handleDeleteAgent}
      />
    </ReactFlowProvider>
  )
}
