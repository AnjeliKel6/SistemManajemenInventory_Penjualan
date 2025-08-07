<template>
  <div class="p-6 sm:p-10 bg-gray-50 min-h-screen">
    <h1 class="text-4xl sm:text-5xl font-bold text-gray-900 mb-8 sm:mb-10 text-center sm:text-left">
      Laporan Stok Barang
    </h1>

    <div class="bg-white rounded-3xl shadow-lg p-6 sm:p-8">
      <div class="flex flex-col sm:flex-row justify-between items-center mb-6 sm:mb-8 gap-4">
        <div class="relative w-full sm:w-1/3">
          <input
            v-model="search"
            type="text"
            placeholder="Cari kode atau nama barang..."
            class="w-full border border-gray-300 rounded-xl px-4 py-3 pl-10 text-base sm:text-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition duration-200"
            @input="filterStock"
          />
          <MagnifyingGlassIcon
            class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
          />
        </div>
        <div class="flex items-center gap-4">
          <label for="stock-filter" class="text-gray-700 font-semibold text-base sm:text-lg">
            Filter Stok:
          </label>
          <select
            id="stock-filter"
            v-model="selectedFilter"
            @change="filterStock"
            class="border border-gray-300 rounded-xl px-4 py-3 text-base sm:text-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition duration-200"
          >
            <option value="">--Pilih--</option>
            <option value="all">Seluruh Stok</option>
            <option value="minimum">Stok Minimum</option>
          </select>

          <button
            @click="printStruk()"
            class="bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-6 sm:px-8 rounded-xl shadow-md text-base sm:text-lg transition duration-200 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
            aria-label="Cetak Laporan Stok PDF"
          >
            <span class="flex items-center justify-center">
              <DocumentArrowDownIcon class="w-6 h-6 mr-2" />
              Cetak Laporan PDF
            </span>
          </button>
        </div>
      </div>

      <div class="mb-6 sm:mb-8 text-base sm:text-lg flex items-center justify-end sm:justify-start">
        <label for="entries-select" class="mr-3 text-gray-700 font-medium">Tampilkan</label>
        <select
          id="entries-select"
          v-model.number="entries"
          @change="filterStock"
          class="border border-gray-300 rounded-lg px-3 py-2 w-20 text-base sm:text-lg focus:outline-none focus:ring-2 focus-ring-indigo-500 transition duration-200"
        >
          <option>5</option>
          <option>10</option>
          <option>25</option>
          <option>50</option>
          <option>100</option>
        </select>
        <span class="ml-3 text-gray-700 font-medium">Baris</span>
      </div>

      <div v-if="loading" class="text-center py-10">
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
          Memuat data stok barang...
        </div>
      </div>
      <div
        v-else-if="errorMessage"
        class="text-red-600 bg-red-50 border border-red-200 rounded-xl p-4 text-center py-6 text-xl"
      >
        <p class="font-bold mb-2">Terjadi Kesalahan:</p>
        {{ errorMessage }}
        <button
          @click="loadStockData"
          class="mt-4 px-6 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition duration-200"
        >
          Coba Lagi
        </button>
      </div>

      <div
        v-else-if="selectedFilter === '' || filteredStockData.length === 0"
        class="text-gray-600 text-center py-10 text-xl bg-blue-50 border border-blue-200 rounded-xl"
      >
        <p class="font-bold text-blue-700 mb-2">
          {{
            selectedFilter === ''
              ? 'Silakan pilih filter stok terlebih dahulu.'
              : 'Tidak ada data stok yang ditemukan.'
          }}
        </p>
        <p v-if="selectedFilter === ''">
          Pilih "Seluruh Stok" atau "Stok Minimum" untuk menampilkan data.
        </p>
        <p v-else>Coba sesuaikan pencarian atau filter Anda.</p>
      </div>

      <div v-else class="overflow-x-auto shadow-xl rounded-2xl border border-gray-200">
        <table class="min-w-full table-auto text-base sm:text-xl border border-gray-300">
          <thead class="bg-blue-100 border-b border-gray-200">
            <tr>
              <th
                class="py-4 px-6 text-center text-gray-700 font-bold uppercase tracking-wider border-r border-gray-300 w-12 sm:w-16"
              >
                No
              </th>
              <th
                class="py-4 px-6 text-center text-gray-700 font-bold uppercase tracking-wider border-r border-gray-300"
              >
                Kode Barang
                <span class="cursor-pointer ml-1" @click="sortUsers('kode_barang')">
                  {{ sortKey === 'kode_barang' ? (sortAsc ? '▲' : '▼') : '⇅' }}
                </span>
              </th>
              <th
                class="py-4 px-6 text-center text-gray-700 font-bold uppercase tracking-wider border border-gray-300"
              >
                Nama Barang
                <span class="cursor-pointer ml-1" @click="sortUsers('nama_barang')">
                  {{ sortKey === 'nama_barang' ? (sortAsc ? '▲' : '▼') : '⇅' }}
                </span>
              </th>
              <th
                class="py-4 px-6 text-center text-gray-700 font-bold uppercase tracking-wider border border-gray-300"
              >
                Jenis Barang
                <span class="cursor-pointer ml-1" @click="sortUsers('jenis_id')">
                  {{ sortKey === 'jenis_id' ? (sortAsc ? '▲' : '▼') : '⇅' }}
                </span>
              </th>
              <th
                class="py-4 px-6 text-center text-gray-700 font-bold uppercase tracking-wider border border-gray-300"
              >
                Stok
                <span class="cursor-pointer ml-1" @click="sortUsers('stok')">
                  {{ sortKey === 'stok' ? (sortAsc ? '▲' : '▼') : '⇅' }}
                </span>
              </th>
              <th
                class="py-4 px-6 text-center text-gray-700 font-bold uppercase tracking-wider border border-gray-300"
              >
                Satuan
                <span class="cursor-pointer ml-1" @click="sortUsers('satuan_id')">
                  {{ sortKey === 'satuan_id' ? (sortAsc ? '▲' : '▼') : '⇅' }}
                </span>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(item, index) in pagedStockData"
              :key="item.id"
              class="bg-white border-b border-gray-100 hover:bg-indigo-50 transition-colors duration-200"
            >
              <td class="py-3 px-6 text-center text-gray-800 border border-gray-200">
                {{ (currentPage - 1) * entries + index + 1 }}
              </td>
              <td class="py-3 px-6 text-center text-gray-800 font-medium border border-gray-200">
                {{ item.kode_barang }}
              </td>
              <td class="py-3 px-6 text-left text-gray-800 border-r border-gray-200">
                {{ item.nama_barang }}
              </td>
              <td class="py-3 px-6 text-center text-gray-800 border-r border-gray-200">
                {{ getJenisName(item.jenis_id) }}
              </td>
              <td
                class="py-3 px-6 text-center text-gray-800 border border-gray-200"
                :class="{ 'font-bold text-red-600': item.stok <= minimumStockThreshold }"
              >
                {{ item.stok }}
              </td>
              <td class="py-3 px-6 text-center text-gray-800 border border-gray-200">
                {{ getSatuanName(item.satuan_id) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div
      v-if="totalPages > 1 && selectedFilter !== ''"
      class="flex justify-between items-center mt-8"
    >
      <button
        @click="prevPage"
        :disabled="currentPage === 1"
        class="px-5 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition duration-200 text-base sm:text-lg"
      >
        Sebelumnya
      </button>
      <span class="text-base sm:text-lg text-gray-700">
        Halaman {{ currentPage }} dari {{ totalPages }}
      </span>
      <button
        @click="nextPage"
        :disabled="currentPage === totalPages"
        class="px-5 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition duration-200 text-base sm:text-lg"
      >
        Berikutnya
      </button>
    </div>

    <div id="pdf-content-stock" class="hidden">
      <h1 class="text-2xl font-bold text-center mb-4">
        Laporan Stok Barang {{ selectedFilter === 'minimum' ? 'Minimum' : 'Keseluruhan' }}
      </h1>
      <p class="text-center mb-6 text-sm text-gray-600">{{ companyName }} - {{ companyAddress }}</p>

      <table class="w-full border-collapse text-sm">
        <thead>
          <tr>
            <th class="border border-gray-400 p-2 text-left">No</th>
            <th class="border border-gray-400 p-2 text-left">Kode Barang</th>
            <th class="border border-gray-400 p-2 text-left">Nama Barang</th>
            <th class="border border-gray-400 p-2 text-left">Jenis Barang</th>
            <th class="border border-gray-400 p-2 text-left">Stok</th>
            <th class="border border-gray-400 p-2 text-left">Satuan</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in filteredStockData" :key="item.id">
            <td class="border border-gray-300 p-2">{{ index + 1 }}</td>
            <td class="border border-gray-300 p-2">{{ item.kode_barang }}</td>
            <td class="border border-gray-300 p-2">{{ item.nama_barang }}</td>
            <td class="border border-gray-300 p-2">{{ getJenisName(item.jenis_id) }}</td>
            <td class="border border-gray-300 p-2">{{ item.stok }}</td>
            <td class="border border-gray-300 p-2">{{ getSatuanName(item.satuan_id) }}</td>
          </tr>
        </tbody>
      </table>
      <p class="text-right text-xs mt-4">Tanggal Cetak: {{ formatCurrentDate() }}</p>
    </div>
  </div>
</template>

<script>
import axios from 'axios'
import html2pdf from 'html2pdf.js'
import Swal from 'sweetalert2'
import { MagnifyingGlassIcon, DocumentArrowDownIcon } from '@heroicons/vue/24/outline'
import axiosInstance from '@/lib/axios'

export default {
  components: {
    MagnifyingGlassIcon,
    DocumentArrowDownIcon,
  },
  data() {
    return {
      stockData: [],
      jenisList: [],
      satuanList: [],
      filteredStockData: [],
      pagedStockData: [],
      loading: true,
      errorMessage: null,
      search: '',
      selectedFilter: '',
      minimumStockThreshold: 10,
      entries: 10,
      currentPage: 1,
      sortKey: 'id',
      sortAsc: true,

      companyName: 'Toko UD.NANA',
      companyAddress: 'Jl. Gunung Nago, Kel. Lambung Bukit, Pauh',
      companyPhone: '0813-7419-8768',
    }
  },
  computed: {
    totalPages() {
      return Math.ceil(this.filteredStockData.length / this.entries)
    },
  },
  async mounted() {
    await Promise.all([this.loadJenisData(), this.loadSatuanData(), this.loadStockData()])
    this.filterStock()
  },
  watch: {
    entries() {
      this.currentPage = 1
      this.filterStock()
    },
    search() {
      this.currentPage = 1
      this.filterStock()
    },
    selectedFilter() {
      this.currentPage = 1
      this.filterStock()
    },
  },
  methods: {
    formatDate(dateString) {
      if (!dateString) return '-'
      const options = { year: 'numeric', month: 'numeric', day: 'numeric' }
      try {
        return new Date(dateString).toLocaleDateString('id-ID', options)
      } catch (e) {
        console.error('Error formatting date:', dateString, e)
        return dateString
      }
    },

    formatCurrentDate() {
      const options = {
        year: 'numeric',
        month: 'numeric',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }
      return new Date().toLocaleDateString('id-ID', options)
    },

    async loadStockData() {
      this.loading = true
      this.errorMessage = null
      try {
        const response = await axiosInstance.get('/api/barang')
        this.stockData = response.data.data
      } catch (err) {
        console.error('Error loading stock data:', err.response ? err.response.data : err.message)
        this.errorMessage = 'Gagal memuat data stok barang. Silakan coba lagi.'
      } finally {
        this.loading = false
      }
    },

    async loadJenisData() {
      try {
        const response = await axiosInstance.get('/api/jenis')
        this.jenisList = response.data.data
      } catch (err) {
        console.error('Error loading jenis data:', err.response ? err.response.data : err.message)
      }
    },

    async loadSatuanData() {
      try {
        const response = await axiosInstance.get('/api/satuan')
        this.satuanList = response.data.data
      } catch (err) {
        console.error('Error loading satuan data:', err.response ? err.response.data : err.message)
      }
    },

    filterStock() {
      if (this.selectedFilter === '') {
        this.filteredStockData = []
        this.pagedStockData = []
      }

      const searchLower = this.search.toLowerCase()
      let tempFilteredData = this.stockData.filter((item) => {
        const kodeBarang = item.kode_barang ? item.kode_barang.toLowerCase() : ''
        const namaBarang = item.nama_barang ? item.nama_barang.toLowerCase() : ''
        const jenisName = this.getJenisName(item.jenis_id).toLowerCase()
        const satuanName = this.getSatuanName(item.satuan_id).toLowerCase()

        return (
          kodeBarang.includes(searchLower) ||
          namaBarang.includes(searchLower) ||
          jenisName.includes(searchLower) ||
          satuanName.includes(searchLower)
        )
      })

      if (this.selectedFilter === 'minimum') {
        tempFilteredData = tempFilteredData.filter(
          (item) => item.stok <= this.minimumStockThreshold,
        )
      }

      this.filteredStockData = tempFilteredData
      this.paginateStockData()
    },

    paginateStockData() {
      const start = (this.currentPage - 1) * this.entries
      const end = start + this.entries
      this.pagedStockData = this.filteredStockData.slice(start, end)
    },

    goToPage(page) {
      if (page >= 1 && page <= this.totalPages) {
        this.currentPage = page
      }
    },
    sortUsers(key) {
      if (this.sortKey === key) {
        this.sortAsc = !this.sortAsc
      } else {
        this.sortKey = key
        this.sortAsc = true
      }

      const sorted = [...this.filteredStockData].sort((a, b) => {
        let valA = a[key]
        let valB = b[key]

        if (typeof valA === 'string') valA = valA.toLowerCase()
        if (typeof valB === 'string') valB = valB.toLowerCase()

        if (valA < valB) return this.sortAsc ? -1 : 1
        if (valA > valB) return this.sortAsc ? 1 : -1
        return 0
      })

      this.filteredStockData = sorted
      this.paginateStockData()
    },
    nextPage() {
      if (this.currentPage < this.totalPages) {
        this.currentPage++
        this.paginateStockData()
      }
    },

    prevPage() {
      if (this.currentPage > 1) {
        this.currentPage--
        this.paginateStockData()
      }
    },

    printStruk() {
      if (this.selectedFilter === '') {
        Swal.fire({
          icon: 'warning',
          title: 'Filter Belum Dipilih',
          text: 'Mohon pilih filter stok terlebih dahulu sebelum mencetak laporan.',
          confirmButtonText: 'Oke',
        })
        return
      }

      const stokHtml = this.generateStokHtml()
      const printWindow = window.open('', '_blank')

      if (printWindow) {
        printWindow.document.open()
        printWindow.document.write(stokHtml)
        printWindow.document.close()
        printWindow.focus()
        printWindow.onload = () => {
          printWindow.print()
        }
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Gagal Membuka Jendela Cetak',
          text: 'Pastikan pop-up tidak diblokir oleh browser Anda.',
          confirmButtonText: 'Mengerti',
        })
      }
    },

    generateStokHtml() {
      const currentDate = this.formatCurrentDate()

      let detailsHtml = ''
      this.filteredStockData.forEach((item, index) => {
        detailsHtml += `
      <tr>
        <td class="td-center">${index + 1}</td>
        <td class="td-center">${item.kode_barang}</td>
        <td class="td-left">${item.nama_barang}</td>
        <td class="td-center">${this.getJenisName(item.jenis_id)}</td>
        <td class="td-center">${item.stok}</td>
        <td class="td-center">${this.getSatuanName(item.satuan_id)}</td>
      </tr>
    `
      })

      return `
    <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8" />
        <title>Laporan Stok Barang</title>
        <style>
          @page {
            size: A4 landscape;
            margin: 20mm;

            @bottom-right {
              content: "Tanggal Cetak: ${currentDate}";
              font-size: 11px;
              color: #000;
              text-align: right;
            }
            @bottom-left {
              content: "Halaman " counter(page) " dari " counter(pages);
              font-size: 11px;
              color: #000;
              text-align: left;
            }
          }

          body {
            font-family: Arial, sans-serif;
            font-size: 16px;
            color: #000;
            margin: 0; 
          }

          .header {
            text-align: center;
            margin-bottom: 10px;
          }

          .company-name {
            color: red;
            font-weight: bold;
            font-size: 24px;
            margin: 0;
          }

          .company-address,
          .company-phone {
            margin: 0;
            font-size: 16px;
          }

          .divider {
            border: 1px solid black;
            margin: 10px 0;
          }

          .report-title {
            text-align: center;
            font-size: 18px;
            font-weight: bold;
            margin: 10px 0 5px;
          }

          .report-category {
            text-align: center;
            font-size: 14px;
            font-weight: bold;
            margin-bottom: 10px;
          }

          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
          }


          th, td {
            border: 1px solid #333;
            padding: 8px;
            font-size: 12px;
          }

          th {
            background-color: #f0f0f0;
            font-weight: bold;
            text-align: center;
          }

          .td-left {
            text-align: left;
          }

          .td-center {
            text-align: center;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1 class="company-name">Toko UD.NANA</h1>
          <p class="company-address">Jl. Gunung Nago, Kel. Lambung Bukit, Pauh</p>
          <p class="company-phone">+6281234567890</p>
        </div>

        <hr class="divider" />
        <h2 class="report-title">Laporan Stok Barang</h2>
        <hr class="divider" />
        <p class="report-category">Kategori : ${this.selectedFilter === 'minimum' ? 'Minimum' : 'Semua'}</p>

        <table>
          <thead>
            <tr>
              <th>No</th>
              <th>Kode Barang</th>
              <th>Nama Barang</th>
              <th>Jenis Barang</th>
              <th>Stok</th>
              <th>Satuan</th>
            </tr>
          </thead>
          <tbody>
            ${detailsHtml}
          </tbody>
        </table>

        </body>
      </html>
    `
    },

    printContent() {
      this.printStruk(this.selectedItemDetails)
    },
    getJenisName(id) {
      if (id === null || id === undefined) return 'Tidak Diketahui'
      const jenis = this.jenisList.find((j) => j.id === id)
      return jenis ? jenis.nama_jenis : 'Tidak Diketahui'
    },
    getSatuanName(id) {
      if (id === null || id === undefined) return 'Tidak Diketahui'
      const satuan = this.satuanList.find((s) => s.id === id)
      return satuan ? satuan.nama_satuan : 'Tidak Diketahui'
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
</style>
