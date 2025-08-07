<template>
  <div class="w-80 h-screen text-black flex flex-col justify-between">
    <div>
      <div
        class="p-6 text-3xl font-bold border-b bg-blue-200 border-gray-200 text-center shadow-lg"
      >
        UD.NANA
      </div>

      <!-- Dashboard -->
      <router-link
        to="/kasir/dashboard"
        class="flex items-center gap-3 px-4 py-3 hover:bg-blue-200 rounded text-xl mt-4"
      >
        <HomeIcon class="w-6 h-6" />
        <span>Dashboard</span>
      </router-link>

      <!-- Navigasi -->
      <nav class="mt-6 text-xl space-y-1">
        <!-- Data Master Menu -->
        <div class="mb-6" v-if="auth.user?.role === 'admin' || auth.user?.role === 'kasir'">
          <button
            @click="toggleMaster"
            class="flex items-center justify-between w-full px-4 py-3 hover:bg-blue-200 focus:outline-none"
          >
            <div class="flex items-center gap-3">
              <Squares2X2Icon class="w-6 h-6" />
              <span>Data Master</span>
            </div>
            <ChevronDownIcon
              class="w-6 h-6 transition-transform duration-300"
              :class="{ 'rotate-180': isMasterOpen }"
            />
          </button>

          <div v-show="isMasterOpen" class="pl-10 space-y-2">
            <router-link
              to="/kasir/barang-list"
              class="block px-4 py-3 rounded"
              active-class="bg-blue-200"
            >
              <CubeIcon class="w-6 h-6 inline mr-2" /> Barang
            </router-link>
          </div>
        </div>

        <!-- Transaksi -->
        <div class="mb-6" v-if="auth.user?.role === 'admin' || auth.user?.role === 'kasir'">
          <button
            @click="toggleTransaksi"
            class="flex items-center justify-between w-full px-4 py-3 hover:bg-blue-200"
          >
            <div class="flex items-center gap-3">
              <CircleStackIcon class="w-6 h-6" />
              <span>Transaksi</span>
            </div>
            <ChevronDownIcon
              :class="{ 'rotate-180': isTransaksiOpen }"
              class="w-6 h-6 transition-transform"
            />
          </button>

          <div v-show="isTransaksiOpen" class="pl-10 space-y-2">
            <router-link
              to="/kasir/barang-keluar"
              class="block px-4 py-3 rounded"
              active-class="bg-blue-200"
            >
              <ArrowRightStartOnRectangleIcon class="w-6 h-6 inline mr-2" /> Barang Keluar
            </router-link>
          </div>
        </div>
      </nav>
    </div>

    <!-- Logout -->
    <div class="p-6 border-t border-gray-200">
      <button
        @click="handleLogout"
        class="flex items-center gap-3 text-red-600 hover:text-red-800 w-full text-left"
      >
        <ArrowDownCircleIcon class="w-6 h-6" />
        <span class="text-xl font-medium">Logout</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

// Heroicons
import {
  Squares2X2Icon,
  ChevronDownIcon,
  CubeIcon,
  TagIcon,
  AdjustmentsHorizontalIcon,
  TruckIcon,
  CircleStackIcon,
  ArrowRightEndOnRectangleIcon,
  ArrowRightStartOnRectangleIcon,
  BanknotesIcon,
  ChartPieIcon,
  Cog6ToothIcon,
  UserIcon,
  HomeIcon,
  ArrowDownCircleIcon,
} from '@heroicons/vue/24/outline'

// State
const isMasterOpen = ref(true)
const isTransaksiOpen = ref(true)
const isLaporanOpen = ref(true)
const isManajemenOpen = ref(true)

// Toggle
const toggleMaster = () => (isMasterOpen.value = !isMasterOpen.value)
const toggleTransaksi = () => (isTransaksiOpen.value = !isTransaksiOpen.value)
const toggleLaporan = () => (isLaporanOpen.value = !isLaporanOpen.value)
const toggleManajemen = () => (isManajemenOpen.value = !isManajemenOpen.value)

// Auth
const auth = useAuthStore()
const router = useRouter()

const handleLogout = async () => {
  await auth.logout()
  router.push('/login')
}
</script>
