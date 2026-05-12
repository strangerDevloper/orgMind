import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useCallback, useState, useEffect } from 'react'
import { useDebounce } from '../../shared/hooks/useDebounce'
import { canvasApi } from './canvasApi'

export function useCanvas(orgId) {
  const queryClient = useQueryClient()
  const [canvasState, setCanvasState] = useState(null)
  const [nodes, setNodes] = useState([])
  const [edges, setEdges] = useState([])
  const debouncedCanvasState = useDebounce(canvasState, 1500)

  // Fetch org and agents
  const { data: org, isLoading: orgLoading } = useQuery({
    queryKey: ['org', orgId],
    queryFn: () => canvasApi.getOrg(orgId).then(res => res.data),
  })

  const { data: agents = [], isLoading: agentsLoading } = useQuery({
    queryKey: ['agents', orgId],
    queryFn: () => canvasApi.getAgents(orgId).then(res => res.data),
  })

  // Build nodes and edges from agents and canvas state
  useEffect(() => {
    if (org?.canvasState) {
      setCanvasState(org.canvasState)
    }
  }, [org])

  useEffect(() => {
    if (!agents.length || !canvasState) return

    const newNodes = agents.map(agent => ({
      id: agent.id,
      data: { agentDefId: agent.agentDefId },
      position: canvasState[agent.id]?.nodePosition || { x: Math.random() * 400, y: Math.random() * 400 },
    }))

    const newEdges = []
    agents.forEach(agent => {
      const connections = canvasState[agent.id]?.connections || []
      connections.forEach(targetId => {
        newEdges.push({
          id: `${agent.id}-${targetId}`,
          source: agent.id,
          target: targetId,
          animated: true,
        })
      })
    })

    setNodes(newNodes)
    setEdges(newEdges)
  }, [agents, canvasState])

  // Auto-save canvas state
  const saveMutation = useMutation({
    mutationFn: () => canvasApi.updateOrg(orgId, { canvasState }),
  })

  useEffect(() => {
    if (debouncedCanvasState) {
      saveMutation.mutate()
    }
  }, [debouncedCanvasState])

  const handleNodeDragStop = useCallback((nodeId, position) => {
    setCanvasState(prev => ({
      ...prev,
      [nodeId]: {
        ...prev?.[nodeId],
        nodePosition: { x: position.x, y: position.y },
      },
    }))
  }, [])

  const handleConnect = useCallback((connection) => {
    setCanvasState(prev => ({
      ...prev,
      [connection.source]: {
        ...prev?.[connection.source],
        connections: [...(prev?.[connection.source]?.connections || []), connection.target],
      },
    }))
  }, [])

  const createAgentMutation = useMutation({
    mutationFn: (data) => canvasApi.createAgent(orgId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agents', orgId] })
    },
  })

  const handleAddAgent = useCallback((agentDefId, position) => {
    createAgentMutation.mutate({
      agentDefId,
      nodePosition: position,
    })
  }, [createAgentMutation, orgId])

  const deleteAgentMutation = useMutation({
    mutationFn: (agentId) => canvasApi.deleteAgent(orgId, agentId),
    onSuccess: (_, agentId) => {
      queryClient.invalidateQueries({ queryKey: ['agents', orgId] })
      setCanvasState(prev => {
        const newState = { ...prev }
        delete newState[agentId]
        return newState
      })
    },
  })

  const handleDeleteAgent = useCallback((agentId) => {
    deleteAgentMutation.mutate(agentId)
  }, [deleteAgentMutation])

  return {
    org,
    agents,
    nodes,
    edges,
    isLoading: orgLoading || agentsLoading,
    handleNodeDragStop,
    handleConnect,
    handleAddAgent,
    handleDeleteAgent,
    setCanvasState,
  }
}
