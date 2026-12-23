import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8000'

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
})

// Async interceptor: attach Bearer token if present
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('inkluskill_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response && err.response.status === 401) {
      localStorage.removeItem('inkluskill_token')
      localStorage.removeItem('inkluskill_user')
    }
    return Promise.reject(err)
  }
)

export default api
