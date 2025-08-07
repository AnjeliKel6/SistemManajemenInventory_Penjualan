<template>
  <div class="rounded-4xl p-8 bg-gray-50 min-h-screen">
    <div
      class="bg-white rounded-2xl shadow-xl p-6 flex flex-col justify-center items-left text-left transition-all duration-300 hover:shadow-2xl hover:scale-[1.01] col-span-1 md:col-span-3 mb-8"
    >
      <h1 class="text-3xl md:text-4xl font-bold text-blue-600 mb-2">
        {{
          auth.user?.role === 'admin'
            ? 'Dashboard Admin'
            : auth.user?.role === 'kasir'
              ? 'Dashboard Kasir'
              : 'Dashboard'
        }}
      </h1>
      <p class="text-xl text-gray-700">
        {{ greeting }}
      </p>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
      <div
        class="bg-white rounded-2xl shadow-xl p-6 flex items-center space-x-5 transition-all duration-300 hover:shadow-2xl hover:scale-[1.01]"
      >
        <div
          class="flex-shrink-0 bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-full p-4 flex items-center justify-center shadow-lg"
        >
          <CubeIcon class="h-10 w-10 text-white" />
        </div>
        <div>
          <p class="text-gray-600 text-xl font-semibold">Total Barang</p>
          <p v-if="loadingStats" class="text-4xl font-bold text-gray-900 animate-pulse">...</p>
          <p v-else class="text-4xl font-bold text-gray-900">{{ totalBarang }}</p>
        </div>
      </div>

      <div
        class="bg-white rounded-2xl shadow-xl p-6 flex items-center space-x-5 transition-all duration-300 hover:shadow-2xl hover:scale-[1.01]"
      >
        <div
          class="flex-shrink-0 bg-gradient-to-br from-green-500 to-green-700 rounded-full p-4 flex items-center justify-center shadow-lg"
        >
          <ArrowDownOnSquareIcon class="h-10 w-10 text-white" />
        </div>
        <div>
          <p class="text-gray-600 text-xl font-semibold">Barang Masuk</p>
          <p v-if="loadingStats" class="text-4xl font-bold text-gray-900 animate-pulse">...</p>
          <p v-else class="text-4xl font-bold text-gray-900">{{ totalBarangMasuk }}</p>
          <p class="text-sm text-gray-500 mt-1">({{ barangMasukPeriod }})</p>
        </div>
      </div>

      <div
        class="bg-white rounded-2xl shadow-xl p-6 flex items-center space-x-5 transition-all duration-300 hover:shadow-2xl hover:scale-[1.01]"
      >
        <div
          class="flex-shrink-0 bg-gradient-to-br from-red-500 to-red-700 rounded-full p-4 flex items-center justify-center shadow-lg"
        >
          <ArrowUpOnSquareIcon class="h-10 w-10 text-white" />
        </div>
        <div>
          <p class="text-gray-600 text-xl font-semibold">Barang Keluar</p>
          <p v-if="loadingStats" class="text-4xl font-bold text-gray-900 animate-pulse">...</p>
          <p v-else class="text-4xl font-bold text-gray-900">{{ totalBarangKeluar }}</p>
          <p class="text-sm text-gray-500 mt-1">({{ barangKeluarPeriod }})</p>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
      <div v-if="auth.user?.role === 'admin'" class="bg-white rounded-2xl shadow-xl p-8">
        <h2 class="text-center text-3xl font-bold text-gray-800 mb-6">
          Grafik Pembelian dan Penjualan
        </h2>
        <!-- Dropdown Tahun & Bulan -->
        <div class="flex justify-center gap-3 mb-6">
          <select
            v-model="selectedPeriod"
            @change="handleFilterChange"
            class="border border-gray-300 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="daily">Harian</option>
            <option value="weekly">Mingguan</option>
            <option value="monthly">Bulanan</option>
            <option value="yearly">Tahunan</option>
          </select>
          <select
            v-if="selectedPeriod === 'weekly'"
            v-model="selectedMonth"
            @change="handleFilterChange"
            class="border border-gray-300 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option :value="''">Semua Bulan</option>
            <option v-for="(month, index) in months" :key="index" :value="index + 1">
              {{ month }}
            </option>
          </select>
        </div>

        <div v-if="loadingChart" class="text-center py-10">
          <div class="flex justify-center items-center text-indigo-600 text-xl">
            <svg
              class="animate-spin -ml-1 mr-3 h-8 w-8 text-indigo-500"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                class="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                stroke-width="4"
              ></circle>
              <path
                class="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
            Memuat data grafik...
          </div>
        </div>
        <div
          v-else-if="chartError"
          class="text-red-600 bg-red-50 border border-red-200 rounded p-4 text-center py-4"
        >
          <p class="font-medium">⚠️ Terjadi Kesalahan Memuat Grafik:</p>
          <p>{{ chartError }}</p>
        </div>
        <div
          v-else-if="!chartData.labels || chartData.labels.length === 0"
          class="text-gray-600 text-center py-10 text-xl"
        >
          <p class="font-bold mb-2">Tidak ada data transaksi untuk bulan ini.</p>
          <p class="text-base text-gray-500">
            Lakukan transaksi pembelian atau penjualan untuk melihat grafik.
          </p>
        </div>
        <div v-else class="h-96">
          <LineChart :chart-data="chartData" :chart-options="chartOptions" />
        </div>
      </div>

      <div class="bg-white rounded-2xl shadow-xl p-8">
        <h2 class="text-3xl font-bold text-red-700 mb-6 flex items-center">
          <ExclamationTriangleIcon class="h-9 w-9 mr-3 text-red-500" />
          Stok Barang di Bawah Minimum
        </h2>

        <div v-if="loadingMinStock" class="text-gray-600 text-center py-4">
          <div class="flex justify-center items-center">
            <svg
              class="animate-spin -ml-1 mr-3 h-8 w-8 text-indigo-500"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                class="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                stroke-width="4"
              ></circle>
              <path
                class="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
            <span class="text-lg">Memuat data stok minimum...</span>
          </div>
        </div>
        <div
          v-else-if="errorMinStock"
          class="text-red-600 bg-red-50 border border-red-200 rounded p-4 text-center py-4"
        >
          <p class="font-medium">⚠️ Terjadi Kesalahan:</p>
          <p>{{ errorMinStock }}</p>
        </div>
        <div
          v-else-if="lowStockItems.length === 0"
          class="text-gray-600 text-center py-10 text-xl bg-green-50 border border-green-200 rounded"
        >
          <p class="font-bold text-green-700 mb-2">🎉 Selamat!</p>
          <p>Semua stok barang aman dan di atas batas minimum.</p>
          <p class="mt-2 text-base text-gray-500">Anda bisa bersantai sejenak.</p>
        </div>
        <div v-else class="overflow-x-auto shadow-md rounded-lg">
          <table class="min-w-full table-auto border-collapse text-lg">
            <thead class="bg-red-100 border-b border-red-200">
              <tr>
                <th
                  class="py-3 px-4 text-center text-lg font-semibold text-red-800 uppercase tracking-wider"
                >
                  No
                </th>
                <th
                  class="py-3 px-4 text-center text-lg font-semibold text-red-800 uppercase tracking-wider"
                >
                  Kode Barang
                </th>
                <th
                  class="py-3 px-4 text-center text-lg font-semibold text-red-800 uppercase tracking-wider"
                >
                  Nama Barang
                </th>
                <th
                  class="py-3 px-4 text-center text-lg font-semibold text-red-800 uppercase tracking-wider"
                >
                  Jenis
                </th>
                <th
                  class="py-3 px-4 text-center text-lg font-semibold text-red-800 uppercase tracking-wider"
                >
                  Stok
                </th>
                <th
                  class="py-3 px-4 text-center text-lg font-semibold text-red-800 uppercase tracking-wider"
                >
                  Satuan
                </th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(item, index) in lowStockItems"
                :key="item.id"
                class="bg-white border-b border-gray-200 hover:bg-red-50 transition-colors duration-200"
              >
                <td class="py-3 px-4 text-gray-800 text-xl text-center">{{ index + 1 }}</td>
                <td class="py-3 px-4 text-gray-800 text-xl text-center">{{ item.kode_barang }}</td>
                <td class="py-3 px-4 text-gray-800 text-xl text-left">{{ item.nama_barang }}</td>
                <td class="py-3 px-4 text-gray-800 text-xl text-center">
                  {{ getJenisName(item.jenis_id) }}
                </td>
                <td class="py-3 px-4 font-bold text-red-600 text-xl text-center">
                  {{ item.stok }}
                </td>

                <td class="py-3 px-4 text-gray-800 text-xl text-center">
                  {{ getSatuanName(item.satuan_id) }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <transition name="modal-fade">
      <div
        v-if="showDetailModal"
        class="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4"
        @click.self="closeDetailModal"
      >
        <div
          class="bg-white rounded-3xl shadow-xl p-10 w-[600px] max-h-[90vh] overflow-hidden transform transition-all duration-300 ease-out scale-95 opacity-0"
          :class="{ 'scale-100 opacity-100': showDetailModal }"
        >
          <div class="flex justify-between items-center mb-6 border-b-2 pb-4">
            <h3 class="text-4xl font-extrabold text-gray-800">Detail Barang</h3>
            <button @click="closeDetailModal" class="text-gray-500 hover:text-gray-800">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                class="h-8 w-8"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <div class="space-y-5 text-xl overflow-y-auto max-h-[calc(90vh-180px)] pr-2">
            <div class="grid grid-cols-2 gap-x-4 gap-y-2">
              <p class="text-gray-600 font-semibold">Nama Barang:</p>
              <p class="text-gray-900">{{ detailItem ? detailItem.nama_barang : 'N/A' }}</p>

              <p class="text-gray-600 font-semibold">Kode Barang:</p>
              <p class="text-gray-900">{{ detailItem ? detailItem.kode_barang : 'N/A' }}</p>

              <p class="text-gray-600 font-semibold">Jenis:</p>
              <p class="text-gray-900">
                {{ getJenisName(detailItem ? detailItem.jenis_id : null) }}
              </p>

              <p class="text-gray-600 font-semibold">Satuan:</p>
              <p class="text-gray-900">
                {{ getSatuanName(detailItem ? detailItem.satuan_id : null) }}
              </p>

              <p class="text-gray-600 font-semibold">Harga Beli:</p>
              <p class="text-gray-900">
                {{ formatCurrency(detailItem ? detailItem.harga_beli : 0) }}
              </p>

              <p class="text-gray-600 font-semibold">Harga Jual:</p>
              <p class="text-gray-900">
                {{ formatCurrency(detailItem ? detailItem.harga_jual : 0) }}
              </p>

              <p class="text-gray-600 font-semibold">Stok:</p>
              <p class="text-gray-900">{{ detailItem ? detailItem.stok : 0 }}</p>

              <p class="text-gray-600 font-semibold">Stok Minimum:</p>
              <p class="text-gray-900">{{ detailItem ? detailItem.stok_minimum : 0 }}</p>
            </div>
          </div>

          <div class="flex justify-center mt-8 pt-4 border-t-2">
            <button
              @click="closeDetailModal"
              class="px-8 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition duration-200 text-xl shadow-md"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script>
import { useAuthStore } from '@/stores/auth'
import axiosInstance from '@/lib/axios'
import { format, startOfMonth, endOfMonth, startOfYear, endOfYear, parseISO } from 'date-fns'
import idLocale from 'date-fns/locale/id'
import { startOfWeek, endOfWeek } from 'date-fns'

import {
  CubeIcon,
  ArrowDownOnSquareIcon,
  ArrowUpOnSquareIcon,
  ExclamationTriangleIcon,
} from '@heroicons/vue/24/solid'

import LineChart from '../components/charts/LineChart.vue'

export default {
  computed: {
    auth() {
      return useAuthStore()
    },
  },
  components: {
    CubeIcon,
    ArrowDownOnSquareIcon,
    ArrowUpOnSquareIcon,
    ExclamationTriangleIcon,
    LineChart,
  },
  data() {
    const today = new Date()
    const firstDayOfMonth = format(startOfMonth(today), 'yyyy-MM-dd')
    const lastDayOfMonth = format(endOfMonth(today), 'yyyy-MM-dd')
    return {
      totalBarang: 0,
      totalBarangMasuk: 0,
      totalBarangKeluar: 0,
      barangMasukPeriod: 'Hari Ini',
      barangKeluarPeriod: 'Hari Ini',
      loadingStats: true,
      errorStats: null,
      greeting: '',

      lowStockItems: [],
      loadingMinStock: true,
      errorMinStock: null,

      jenisList: [],
      satuanList: [],

      showDetailModal: false,
      detailItem: null,

      selectedPeriod: 'daily',
      selectedYear: today.getFullYear(),
      selectedMonth: '',
      availableYears: Array.from({ length: 10 }, (_, i) => today.getFullYear() - i).reverse(),
      months: [
        'Januari',
        'Februari',
        'Maret',
        'April',
        'Mei',
        'Juni',
        'Juli',
        'Agustus',
        'September',
        'Oktober',
        'November',
        'Desember',
      ],

      chartStartDate: firstDayOfMonth,
      chartEndDate: lastDayOfMonth,

      chartData: {
        labels: [],
        datasets: [
          {
            label: 'Pembelian',
            backgroundColor: 'rgba(196, 14, 14, 0.5)',
            borderColor: '#c40e0e',
            tension: 0.3,
            fill: false,
            data: [],
          },
          {
            label: 'Penjualan',
            backgroundColor: 'rgba(72, 187, 120, 0.5)',
            borderColor: '#48bb78',
            tension: 0.3,
            fill: false,
            data: [],
          },
        ],
      },
      chartOptions: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          tooltip: {
            callbacks: {
              label(context) {
                let label = context.dataset.label || ''
                if (label) label += ': '
                if (context.parsed.y !== null) {
                  label += new Intl.NumberFormat('id-ID', {
                    style: 'currency',
                    currency: 'IDR',
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 0,
                  }).format(context.parsed.y)
                }
                return label
              },
            },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback(value) {
                return new Intl.NumberFormat('id-ID', {
                  style: 'currency',
                  currency: 'IDR',
                  minimumFractionDigits: 0,
                  maximumFractionDigits: 0,
                }).format(value)
              },
            },
          },
        },
      },
      loadingChart: true,
      chartError: null,
    }
  },
  mounted() {
    this.greeting = this.getGreeting()
    this.loadJenis()
    this.loadSatuan()
    this.fetchChartData()
    this.fetchDashboardStats()
    this.fetchLowStockItems()
  },
  methods: {
    getGreeting() {
      const hours = new Date().getHours()
      if (hours >= 5 && hours < 11) return 'Selamat Pagi! 🌤️'
      if (hours >= 11 && hours < 15) return 'Selamat Siang! ☀️'
      if (hours >= 15 && hours < 18) return 'Selamat Sore! 🌅'
      return 'Selamat Malam! 🌙'
    },

    getWeekOfMonth(date) {
      const startWeek = startOfWeek(startOfMonth(date), { weekStartsOn: 1 })
      const currentWeek = startOfWeek(date, { weekStartsOn: 1 })
      return Math.ceil((currentWeek - startWeek) / (7 * 24 * 60 * 60 * 1000)) + 1
    },

    handleFilterChange() {
      const year = parseInt(this.selectedYear)
      const month = this.selectedMonth !== '' ? parseInt(this.selectedMonth) : null
      const today = new Date()

      if (this.selectedPeriod === 'daily') {
        const start = startOfWeek(today, { weekStartsOn: 1 })
        const end = endOfWeek(today, { weekStartsOn: 1 })
        this.chartStartDate = format(start, 'yyyy-MM-dd')
        this.chartEndDate = format(end, 'yyyy-MM-dd')
      } else if (this.selectedPeriod === 'weekly') {
        const base = month ? new Date(year, month - 1, 1) : new Date()
        const start = startOfWeek(startOfMonth(base), { weekStartsOn: 1 })
        const end = endOfWeek(endOfMonth(base), { weekStartsOn: 1 })
        this.chartStartDate = format(start, 'yyyy-MM-dd')
        this.chartEndDate = format(end, 'yyyy-MM-dd')
      } else if (this.selectedPeriod === 'monthly') {
        const start = startOfYear(new Date(year, 0))
        const end = endOfYear(new Date(year, 0))
        this.chartStartDate = format(start, 'yyyy-MM-dd')
        this.chartEndDate = format(end, 'yyyy-MM-dd')
      } else if (this.selectedPeriod === 'yearly') {
        const earliestYear = 2020
        const start = new Date(earliestYear, 0, 1)
        const end = new Date(year, 11, 31)
        this.chartStartDate = format(start, 'yyyy-MM-dd')
        this.chartEndDate = format(end, 'yyyy-MM-dd')
      }

      if (this.auth.user.role === 'admin') {
        this.fetchChartData()
      }
    },
    async fetchChartData() {
      this.loadingChart = true
      this.chartError = null
      try {
        const response = await axiosInstance.get('/api/laporan-pendapatan', {
          params: {
            tanggal_awal: this.chartStartDate,
            tanggal_akhir: this.chartEndDate,
          },
        })

        if (response.data.status === 'success' && response.data.laporan_per_tanggal) {
          const raw = response.data.laporan_per_tanggal
          const grouped = {}
          const labels = []
          const pembelian = []
          const penjualan = []

          raw.forEach((item) => {
            const date = parseISO(item.tanggal)
            let key = ''
            let label = ''

            if (this.selectedPeriod === 'daily') {
              key = format(date, 'yyyy-MM-dd')
              label = format(date, 'EEE, dd MMM', { locale: idLocale })
            } else if (this.selectedPeriod === 'weekly') {
              const startOfWeekKey = format(startOfWeek(date, { weekStartsOn: 1 }), 'yyyy-MM-dd')
              key = startOfWeekKey
              const weekNumber = this.getWeekOfMonth(date)
              label = `Minggu ${weekNumber}`
            } else if (this.selectedPeriod === 'monthly') {
              key = format(date, 'yyyy-MM')
              label = format(date, 'MMM', { locale: idLocale })
            } else if (this.selectedPeriod === 'yearly') {
              key = format(date, 'yyyy')
              label = key
            }

            if (!grouped[key]) {
              grouped[key] = {
                label,
                total_pembelian: 0,
                total_penjualan: 0,
              }
            }

            grouped[key].total_pembelian += item.total_pembelian
            grouped[key].total_penjualan += item.total_penjualan
          })

          const sortedKeys = Object.keys(grouped).sort()
          sortedKeys.forEach((key) => {
            labels.push(grouped[key].label)
            pembelian.push(grouped[key].total_pembelian)
            penjualan.push(grouped[key].total_penjualan)
          })

          this.chartData = {
            labels,
            datasets: [
              {
                label: 'Pembelian',
                backgroundColor: 'rgba(196, 14, 14, 0.5)',
                borderColor: '#c40e0e',
                tension: 0.3,
                fill: false,
                data: pembelian,
              },
              {
                label: 'Penjualan',
                backgroundColor: 'rgba(72, 187, 120, 0.5)',
                borderColor: '#48bb78',
                tension: 0.3,
                fill: false,
                data: penjualan,
              },
            ],
          }
        } else {
          this.chartError = 'Data grafik tidak ditemukan.'
        }
      } catch (err) {
        this.chartError = 'Gagal memuat grafik.'
        console.error('Chart error:', err)
      } finally {
        this.loadingChart = false
      }
    },
    async fetchDashboardStats() {
      this.loadingStats = true
      this.errorStats = null
      try {
        const now = new Date()
        const year = now.getFullYear()
        const month = (now.getMonth() + 1).toString().padStart(2, '0')
        const day = now.getDate().toString().padStart(2, '0')
        const todayFormatted = `${year}-${month}-${day}`

        const resBarang = await axiosInstance.get('/api/barang')
        this.totalBarang = resBarang.data.data.length

        const resBarangMasuk = await axiosInstance.get('/api/barangmasuk')
        const barangMasukToday = resBarangMasuk.data.data.filter((t) => {
          if (t.tanggal_masuk) {
            const apiDatePart = String(t.tanggal_masuk).split(' ')[0].split('T')[0]
            return apiDatePart === todayFormatted
          }
          return false
        })

        this.totalBarangMasuk = barangMasukToday.length

        const resBarangKeluar = await axiosInstance.get('/api/barangkeluar')
        const barangKeluarToday = resBarangKeluar.data.data.filter((t) => {
          if (t.tanggal_keluar) {
            const apiDatePart = String(t.tanggal_keluar).split(' ')[0].split('T')[0]
            return apiDatePart === todayFormatted
          }
          return false
        })

        this.totalBarangKeluar = barangKeluarToday.length

        this.barangMasukPeriod = 'Hari Ini'
        this.barangKeluarPeriod = 'Hari Ini'
      } catch (err) {
        this.errorStats =
          'Gagal memuat statistik dashboard. Pastikan API berjalan dan data tersedia dengan format tanggal yang benar.'
        console.error('Error fetching dashboard stats:', err.response?.data || err.message)
      } finally {
        this.loadingStats = false
      }
    },

    async fetchLowStockItems() {
      this.loadingMinStock = true
      this.errorMinStock = null
      try {
        const res = await axiosInstance.get('/api/barang')
        const allBarang = res.data.data

        this.lowStockItems = allBarang.filter(
          (item) => item.stok <= item.stok_minimum && item.stok_minimum > 0,
        )
      } catch (err) {
        this.errorMinStock = 'Gagal memuat daftar barang stok minimum.'
        console.error('Error fetching low stock items:', err.response?.data || err.message)
      } finally {
        this.loadingMinStock = false
      }
    },

    async loadJenis() {
      try {
        const res = await axiosInstance.get('/api/jenis')
        this.jenisList = res.data.data
      } catch (err) {
        console.error('Gagal memuat data jenis:', err.response?.data || err.message)
        this.jenisList = []
      }
    },
    async loadSatuan() {
      try {
        const res = await axiosInstance.get('/api/satuan')
        this.satuanList = res.data.data
      } catch (err) {
        console.error('Gagal memuat data satuan:', err.response?.data || err.message)
        this.satuanList = []
      }
    },

    formatCurrency(value) {
      if (typeof value !== 'number') return 'Rp 0'
      return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }).format(value)
    },
    getJenisName(id) {
      if (id === null || id === undefined || id === '') return 'Tidak Diketahui'
      const parsedId = parseInt(id, 10)
      const jenis = this.jenisList.find((j) => j.id === parsedId)
      return jenis ? jenis.nama_jenis : 'Tidak Diketahui'
    },
    getSatuanName(id) {
      if (id === null || id === undefined || id === '') return 'Tidak Diketahui'
      const parsedId = parseInt(id, 10)
      const satuan = this.satuanList.find((s) => s.id === parsedId)
      return satuan ? satuan.nama_satuan : 'Tidak Diketahui'
    },

    openDetailModal(item) {
      this.detailItem = item
      this.showDetailModal = true
    },
    closeDetailModal() {
      this.showDetailModal = false
      this.detailItem = null
    },
  },
}
</script>

<style scoped>
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.3s ease;
}
.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

.modal-fade-enter-active .bg-white,
.modal-fade-leave-active .bg-white {
  transition:
    transform 0.3s ease,
    opacity 0.3s ease;
}
.modal-fade-enter-from .bg-white,
.modal-fade-leave-to .bg-white {
  transform: scale(0.95);
  opacity: 0;
}
</style>
