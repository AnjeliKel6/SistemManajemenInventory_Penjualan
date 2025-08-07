import { defineStore } from 'pinia'
import axiosInstance from '@/lib/axios'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null as null | { id: number; name: string; email: string; role: string },
    token: null as string | null,
    loading: false,
    authChecked: false,
  }),

  getters: {
    isAdmin: (state) => state.user?.role === 'admin',
    isKasir: (state) => state.user?.role === 'kasir',
    // isKepala_gudang: (state) => state.user?.role === 'kepala_gudang',

  },

  actions: {
    async login(email: string, password: string) {
      this.loading = true
      try {
        const res = await axiosInstance.post('/api/login', { email, password })

        this.token = res.data.access_token
        this.user = res.data.user

        if (this.token) {
          localStorage.setItem('token', this.token)
          axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${this.token}`
        }

        localStorage.setItem('user', JSON.stringify(this.user))
      } catch (error) {
        throw error
      } finally {
        this.loading = false
        this.authChecked = true
      }
    },

    async fetchUser() {
      try {
        const token = this.token || localStorage.getItem('token')
        if (!token) {
          this.user = null
          this.authChecked = true
          return
        }

        this.token = token
        axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`

        const res = await axiosInstance.get('/api/user')
        this.user = res.data

        localStorage.setItem('user', JSON.stringify(this.user))
      } catch (error) {
        console.error('fetchUser gagal:', error)
        this.user = null
      } finally {
        this.authChecked = true
      }
    },

    async logout() {
      try {
        await axiosInstance.post('/api/logout')
      } catch (e) {
        console.warn('Logout error:', e)
      } finally {
        this.user = null
        this.token = null
        this.authChecked = false
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        delete axiosInstance.defaults.headers.common['Authorization']
      }
    },

    loadUserFromLocalStorage() {
      const token = localStorage.getItem('token')
      const user = localStorage.getItem('user')

      if (token) {
        this.token = token
        axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`
      }

      if (user) {
        this.user = JSON.parse(user)
      }

      this.authChecked = true
    },

    async checkAuth() {
      if (!this.authChecked) {
        await this.fetchUser()
      }
    }
  }
})
