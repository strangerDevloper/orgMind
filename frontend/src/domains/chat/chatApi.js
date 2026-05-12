import api from '../../shared/lib/apiClient'

export const chatApi = {
  sendMessage: (data) => api.post('/api/ai/chat', data),
  broadcast: (data) => api.post('/api/ai/broadcast', data),
}
