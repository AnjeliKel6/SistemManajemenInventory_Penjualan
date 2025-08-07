import './assets/main.css'

import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { createPinia } from 'pinia'
import { useAuthStore } from '@/stores/auth'
import axiosInstance from '@/lib/axios'
const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)

async function getCsrfCookie() {
    try {
        await axiosInstance.get('/sanctum/csrf-cookie')
        console.log('CSRF cookie fetched successfully.')
    } catch (error) {
        console.error('Failed to fetch CSRF cookie:', error)
    }
}

async function initializeApp() {
    const auth = useAuthStore()
    auth.loadUserFromLocalStorage()
    await getCsrfCookie()
    app.mount('#app')
}

initializeApp()
