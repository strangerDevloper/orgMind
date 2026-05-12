import api from '../../shared/lib/apiClient'

export const settingsApi = {
  updateProfile: (data) => api.put('/api/auth/me', data),
  updateAgentKey: (orgId, agentId, byokKey) =>
    api.put(`/api/orgs/${orgId}/agents/${agentId}`, { byokKey }),
  deleteAgentKey: (orgId, agentId) =>
    api.put(`/api/orgs/${orgId}/agents/${agentId}`, { byokKey: null }),
}
