import axios from 'axios'

/**
 * IMPORTANT: We intentionally use RELATIVE URLs (no host/port in baseURL).
 *
 * In development, requests like "/api/login" and "/sanctum/csrf-cookie"
 * flow through the Vite dev-server proxy (see vite.config.js), which forwards
 * them to the Laravel backend at http://localhost:8000.
 *
 * This keeps every request SAME-ORIGIN from the browser's perspective, so
 * Sanctum's XSRF-TOKEN cookie is stored and sent back correctly. Using an
 * absolute baseURL (e.g. http://localhost:8000) would make requests cross-origin
 * and break CSRF cookie handling, causing 419 errors.
 *
 * For production, serve the built frontend and API from the same origin
 * (or update the proxy / web server config accordingly).
 */
const api = axios.create({
  baseURL: '/', // relative — relies on Vite proxy in dev
  withCredentials: true,
  withXSRFToken: true, // ensures XSRF-TOKEN cookie is sent on XHR
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
})

// Response interceptor — handle 401 globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Session expired or invalid — redirect to login
      const currentPath = window.location.pathname
      if (currentPath !== '/login' && currentPath !== '/register') {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

export default api
