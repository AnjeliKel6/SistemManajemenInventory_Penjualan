<template>
  <div class="flex">
    <SidebarKasir />
    <main class="flex-1 p-6 bg-gray-100">
      <router-view />
    </main>
  </div>
</template>

<script setup>
import SidebarKasir from '@/components/SidebarKasir.vue'
</script>
