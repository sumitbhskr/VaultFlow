/**
 * ──────────────────────────────────────────
 *  API SERVICE  —  services/api.js
 *  Axios instance with interceptors
 *  Connects to backend: http://localhost:3000
 * ──────────────────────────────────────────
 */
import axios from 'axios'

// Base URL — Vite proxy forwards /api → http://localhost:3000/api
const api = axios.create({
  baseURL        : '/api',
  withCredentials: true,          // send cookies
  headers        : { 'Content-Type': 'application/json' },
})

/* ── REQUEST INTERCEPTOR: attach JWT token ── */
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ledger_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

/* ── RESPONSE INTERCEPTOR: handle 401 globally ── */
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('ledger_token')
      localStorage.removeItem('ledger_user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

/* ═══════════════════════════════════════════
   AUTH  API
═══════════════════════════════════════════ */
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login   : (data) => api.post('/auth/login',    data),
  logout  : ()     => api.post('/auth/logout'),
}

/* ═══════════════════════════════════════════
   ACCOUNT  API
═══════════════════════════════════════════ */
export const accountAPI = {
  create    : ()   => api.post('/accounts'),
  getAll    : ()   => api.get('/accounts'),
  getBalance: (id) => api.get(`/accounts/balance/${id}`),
}

/* ═══════════════════════════════════════════
   TRANSACTION  API
═══════════════════════════════════════════ */
export const transactionAPI = {
  create: (data) => api.post('/transactions', data),
}

export default api