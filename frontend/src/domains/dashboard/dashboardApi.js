import api from '../../shared/lib/apiClient'

export const dashboardApi = {
  getOrgs: () => api.get('/api/orgs'),
  createOrg: (data) => api.post('/api/orgs', data),
  deleteOrg: (id) => api.delete(`/api/orgs/${id}`),
}
