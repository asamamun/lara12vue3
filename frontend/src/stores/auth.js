import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '@/api/axios'

export const useAuthStore = defineStore('auth', () => {
  // State
  const user = ref(null)
  const isAuthenticated = ref(false)
  const loading = ref(false)

  // Getters
  const isAdmin = computed(() => user.value?.role === 'admin')
  const isManager = computed(() => user.value?.role === 'manager')
  const isUser = computed(() => user.value?.role === 'user')
  const userName = computed(() => user.value?.name || '')
  const userEmail = computed(() => user.value?.email || '')
  const userRole = computed(() => user.value?.role || '')

  /**
   * Fetch CSRF cookie from Sanctum (must be called before login/register).
   */
  async function getCsrfCookie() {
    await api.get('/sanctum/csrf-cookie')
  }

  /**
   * Attempt to log in with email and password.
   */
  async function login(credentials) {
    loading.value = true
    try {
      await getCsrfCookie()
      const response = await api.post('/api/login', credentials)
      user.value = response.data.user
      isAuthenticated.value = true
      return response.data
    } finally {
      loading.value = false
    }
  }

  /**
   * Register a new user account.
   */
  async function register(userData) {
    loading.value = true
    try {
      await getCsrfCookie()
      const response = await api.post('/api/register', userData)
      user.value = response.data.user
      isAuthenticated.value = true
      return response.data
    } finally {
      loading.value = false
    }
  }

  /**
   * Log out the current user.
   */
  async function logout() {
    try {
      await api.post('/api/logout')
    } catch {
      // Ignore errors on logout (session may already be expired)
    } finally {
      user.value = null
      isAuthenticated.value = false
    }
  }

  /**
   * Fetch the currently authenticated user.
   */
  async function fetchUser() {
    try {
      const response = await api.get('/api/me')
      user.value = response.data.user
      isAuthenticated.value = true
    } catch {
      user.value = null
      isAuthenticated.value = false
    }
  }

  /**
   * Clear auth state (used when 401 intercepted).
   */
  function clearAuth() {
    user.value = null
    isAuthenticated.value = false
  }

  return {
    // State
    user,
    isAuthenticated,
    loading,
    // Getters
    isAdmin,
    isManager,
    isUser,
    userName,
    userEmail,
    userRole,
    // Actions
    getCsrfCookie,
    login,
    register,
    logout,
    fetchUser,
    clearAuth,
  }
})
