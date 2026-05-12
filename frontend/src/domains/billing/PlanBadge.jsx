export function PlanBadge({ plan }) {
  const colors = {
    FREE: 'bg-gray-700 text-gray-200',
    PRO: 'bg-blue-900 text-blue-200',
    TEAM: 'bg-purple-900 text-purple-200',
    ENTERPRISE: 'bg-yellow-900 text-yellow-200',
  }

  const labels = {
    FREE: 'Free',
    PRO: 'Pro',
    TEAM: 'Team',
    ENTERPRISE: 'Enterprise',
  }

  const color = colors[plan] || colors.FREE
  const label = labels[plan] || 'Free'

  return (
    <span className={`text-xs font-semibold px-3 py-1 rounded-full ${color}`}>
      {label}
    </span>
  )
}
