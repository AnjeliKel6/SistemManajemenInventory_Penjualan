<template>
  <aside class="w-64 h-screen bg-gray-800 text-white p-4">
    <div v-if="auth.user?.role === 'admin'">
      <AdminSidebar />
    </div>
    <div v-else-if="auth.user?.role === 'kasir'">
      <KasirSidebar />
    </div>
    <!-- <div v-if="auth.user?.role === 'kepala_gudang'">
      <KepalaGudangSidebar />
    </div> -->
  </aside>
</template>

<script setup>
import AdminSidebar from './AdminSidebar.vue'
import KasirSidebar from './KasirSidebar.vue'
// import KepalaGudangSidebar from './KepalaGudangSidebar.vue'
import { useAuthStore } from '~/stores/auth'

const auth = useAuthStore()
</script>
