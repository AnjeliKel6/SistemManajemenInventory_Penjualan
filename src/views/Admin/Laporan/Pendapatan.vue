<template>
  <div class="p-6 sm:p-10 bg-gray-50 min-h-screen">
    <h1 class="text-4xl sm:text-5xl font-bold text-gray-900 mb-8 sm:mb-10 text-center sm:text-left">
      Laporan Pendapatan
    </h1>

    <div class="bg-white rounded-3xl shadow-lg p-6 sm:p-8">
      <div class="flex flex-col sm:flex-row justify-between items-center mb-6 sm:mb-8 gap-4">
        <div class="text-base sm:text-lg flex items-center">
          <label for="entries-select" class="mr-3 text-gray-700 font-medium">Tampilkan</label>
          <select
            id="entries-select"
            v-model.number="entries"
            @change="filterStock"
            class="border border-gray-300 rounded-lg px-3 py-2 w-20 text-base sm:text-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition duration-200"
          >
            <option>5</option>
            <option>10</option>
            <option>25</option>
            <option>50</option>
            <option>100</option>
          </select>
          <span class="ml-3 text-gray-700 font-medium">Baris</span>
        </div>
        <div class="flex flex-wrap gap-2 justify-end">
          <button
            @click="exportToExcel"
            class="bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 sm:px-8 rounded-xl shadow-md text-base sm:text-lg transition duration-200 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:ring-offset-2"
            aria-label="Unduh Excel"
          >
            <span class="flex items-center justify-center">
              <DocumentPlusIcon class="w-6 h-6 mr-2" />
              Unduh Excel
            </span>
          </button>

          <button
            @click="printStruk()"
            class="bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-6 sm:px-8 rounded-xl shadow-md text-base sm:text-lg transition duration-200 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
            aria-label="Cetak Laporan"
          >
            <span class="flex items-center justify-center">
              <DocumentArrowDownIcon class="w-6 h-6 mr-2" />
              Cetak Laporan PDF
            </span>
          </button>
        </div>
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
          Memuat data laporan pendapatan...
        </div>
      </div>

      <div v-else>
        <div class="bg-gray-100 rounded-xl p-6 mb-8 shadow-md">
          <h2 class="text-2xl font-bold text-gray-800 mb-4">Rekap Total Pendapatan</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-lg">
            <div class="flex justify-between items-center bg-white p-4 rounded-lg shadow-sm">
              <span class="font-semibold text-gray-700">Total Penjualan:</span>
              <span class="text-green-600 font-bold">{{
                formatCurrency(reportData.rekap_total.total_penjualan_bersih_global)
              }}</span>
            </div>
            <div class="flex justify-between items-center bg-white p-4 rounded-lg shadow-sm">
              <span class="font-semibold text-gray-700">Total Pembelian:</span>
              <span class="text-red-600 font-bold">{{
                formatCurrency(reportData.rekap_total.total_biaya_pembelian_global)
              }}</span>
            </div>
            <div class="flex justify-between items-center bg-white p-4 rounded-lg shadow-sm">
              <span class="font-semibold text-gray-700">Laba/Rugi Bersih:</span>
              <span
                class="font-bold"
                :class="
                  reportData.rekap_total.total_laba_rugi_bersih_global >= 0
                    ? 'text-blue-700'
                    : 'text-red-700'
                "
              >
                <span v-if="reportData.rekap_total.total_laba_rugi_bersih_global < 0">
                  Rp -
                  {{ formatNumber(Math.abs(reportData.rekap_total.total_laba_rugi_bersih_global)) }}
                </span>
                <span v-else>
                  {{ formatCurrency(reportData.rekap_total.total_laba_rugi_bersih_global) }}
                </span>
              </span>
            </div>
          </div>
        </div>

        <div class="flex flex-col sm:flex-row flex-wrap items-center justify-between gap-4 mb-8">
          <div class="flex flex-wrap items-center gap-3">
            <label class="font-medium text-gray-700">Dari:</label>
            <input
              v-model="startDate"
              type="date"
              class="border border-gray-300 rounded-xl px-4 py-3 focus:ring-indigo-500 focus:border-indigo-500 transition duration-200"
            />
            <label class="font-medium text-gray-700">Sampai:</label>
            <input
              v-model="endDate"
              type="date"
              class="border border-gray-300 rounded-xl px-4 py-3 focus:ring-indigo-500 focus:border-indigo-500 transition duration-200"
            />
            <button
              @click="generateReport"
              class="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-8 py-3 rounded-xl shadow-md transition duration-200"
            >
              Tampilkan
            </button>
          </div>
        </div>

        <h2 class="text-2xl font-bold text-gray-800 mb-4 mt-8">Detail Laporan</h2>
        <div class="overflow-x-auto shadow-xl rounded-2xl border border-gray-200">
          <table class="min-w-full table-auto text-base sm:text-xl border border-gray-300">
            <thead class="bg-blue-100 border-b border-gray-200">
              <tr>
                <th
                  class="py-4 px-6 text-center text-gray-700 font-bold uppercase tracking-wider border-r border-gray-300"
                >
                  No
                  <span class="cursor-pointer ml-1" @click="sortUsers('id')">
                    {{ sortKey === 'id' ? (sortAsc ? '▲' : '▼') : '⇅' }}
                  </span>
                </th>
                <th
                  class="py-4 px-6 text-center text-gray-700 font-bold uppercase tracking-wider border-r border-gray-300"
                >
                  Tanggal
                  <span class="cursor-pointer ml-1" @click="sortUsers('tanggal')">
                    {{ sortKey === 'tanggal' ? (sortAsc ? '▲' : '▼') : '⇅' }}
                  </span>
                </th>
                <th
                  class="py-4 px-6 text-center text-gray-700 font-bold uppercase tracking-wider border-r border-gray-300"
                >
                  Pembelian
                  <span class="cursor-pointer ml-1" @click="sortUsers('total_pembelian')">
                    {{ sortKey === 'total_pembelian' ? (sortAsc ? '▲' : '▼') : '⇅' }}
                  </span>
                </th>
                <th
                  class="py-4 px-6 text-center text-gray-700 font-bold uppercase tracking-wider border border-gray-300"
                >
                  Penjualan
                  <span class="cursor-pointer ml-1" @click="sortUsers('total_penjualan')">
                    {{ sortKey === 'total_penjualan' ? (sortAsc ? '▲' : '▼') : '⇅' }}
                  </span>
                </th>
                <th
                  class="py-4 px-6 text-center text-gray-700 font-bold uppercase tracking-wider border border-gray-300"
                >
                  Pendapatan
                  <span class="cursor-pointer ml-1" @click="sortUsers('pendapatan')">
                    {{ sortKey === 'pendapatan' ? (sortAsc ? '▲' : '▼') : '⇅' }}
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(item, index) in reportData.laporan_per_tanggal"
                :key="index"
                class="bg-white border-b border-gray-100 hover:bg-indigo-50 transition-colors duration-200"
              >
                <td class="py-3 px-6 text-center text-gray-800 border border-gray-200">
                  {{ index + 1 }}
                </td>
                <td class="py-3 px-6 text-center text-gray-800 border border-gray-200">
                  {{ formatDate(item.tanggal) }}
                </td>
                <td class="py-3 px-6 text-left text-gray-800 border border-gray-200">
                  {{ formatCurrency(item.total_pembelian) }}
                </td>
                <td class="py-3 px-6 text-left text-gray-800 border border-gray-200">
                  {{ formatCurrency(item.total_penjualan) }}
                </td>
                <td
                  class="py-3 px-6 text-left font-bold border border-gray-200"
                  :class="
                    item.total_penjualan - item.total_pembelian >= 0
                      ? 'text-green-600'
                      : 'text-red-600'
                  "
                >
                  <span v-if="item.total_penjualan - item.total_pembelian < 0">
                    Rp - {{ formatNumber(Math.abs(item.total_penjualan - item.total_pembelian)) }}
                  </span>
                  <span v-else>
                    {{ formatCurrency(item.total_penjualan - item.total_pembelian) }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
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
</template>

<script>
import axios from 'axios'
import * as XLSX from 'xlsx'
import { format } from 'date-fns'
import idLocale from 'date-fns/locale/id'
import { DocumentArrowDownIcon, DocumentPlusIcon } from '@heroicons/vue/24/outline'
import axiosInstance from '@/lib/axios'

export default {
  components: {
    DocumentArrowDownIcon,
    DocumentPlusIcon,
  },
  data() {
    const today = new Date()
    const yyyy = today.getFullYear()
    const mm = String(today.getMonth() + 1).padStart(2, '0')

    const defaultStart = `${yyyy}-${mm}-01`
    const defaultEnd = `${yyyy}-${mm}-${new Date(yyyy, today.getMonth() + 1, 0).getDate()}`

    return {
      sortKey: 'id',
      sortAsc: true,
      startDate: defaultStart,
      endDate: defaultEnd,
      reportData: {
        laporan_per_tanggal: [],
        rekap_total: {},
      },
      loading: false,
      errorMessage: null,
      entries: 10,
      currentPage: 1,
      paginatedLaporan: [],
      companyName: 'Toko UD.NANA',
      companyAddress: 'Jl. Gunung Nago, Kel. Lambung Bukit, Pauh',
      companyPhone: '0813-7419-8768',
    }
  },
  computed: {
    totalPages() {
      return Math.ceil(this.reportData.laporan_per_tanggal.length / this.entries)
    },
  },
  mounted() {
    this.generateReport()
  },
  methods: {
    sortUsers(key) {
      if (this.sortKey === key) {
        this.sortAsc = !this.sortAsc
      } else {
        this.sortKey = key
        this.sortAsc = true
      }

      const sorted = [...this.reportData.laporan_per_tanggal].sort((a, b) => {
        let valA = a[key]
        let valB = b[key]

        if (typeof valA === 'string') valA = valA.toLowerCase()
        if (typeof valB === 'string') valB = valB.toLowerCase()

        if (valA < valB) return this.sortAsc ? -1 : 1
        if (valA > valB) return this.sortAsc ? 1 : -1
        return 0
      })

      this.reportData.laporan_per_tanggal = sorted
    },

    paginatePendapatan() {
      const start = (this.currentPage - 1) * this.entries
      const end = start + this.entries
      this.paginatedLaporan = this.reportData.laporan_per_tanggal.slice(start, end)
    },

    goToPage(page) {
      if (page >= 1 && page <= this.totalPages) {
        this.currentPage = page
      }
    },

    nextPage() {
      if (this.currentPage < this.totalPages) {
        this.currentPage++
        this.paginatePendapatan()
      }
    },
    prevPage() {
      if (this.currentPage > 1) {
        this.currentPage--
        this.paginatePendapatan()
      }
    },
    async generateReport() {
      if (!this.startDate || !this.endDate) {
        this.errorMessage = 'Tanggal awal dan akhir wajib diisi.'
        return
      }
      if (new Date(this.startDate) > new Date(this.endDate)) {
        this.errorMessage = 'Tanggal awal tidak boleh melebihi tanggal akhir.'
        return
      }

      this.loading = true
      this.errorMessage = null
      this.reportData = { laporan_per_tanggal: [], rekap_total: {} }

      try {
        const response = await axiosInstance.get('/api/laporan-pendapatan', {
          params: {
            tanggal_awal: this.startDate,
            tanggal_akhir: this.endDate,
          },
        })

        if (response.data && response.data.status === 'success') {
          this.reportData = response.data
        } else {
          this.errorMessage = response.data.message || 'Format data laporan tidak sesuai.'
        }
      } catch (err) {
        console.error('Error loading report data:', err.response ? err.response.data : err.message)
        this.errorMessage = 'Gagal memuat data laporan pendapatan. Silakan coba lagi.'
      } finally {
        this.loading = false
      }
    },
    formatDate(dateString) {
      if (!dateString) return '-'
      const dateObj = new Date(dateString.split(' ')[0])
      const year = dateObj.getFullYear()
      const month = String(dateObj.getMonth() + 1).padStart(2, '0')
      const day = String(dateObj.getDate()).padStart(2, '0')
      return `${year}/${month}/${day}`
    },
    formatCurrency(value) {
      if (value === null || value === undefined) return 'Rp 0'
      const numberValue = parseFloat(value)
      if (isNaN(numberValue)) return 'Rp 0'
      return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(numberValue)
    },
    formatNumber(value) {
      if (value === null || value === undefined) return '0'
      const numberValue = parseFloat(value)
      if (isNaN(numberValue)) return '0'
      return new Intl.NumberFormat('id-ID', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(numberValue)
    },
    printStruk() {
      const laporanHtml = this.generatelaporanHtml()
      const printWindow = window.open('', '_blank')

      if (printWindow) {
        printWindow.document.open()
        printWindow.document.write(laporanHtml)
        printWindow.document.close()
        printWindow.focus()
        printWindow.onload = () => {
          printWindow.print()
        }
      } else {
        alert('Gagal membuka jendela cetak. Pastikan pop-up tidak diblokir.')
      }
    },
    exportToExcel() {
      const headers = [['No', 'Tanggal', 'Pembelian', 'Penjualan', 'Pendapatan']]

      const rows = this.reportData.laporan_per_tanggal.map((item, index) => [
        index + 1,
        this.formatDate(item.tanggal),
        item.total_pembelian,
        item.total_penjualan,
        item.total_penjualan - item.total_pembelian,
      ])

      const worksheet = XLSX.utils.aoa_to_sheet([...headers, ...rows])

      XLSX.utils.sheet_add_aoa(worksheet, [['']], { origin: -1 })

      XLSX.utils.sheet_add_aoa(
        worksheet,
        [
          ['Total Pembelian', this.reportData.rekap_total.total_biaya_pembelian_global],
          ['Total Penjualan', this.reportData.rekap_total.total_penjualan_bersih_global],
          ['Laba/Rugi Bersih', this.reportData.rekap_total.total_laba_rugi_bersih_global],
        ],
        { origin: -1 },
      )

      const workbook = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Laporan Pendapatan')

      XLSX.writeFile(workbook, `Laporan-Pendapatan-${this.startDate}-sd-${this.endDate}.xlsx`)
    },
    generatelaporanHtml() {
      const currentDate = new Date().toLocaleDateString('id-ID')
      const formattedStart = this.formatDate(this.startDate)
      const formattedEnd = this.formatDate(this.endDate)

      let detailsHtml = ''
      this.reportData.laporan_per_tanggal.forEach((item, index) => {
        const pendapatan = item.total_penjualan - item.total_pembelian
        const pendapatanFormatted =
          pendapatan < 0
            ? `Rp - ${this.formatNumber(Math.abs(pendapatan))}`
            : this.formatCurrency(pendapatan)

        detailsHtml += `
          <tr>
            <td class="td-center">${index + 1}</td>
            <td class="td-center">${this.formatDate(item.tanggal)}</td>
            <td class="td-left">${this.formatCurrency(item.total_pembelian)}</td>
            <td class="td-left">${this.formatCurrency(item.total_penjualan)}</td>
            <td class="td-left">${pendapatanFormatted}</td>
          </tr>
        `
      })

      return `
       <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8" />
        <title>Laporan Pendapatan</title>
        <style>
          @page {
            size: A4 landscape;
            margin: 20mm;
            
            @bottom-right {
              content: "Tanggal Cetak: " "${currentDate}";        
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
          .report-period {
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
          .td-center {
            text-align: center;
          }
          .td-left {
            text-align: left;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1 class="company-name">${this.companyName}</h1>
          <p class="company-address">${this.companyAddress}</p>
          <p class="company-phone">${this.companyPhone}</p>
        </div>

        <hr class="divider" />
        <h2 class="report-title">Laporan Pendapatan</h2>
        <hr class="divider" />
        <p class="report-period">Periode : ${formattedStart} s/d ${formattedEnd}</p>

        <table>
          <thead>
            <tr>
              <th>No</th>
              <th>Tanggal</th>
              <th>Pembelian</th>
              <th>Penjualan</th>
              <th>Pendapatan</th>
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
