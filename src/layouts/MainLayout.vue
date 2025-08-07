<template>
  <div class="flex min-h-screen" v-if="auth.authChecked">
    <SidebarAdmin v-if="auth.user?.role === 'admin'" />
    <SidebarKasir v-else-if="auth.user?.role === 'kasir'" />
    <!-- <SidebarKepalaGudang v-else-if="auth.user?.role === 'kepala gudang'" /> -->

    <!-- <div class="flex-1">
      <!-- Header -->
    <main class="flex-1 bg-gray-100 p-6">
      <router-view />
    </main>
  </div>
  <!-- </div> -->
</template>

<script setup>
import { useAuthStore } from '@/stores/auth'
import SidebarAdmin from '@/components/SidebarAdmin.vue'
import SidebarKasir from '@/components/SidebarKasir.vue'
// import SidebarKepalaGudang from '@/components/SidebarKepalaGudang.vue'

const auth = useAuthStore()

const sidebarComponent = computed(() =>
  auth.user?.role === 'admin'
    ? SidebarAdmin
    : auth.user?.role === 'kasir'
      ? SidebarKasir
      : SidebarKepalaGudang,
)
</script>
