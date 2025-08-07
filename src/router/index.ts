import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

// Layouts
import AuthLayout from '../layouts/AuthLayout.vue'
import KasirLayout from '../layouts/KasirLayout.vue'
import AdminLayout from '../layouts/AdminLayout.vue'

// Auth Pages
import Login from '../views/auth/Login.vue'

// Dashboard
import Dashboard from '../views/Dashboard.vue'

// Master Data
import BarangList from '../views/Admin/Data_Master/BarangList.vue'
import JenisList from '../views/Admin/Data_Master/JenisList.vue'
import SatuanList from '../views/Admin/Data_Master/SatuanList.vue'
import SupplierList from '../views/Admin/Data_Master/SupplierList.vue'

// Transaksi
import BarangMasuk from '../views/Admin/Transaksi/BarangMasuk.vue'
import BarangKeluar from '../views/Admin/Transaksi/BarangKeluar.vue'

// Laporan
import Stok from '../views/Admin/Laporan/Stok.vue'
import Pendapatan from '../views/Admin/Laporan/Pendapatan.vue'

// Pengaturan
import ManajemenUser from '../views/Admin/Pengaturan/ManajemenUser.vue'
// import KepalaGudangLayout from '@/layouts/KepalaGudangLayout.vue'

const routes = [
  {
    path: '/',
    redirect: '/login',
  },
  {
    path: '/login',
    component: AuthLayout,
    children: [
      {
        path: '',
        name: 'Login',
        component: Login,
      },
    ],
  },

  // ADMIN ROUTES
  {
    path: '/admin',
    component: AdminLayout,
    meta: { requiresAuth: true, roles: ['admin'] },
    children: [
      { path: 'dashboard', name: 'AdminDashboard', component: Dashboard },
      { path: 'barang-list', name: 'AdminBarangList', component: BarangList },
      { path: 'jenis-list', name: 'AdminJenisList', component: JenisList },
      { path: 'satuan-list', name: 'AdminSatuanList', component: SatuanList },
      { path: 'supplier-list', name: 'AdminSupplierList', component: SupplierList },
      { path: 'barang-masuk', name: 'AdminBarangMasuk', component: BarangMasuk },
      { path: 'barang-keluar', name: 'AdminBarangKeluar', component: BarangKeluar },
      { path: 'stok', name: 'AdminStok', component: Stok },
      { path: 'pendapatan', name: 'AdminPendapatan', component: Pendapatan },
      { path: 'manajemen-user', name: 'AdminManajemenUser', component: ManajemenUser },
    ],
  },

  // KASIR ROUTES
  {
    path: '/kasir',
    component: KasirLayout,
    meta: { requiresAuth: true, roles: ['kasir'] },
    children: [
      { path: 'dashboard', name: 'KasirDashboard', component: Dashboard },
      { path: 'barang-list', name: 'KasirBarangList', component: BarangList },
      { path: 'barang-keluar', name: 'KasirBarangKeluar', component: BarangKeluar },
      { path: 'jenis-list', name: 'KasirJenisList', component: JenisList },
      { path: 'satuan-list', name: 'KasirSatuanList', component: SatuanList },
      //{ path: 'barang-keluar', name: 'KasirBarangKeluar', component: BarangKeluar },
      // { path: 'pendapatan', name: 'KasirPendapatan', component: Pendapatan },

    ],
  },

  // KEPALA GUDANG ROUTES
  // {
  //   path: '/kepala_gudang',
  //   component: KepalaGudangLayout,
  //   meta: { requiresAuth: true, roles: ['kepala_gudang'] },
  //   children: [
  //     { path: 'dashboard', name: 'KepalaGudangDashboard', component: Dashboard },
  //     { path: 'barang-list', name: 'KepalaGudangBarangList', component: BarangList },
  //     { path: 'jenis-list', name: 'KepalaGudangJenisList', component: JenisList },
  //     { path: 'satuan-list', name: 'KepalaGudangSatuanList', component: SatuanList },
  //     { path: 'supplier-list', name: 'KepalaGudangSupplierList', component: SupplierList },
  //     { path: 'barang-masuk', name: 'KepalaGudangBarangMasuk', component: BarangMasuk },
  //     { path: 'barang-keluar', name: 'KepalaGudangBarangKeluar', component: BarangKeluar },
  //     { path: 'stok', name: 'KepalaGudangStok', component: Stok },
  //   ],
  // }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach(async (to, from, next) => {
  const auth = useAuthStore()

  if (!auth.authChecked) {
    try {
      await auth.fetchUser()
    } catch (e) {
      console.warn('Gagal fetch user:', e)
    }
  }



  const isAuthenticated = !!auth.user
  const isLoginPage = to.path === '/login'

  if (isLoginPage && isAuthenticated) {
    if (auth.user?.role === 'admin') return next('/admin/dashboard')
    if (auth.user?.role === 'kasir') return next('/kasir/dashboard')
    // if (auth.user?.role === 'kepala_gudang') return next('/kepala_gudang/dashboard')

  }

  if (to.meta.requiresAuth && !isAuthenticated && to.name !== 'Login') {
    return next('/login')
  }

  const allowedRoles = (to.meta?.roles ?? []) as string[]
  const userRole = auth.user?.role

  if (allowedRoles.length > 0 && userRole && !allowedRoles.includes(userRole)) {
    if (userRole === 'admin') return next('/admin/dashboard')
    if (userRole === 'kasir') return next('/kasir/dashboard')
    return next('/login')
  }

  return next()
})

export default router
