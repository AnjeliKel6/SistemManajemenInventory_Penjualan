<template>
  <div
    class="w-full max-w-lg md:max-w-xl lg:max-w-2xl bg-white p-8 sm:p-10 md:p-12 rounded-xl shadow-2xl transform transition-all duration-300 hover:scale-105"
  >
    <h2 class="text-4xl font-extrabold text-center text-red-600 mb-10">TOKO UD.NANA</h2>

    <form @submit.prevent="handleLogin">
      <div class="mb-8">
        <label for="email" class="block text-lg font-semibold text-gray-700 mb-3">Email</label>
        <input
          id="email"
          v-model="form.email"
          type="email"
          placeholder="masukkan email Anda"
          class="w-full px-6 py-4 border border-gray-300 rounded-lg text-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200"
          required
        />
      </div>

      <div class="mb-8">
        <label for="password" class="block text-lg font-semibold text-gray-700 mb-3"
          >Password</label
        >
        <div class="relative">
          <input
            id="password"
            v-model="form.password"
            :type="passwordFieldType"
            placeholder="masukkan password Anda"
            class="w-full px-6 py-4 border border-gray-300 rounded-lg text-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200 pr-12"
            required
          />
          <button
            type="button"
            @click="togglePasswordVisibility"
            class="absolute inset-y-0 right-0 pr-4 flex items-center"
            aria-label="Toggle password visibility"
          >
            <svg
              v-if="passwordFieldType === 'password'"
              xmlns="http://www.w3.org/2000/svg"
              class="h-6 w-6 text-gray-500 hover:text-gray-700"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
              />
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
              />
            </svg>

            <svg
              v-else
              xmlns="http://www.w3.org/2000/svg"
              class="h-6 w-6 text-gray-500 hover:text-gray-700"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-2.75M12 9a3 3 0 100 6 3 3 0 000-6z"
              />
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M3 3l18 18"
              />
            </svg>
          </button>
        </div>
      </div>

      <div
        v-if="error"
        class="mb-8 text-red-600 text-base font-medium text-center bg-red-100 p-4 rounded-md animate-fade-in"
      >
        {{ error }}
      </div>

      <button
        type="submit"
        :disabled="isLoading"
        class="w-full bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white font-bold py-4 px-8 rounded-lg shadow-lg transform transition-all duration-300 hover:scale-100 active:scale-95 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-opacity-75 text-xl"
      >
        <span v-if="!isLoading">Masuk</span>
        <span v-else>Memproses...</span>
      </button>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import axiosInstance from '../../lib/axios'

const router = useRouter()
const auth = useAuthStore()

const error = ref<string | null>(null)
const passwordFieldType = ref<'password' | 'text'>('password')

const form = reactive({
  email: '',
  password: '',
})

const togglePasswordVisibility = () => {
  passwordFieldType.value = passwordFieldType.value === 'password' ? 'text' : 'password'
}

const isLoading = ref(false)

const handleLogin = async () => {
  error.value = null
  isLoading.value = true

  try {
    await auth.login(form.email, form.password)

    // Tambahkan proteksi: jika tidak ada user, jangan redirect
    if (!auth.user) {
      error.value = 'Login gagal. Silakan coba lagi.'
      return
    }

    if (auth.user.role === 'admin') {
      try {
        await axiosInstance.get('/api/run-schedule')
      } catch (err) {
        console.error('⚠️ Gagal menjalankan schedule:', err)
      }
      router.replace('/admin/dashboard')
    } else if (auth.user.role === 'kasir') {
      router.replace('/kasir/dashboard')
    } else {
      error.value = 'Akun tidak memiliki role yang valid.'
    }
  } catch (err: any) {
    console.error('Login gagal:', err)
    error.value = err.response?.data?.message || 'Email atau password salah. Silakan coba lagi.'
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
@keyframes fadeIn {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

.animate-fade-in {
  animation: fadeIn 0.5s ease-out forwards;
}
</style>
