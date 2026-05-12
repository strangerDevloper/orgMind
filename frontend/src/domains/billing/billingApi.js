import api from '../../shared/lib/apiClient'

export const billingApi = {
  createCheckout: (plan) => api.post('/api/billing/create-checkout', { plan }),
  createPortal: () => api.post('/api/billing/portal'),
  getUsage: () => api.get('/api/usage/me'),
}
