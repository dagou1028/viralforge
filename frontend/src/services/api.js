import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || '/api'

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Attach JWT token to every request if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Handle 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// ========== Auth API ==========
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
}

// ========== Trends API ==========
export const trendsAPI = {
  getHotTopics: () => api.get('/trends/hot'),
  getRisingTopics: () => api.get('/trends/rising'),
  getTemplates: (category) => api.get('/trends/templates', { params: { category } }),
  parseVideo: (url) => api.post('/trends/parse', { url }),
}

// ========== Generate API ==========
export const generateAPI = {
  getPresets: () => api.get('/generate/presets'),
  writeScript: (data) => api.post('/generate/script', data),
  enhancePrompt: (data) => api.post('/generate/enhance-prompt', data),
  generateVideo: (data) => api.post('/generate/video', data),
  getVideoStatus: (id) => api.get(`/generate/status/${id}`),
}

// ========== User API ==========
export const userAPI = {
  getDashboard: () => api.get('/user/dashboard'),
  getHistory: (page) => api.get('/user/history', { params: { page } }),
  getVideo: (id) => api.get(`/user/video/${id}`),
}

export default api
