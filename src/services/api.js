import axios from 'axios'

const apiHost = typeof window === 'undefined' ? 'localhost' : window.location.hostname

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || `http://${apiHost}:8000/api`,
  timeout: 15000,
  withCredentials: true,
})

api.interceptors.request.use(
  (config) => {
    config.headers.Accept = 'application/json'
    return config
  },
  (error) => Promise.reject(error),
)

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const detail = error.response?.data?.detail

    if (typeof detail === 'string' && detail.trim()) {
      error.message = detail
    }

    return Promise.reject(error)
  },
)

export default api
