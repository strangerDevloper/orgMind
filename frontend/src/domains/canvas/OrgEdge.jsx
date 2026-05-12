import { BaseEdge, EdgeLabelRenderer, getBezierPath } from 'reactflow'

export function OrgEdge(props) {
  const { sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition } = props
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  })

  return (
    <>
      <BaseEdge path={edgePath} {...props} style={{ stroke: '#4b5563', strokeWidth: 2 }} />
      <EdgeLabelRenderer>
        <div
          style={{
            position: 'absolute',
            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            pointerEvents: 'none',
          }}
          className="text-xs text-gray-400 bg-gray-800 px-2 py-1 rounded border border-gray-700"
        >
          reports to
        </div>
      </EdgeLabelRenderer>
    </>
  )
}
