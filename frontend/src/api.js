import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 30000,
})

export const businessAPI = {
  find: (category, location) =>
    api.get('/businesses', { params: { category, location } }),
  categories: () => api.get('/businesses/categories'),
}

export const campaignAPI = {
  create: (data) => api.post('/campaigns', data),
  preview: (data) => api.post('/campaigns/preview', data),
  list: () => api.get('/campaigns'),
  get: (id) => api.get(`/campaigns/${id}`),
  logs: (id) => api.get(`/campaigns/${id}/logs`),
}

export const emailAPI = {
  list: (params) => api.get('/emails', { params }),
  stats: () => api.get('/emails/stats'),
}

export default api
