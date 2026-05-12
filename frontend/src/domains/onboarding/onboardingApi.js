import api from '../../shared/lib/apiClient'

export const onboardingApi = {
  suggest: (data) => api.post('/api/onboarding/suggest', data),
}
