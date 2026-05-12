import api from '../../shared/lib/apiClient'

export const canvasApi = {
  getOrg: (id) => api.get(`/api/orgs/${id}`),
  updateOrg: (id, data) => api.put(`/api/orgs/${id}`, data),
  getAgents: (orgId) => api.get(`/api/orgs/${orgId}/agents`),
  createAgent: (orgId, data) => api.post(`/api/orgs/${orgId}/agents`, data),
  updateAgent: (orgId, aid, data) => api.put(`/api/orgs/${orgId}/agents/${aid}`, data),
  deleteAgent: (orgId, aid) => api.delete(`/api/orgs/${orgId}/agents/${aid}`),
}
