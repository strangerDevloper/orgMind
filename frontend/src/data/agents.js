export const AGENTS = [
  { id: 'CEO', name: 'CEO', role: 'Chief Executive Officer', description: 'Strategic leadership and vision', icon: '👑', color: '#6366f1' },
  { id: 'COO', name: 'COO', role: 'Chief Operating Officer', description: 'Operations and execution', icon: '⚙️', color: '#8b5cf6' },
  { id: 'CFO', name: 'CFO', role: 'Chief Financial Officer', description: 'Finance and financial strategy', icon: '💰', color: '#10b981' },
  { id: 'CTO', name: 'CTO', role: 'Chief Technology Officer', description: 'Technology and engineering', icon: '💻', color: '#3b82f6' },
  { id: 'CMO', name: 'CMO', role: 'Chief Marketing Officer', description: 'Marketing and brand strategy', icon: '📣', color: '#f59e0b' },
  { id: 'VP_SALES', name: 'VP Sales', role: 'VP of Sales', description: 'Sales strategy and pipeline', icon: '🤝', color: '#ef4444' },
  { id: 'VP_PRODUCT', name: 'VP Product', role: 'VP of Product', description: 'Product roadmap and strategy', icon: '🗺️', color: '#06b6d4' },
  { id: 'VP_ENGINEERING', name: 'VP Eng', role: 'VP of Engineering', description: 'Engineering team and delivery', icon: '🔧', color: '#84cc16' },
  { id: 'VP_MARKETING', name: 'VP Marketing', role: 'VP of Marketing', description: 'Marketing campaigns and growth', icon: '📊', color: '#f97316' },
  { id: 'HR_DIRECTOR', name: 'HR Director', role: 'HR Director', description: 'People and culture', icon: '👥', color: '#ec4899' },
  { id: 'LEGAL_COUNSEL', name: 'Legal', role: 'Legal Counsel', description: 'Legal strategy and compliance', icon: '⚖️', color: '#6b7280' },
  { id: 'DATA_ANALYST', name: 'Data Analyst', role: 'Data Analyst', description: 'Data insights and analytics', icon: '📈', color: '#0ea5e9' },
  { id: 'CUSTOMER_SUCCESS', name: 'CS Manager', role: 'Customer Success', description: 'Customer retention and success', icon: '🌟', color: '#14b8a6' },
  { id: 'GROWTH_HACKER', name: 'Growth', role: 'Growth Hacker', description: 'Growth experiments and optimization', icon: '🚀', color: '#a855f7' },
  { id: 'BRAND_STRATEGIST', name: 'Brand', role: 'Brand Strategist', description: 'Brand identity and positioning', icon: '🎨', color: '#f43f5e' },
]

export function getAgentById(id) {
  return AGENTS.find(a => a.id === id) || { id, name: id, role: id, description: '', icon: '🤖', color: '#6b7280' }
}
