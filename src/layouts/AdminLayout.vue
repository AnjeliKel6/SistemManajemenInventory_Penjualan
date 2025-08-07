<template>
  <div class="flex">
    <SidebarAdmin />
    <main class="flex-1 p-6 bg-gray-100">
      <router-view />
    </main>
  </div>
</template>

<script setup>
import SidebarAdmin from '@/components/SidebarAdmin.vue'
</script>
