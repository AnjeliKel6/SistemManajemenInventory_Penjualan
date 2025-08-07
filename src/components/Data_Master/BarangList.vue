<template>
  <div class="p-6 sm:p-10 bg-gray-50 min-h-screen">
    <h1 class="text-4xl sm:text-5xl font-bold text-gray-900 mb-8 sm:mb-10 text-center sm:text-left">
      Data Barang
    </h1>

    <div class="bg-white rounded-3xl shadow-lg p-6 sm:p-8">
      <div class="flex flex-col sm:flex-row justify-between items-center mb-6 sm:mb-8 gap-4">
        <!-- Search Input -->
        <div class="w-full sm:w-1/3">
          <!-- Input Pencarian -->
          <div class="relative mb-8">
            <input
              v-model="search"
              type="text"
              placeholder="Cari Barang..."
              class="w-full border border-gray-300 rounded-xl px-4 py-3 pl-10 text-base sm:text-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition duration-200"
              @input="filterBarang"
            />
            <MagnifyingGlassIcon
              class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
            />
          </div>

          <!-- Dropdown Filter Jenis -->
          <div class="w-full sm:w-1/2">
            <select
              v-model="selectedJenis"
              @change="filterBarang"
              class="w-full border border-gray-300 rounded-lg px-4 py-3 text-lg focus:outline-none focus:ring-1 focus:ring-indigo-400 transition duration-200"
            >
              <option value="">Semua Jenis</option>
              <option v-for="jenis in jenisList" :key="jenis.id" :value="jenis.id">
                {{ jenis.nama_jenis }}
              </option>
            </select>
          </div>
        </div>

        <button
          v-if="auth.user?.role === 'admin'"
          @click="openAddModal"
          class="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-6 sm:px-8 rounded-xl shadow-md text-base sm:text-lg transition duration-200 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          aria-label="Tambah Barang"
        >
          <span class="flex items-center justify-center">
            <PlusIcon class="w-5 h-5 mr-2" /> Tambah Barang
          </span>
        </button>
      </div>

      <div class="mb-6 sm:mb-8 text-base sm:text-lg flex items-center justify-end sm:justify-start">
        <label for="entries-select" class="mr-3 text-gray-700 font-medium">Tampilkan</label>
        <select
          id="entries-select"
          v-model.number="entries"
          @change="filterBarang"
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
          Memuat data barang...
        </div>
      </div>
      <div
        v-else-if="error"
        class="text-red-600 bg-red-50 border border-red-200 rounded-xl p-4 text-center py-6 text-xl"
      >
        <p class="font-bold mb-2">Terjadi Kesalahan:</p>
        <p>{{ error }}</p>
        <button
          @click="loadBarang"
          class="mt-4 px-6 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition duration-200"
        >
          Coba Lagi
        </button>
      </div>
      <div
        v-else-if="filteredBarang.length === 0"
        class="text-gray-600 text-center py-10 text-xl bg-blue-50 border border-blue-200 rounded-xl"
      >
        <p class="font-bold text-blue-700 mb-2">Tidak ada data yang ditemukan.</p>
        <p>Coba sesuaikan pencarian atau filter Anda.</p>
      </div>

      <div v-else class="overflow-x-auto shadow-xl rounded-2xl border border-gray-200">
        <table class="min-w-full table-auto text-base sm:text-xl border border-gray-300">
          <thead class="bg-blue-100 border-b border-gray-200">
            <tr>
              <th
                class="py-4 px-6 text-center text-gray-700 font-bold uppercase tracking-wider border border-gray-300"
              >
                No
                <span class="cursor-pointer ml-1" @click="sortUsers('id')">
                  {{ sortKey === 'id' ? (sortAsc ? '▲' : '▼') : '⇅' }}
                </span>
              </th>
              <th
                class="py-4 px-6 text-center text-gray-700 font-bold uppercase tracking-wider border border-gray-300"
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
                Harga Jual
                <span class="cursor-pointer ml-1" @click="sortUsers('harga_jual')">
                  {{ sortKey === 'harga_jual' ? (sortAsc ? '▲' : '▼') : '⇅' }}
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
                Aksi
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(item, index) in pagedBarang"
              :key="item.id"
              class="bg-white border-b border-gray-100 hover:bg-indigo-50 transition-colors duration-200"
            >
              <td class="py-3 px-6 text-center text-gray-800 border border-gray-200">
                {{ (currentPage - 1) * entries + index + 1 }}
              </td>
              <td class="py-3 px-6 text-center text-gray-800 font-medium border border-gray-200">
                {{ item.kode_barang }}
              </td>
              <td class="py-3 px-6 text-left text-gray-800 border border-gray-200">
                {{ item.nama_barang }}
              </td>
              <td class="py-3 px-6 text-left text-gray-800 border border-gray-200">
                {{ formatCurrency(item.harga_jual) }}
              </td>
              <td class="py-3 px-6 text-center text-gray-800 border border-gray-200">
                {{ item.stok }}
              </td>
              <td class="py-3 px-6 text-center border border-gray-200">
                <div class="inline-flex gap-x-4 items-center">
                  <button
                    @click="openDetailModal(item)"
                    title="Detail"
                    class="text-blue-600 hover:text-blue-800 transform hover:scale-110 transition duration-200"
                  >
                    <EyeIcon class="w-6 h-6 sm:w-7 sm:h-7" />
                  </button>
                  <button
                    v-if="auth.user?.role === 'admin'"
                    @click="openEditModal(item)"
                    title="Edit"
                    class="text-yellow-600 hover:text-yellow-800 transform hover:scale-110 transition duration-200"
                  >
                    <PencilIcon class="w-6 h-6 sm:w-7 sm:h-7" />
                  </button>
                  <button
                    v-if="auth.user?.role === 'admin'"
                    @click="openDeleteModal(item)"
                    title="Hapus"
                    class="text-red-600 hover:text-red-800 transform hover:scale-110 transition duration-200"
                  >
                    <TrashIcon class="w-6 h-6 sm:w-7 sm:h-7" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="totalPages > 1" class="flex justify-between items-center mt-8">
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

    <!-- create data -->
    <transition name="modal-fade">
      <div
        v-if="showModal"
        class="fixed inset-0 bg-black/70 flex justify-center items-center z-50 p-4"
        @click.self="closeModal"
      >
        <div
          class="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-lg sm:max-w-xl max-h-[90vh] overflow-y-auto transform transition-all duration-300 ease-out scale-95 opacity-0"
          :class="{ 'scale-100 opacity-100': showModal }"
          @click.stop
        >
          <h3 class="text-3xl sm:text-4xl text-center font-bold text-gray-800 mb-6">
            {{ editMode ? 'Edit Barang' : 'Tambah Barang Baru' }}
          </h3>

          <form @submit.prevent="editMode ? updateBarang() : addBarang()">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-8 text-base sm:text-xl">
              <div class="col-span-full">
                <label for="nama_barang" class="text-gray-700 font-semibold mb-1 block"
                  >Nama Barang</label
                >
                <input
                  id="nama_barang"
                  v-model="form.nama_barang"
                  type="text"
                  class="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-indigo-500 focus:border-indigo-500 transition duration-200"
                  required
                />
              </div>

              <div>
                <label for="jenis_id" class="text-gray-700 font-semibold mb-1 block"
                  >Jenis Barang</label
                >
                <select
                  id="jenis_id"
                  v-model="form.jenis_id"
                  class="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-indigo-500 focus:border-indigo-500 transition duration-200"
                  required
                >
                  <option value="" disabled>Pilih Jenis</option>
                  <option v-for="jenis in jenisList" :key="jenis.id" :value="jenis.id">
                    {{ jenis.nama_jenis }}
                  </option>
                </select>
                <p v-if="!jenisList.length" class="text-sm text-gray-500 mt-1">
                  Memuat jenis barang...
                </p>
              </div>

              <div>
                <label for="satuan_id" class="text-gray-700 font-semibold mb-1 block"
                  >Satuan Barang</label
                >
                <select
                  id="satuan_id"
                  v-model="form.satuan_id"
                  class="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-indigo-500 focus:border-indigo-500 transition duration-200"
                  required
                >
                  <option value="" disabled>Pilih Satuan</option>
                  <option v-for="satuan in satuanList" :key="satuan.id" :value="satuan.id">
                    {{ satuan.nama_satuan }}
                  </option>
                </select>
                <p v-if="!satuanList.length" class="text-sm text-gray-500 mt-1">
                  Memuat satuan barang...
                </p>
              </div>

              <div>
                <label for="harga_beli" class="text-gray-700 font-semibold mb-1 block"
                  >Harga Beli</label
                >
                <input
                  id="harga_beli"
                  v-model.number="form.harga_beli"
                  type="number"
                  min="0"
                  class="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-indigo-500 focus:border-indigo-500 transition duration-200"
                  required
                />
              </div>

              <div>
                <label for="harga_jual" class="text-gray-700 font-semibold mb-1 block"
                  >Harga Jual</label
                >
                <input
                  id="harga_jual"
                  v-model.number="form.harga_jual"
                  type="number"
                  min="0"
                  class="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-indigo-500 focus:border-indigo-500 transition duration-200"
                  required
                />
              </div>

              <div class="col-span-full">
                <label for="stok_minimum" class="text-gray-700 font-semibold mb-1 block"
                  >Stok Minimum</label
                >
                <input
                  id="stok_minimum"
                  v-model.number="form.stok_minimum"
                  type="number"
                  min="0"
                  class="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-indigo-500 focus:border-indigo-500 transition duration-200"
                  required
                />
              </div>
            </div>

            <div class="flex justify-end space-x-4 mt-8">
              <button
                type="button"
                @click="closeModal"
                class="px-6 py-3 bg-gray-300 text-gray-800 font-semibold rounded-xl hover:bg-gray-400 transition duration-200 text-base sm:text-lg shadow-md"
              >
                Batal
              </button>
              <button
                type="submit"
                class="px-6 py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition duration-200 text-base sm:text-lg shadow-md"
              >
                Simpan
              </button>
            </div>
          </form>
        </div>
      </div>
    </transition>

    <!-- delete data -->
    <transition name="modal-fade">
      <div
        v-if="showDeleteModal"
        class="fixed inset-0 bg-black/70 flex justify-center items-center z-50 p-4"
        @click.self="closeDeleteModal"
      >
        <div
          class="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-lg text-center transform transition-all duration-300 ease-out scale-95 opacity-0"
          :class="{ 'scale-100 opacity-100': showDeleteModal }"
          @click.stop
        >
          <div class="flex justify-center mb-6">
            <ExclamationTriangleIcon class="w-25 h-25 text-red-500" />
          </div>
          <h3 class="text-3xl font-bold text-gray-800 mb-3">Konfirmasi Hapus</h3>
          <p class="text-xl text-gray-700 mb-8">
            Anda yakin ingin menghapus barang "<strong>{{ form.nama_barang }}</strong
            >"?
          </p>
          <div class="flex justify-center space-x-4">
            <button
              @click="closeDeleteModal"
              class="px-6 py-3 bg-gray-300 text-gray-800 font-semibold rounded-xl hover:bg-gray-400 transition duration-200 text-base sm:text-lg shadow-md"
            >
              Batal
            </button>
            <button
              @click="confirmDeleteBarang"
              class="px-6 py-3 bg-red-600 text-white font-semibold rounded-xl hover:bg-red-700 transition duration-200 text-base sm:text-lg shadow-md"
            >
              Hapus
            </button>
          </div>
        </div>
      </div>
    </transition>

    <!-- detail data -->
    <transition name="modal-fade">
      <div
        v-if="showDetailModal"
        class="fixed inset-0 bg-black/70 flex justify-center items-center z-50 p-4"
        @click.self="closeDetailModal"
      >
        <div
          class="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-lg sm:max-w-xl max-h-[90vh] overflow-y-auto transform transition-all duration-300 ease-out scale-95 opacity-0"
          :class="{ 'scale-100 opacity-100': showDetailModal }"
          @click.stop
        >
          <!-- <div class="flex justify-between items-center mb-6 border-b pb-4"></div> -->
          <h3 class="text-3xl sm:text-4xl text-center font-bold text-gray-800 mb-6">
            Detail Barang
          </h3>

          <div class="space-y-2 text-xl">
            <div class="grid grid-cols-[150px_10px_1fr] gap-2 py-2">
              <p class="font-semibold text-gray-700">Nama Barang</p>
              <p class="text-gray-700 text-center">:</p>
              <p class="text-gray-900">{{ detailItem?.nama_barang || 'N/A' }}</p>
            </div>
            <div class="grid grid-cols-[150px_10px_1fr] gap-2 py-2">
              <p class="font-semibold text-gray-700">Kode Barang</p>
              <p class="text-gray-700 text-center">:</p>
              <p class="text-gray-900">{{ detailItem?.kode_barang || 'N/A' }}</p>
            </div>
            <div class="grid grid-cols-[150px_10px_1fr] gap-2 py-2">
              <p class="font-semibold text-gray-700">Jenis</p>
              <p class="text-gray-700 text-center">:</p>
              <p class="text-gray-900">{{ getJenisName(detailItem?.jenis_id) }}</p>
            </div>
            <div class="grid grid-cols-[150px_10px_1fr] gap-2 py-2">
              <p class="font-semibold text-gray-700">Satuan</p>
              <p class="text-gray-700 text-center">:</p>
              <p class="text-gray-900">{{ getSatuanName(detailItem?.satuan_id) }}</p>
            </div>
            <div class="grid grid-cols-[150px_10px_1fr] gap-2 py-2">
              <p class="font-semibold text-gray-700">Harga Beli</p>
              <p class="text-gray-700 text-center">:</p>
              <p class="text-gray-900">{{ formatCurrency(detailItem?.harga_beli || 0) }}</p>
            </div>
            <div class="grid grid-cols-[150px_10px_1fr] gap-2 py-2">
              <p class="font-semibold text-gray-700">Harga Jual</p>
              <p class="text-gray-700 text-center">:</p>
              <p class="text-gray-900">{{ formatCurrency(detailItem?.harga_jual || 0) }}</p>
            </div>
            <div class="grid grid-cols-[150px_10px_1fr] gap-2 py-2">
              <p class="font-semibold text-gray-700">Stok</p>
              <p class="text-gray-700 text-center">:</p>
              <p class="text-gray-900">{{ detailItem?.stok || 0 }}</p>
            </div>
            <div class="grid grid-cols-[150px_10px_1fr] gap-2 py-2">
              <p class="font-semibold text-gray-700">Stok Minimum</p>
              <p class="text-gray-700 text-center">:</p>
              <p class="text-gray-900">{{ detailItem?.stok_minimum || 0 }}</p>
            </div>
          </div>

          <div class="flex justify-center mt-8 pt-4">
            <button
              @click="closeDetailModal"
              class="px-6 py-3 bg-gray-300 text-gray-800 font-semibold rounded-xl hover:bg-gray-400 transition duration-200 text-base sm:text-lg shadow-md"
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
import Swal from 'sweetalert2'
import axios from 'axios'
import {
  MagnifyingGlassIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  ExclamationTriangleIcon,
  PlusIcon,
  XMarkIcon,
} from '@heroicons/vue/24/outline'
import axiosInstance from '@/lib/axios'
import { useAuthStore } from '@/stores/auth'

export default {
  components: {
    MagnifyingGlassIcon,
    EyeIcon,
    PencilIcon,
    TrashIcon,
    ExclamationTriangleIcon,
    PlusIcon,
    XMarkIcon,
  },
  setup() {
    const auth = useAuthStore()
    return { auth }
  },
  data() {
    return {
      barang: [],
      filteredBarang: [],
      pagedBarang: [],
      loading: true,
      error: null,
      search: '',
      entries: 10,
      currentPage: 1,
      sortKey: 'id',
      sortAsc: true,
      selectedJenis: '',

      showModal: false,
      editMode: false,
      form: {
        nama_barang: '',
        jenis_id: '',
        satuan_id: '',
        harga_beli: 0,
        harga_jual: 0,
        stok_minimum: 0,
      },
      editId: null,

      showDeleteModal: false,
      deleteId: null,

      jenisList: [],
      satuanList: [],

      showDetailModal: false,
      detailItem: null,
    }
  },
  computed: {
    totalPages() {
      return Math.ceil(this.filteredBarang.length / this.entries)
    },
  },
  async mounted() {
    console.log('Component mounted: Starting data loading...')
    await Promise.all([this.loadJenis(), this.loadSatuan()])
    console.log('Jenis and Satuan lists loaded. Proceeding to load Barang.')
    this.loadBarang()
  },
  methods: {
    async loadBarang() {
      this.loading = true
      this.error = null
      try {
        await axiosInstance.get('/sanctum/csrf-cookie')
        const res = await axiosInstance.get('/api/barang')
        this.barang = res.data.data
        this.filterBarang()
      } catch (err) {
        this.error = 'Gagal memuat data barang. Silakan coba lagi.'
        console.error('Error loading barang:', err.response?.data || err.message)
      } finally {
        this.loading = false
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

    filterBarang() {
      const searchLower = this.search.toLowerCase()

      this.filteredBarang = this.barang.filter((item) => {
        const matchSearch =
          item.nama_barang.toLowerCase().includes(searchLower) ||
          (item.kode_barang && item.kode_barang.toLowerCase().includes(searchLower))

        const matchJenis = this.selectedJenis
          ? item.jenis_id === this.selectedJenis || item.jenis_id === parseInt(this.selectedJenis)
          : true

        return matchSearch && matchJenis
      })

      this.currentPage = 1
      this.paginateBarang()
    },
    paginateBarang() {
      const start = (this.currentPage - 1) * this.entries
      const end = start + this.entries
      this.pagedBarang = this.filteredBarang.slice(start, end)
    },
    sortUsers(key) {
      if (this.sortKey === key) {
        this.sortAsc = !this.sortAsc
      } else {
        this.sortKey = key
        this.sortAsc = true
      }

      const sorted = [...this.filteredBarang].sort((a, b) => {
        let valA = a[key]
        let valB = b[key]

        if (typeof valA === 'string') valA = valA.toLowerCase()
        if (typeof valB === 'string') valB = valB.toLowerCase()

        if (valA < valB) return this.sortAsc ? -1 : 1
        if (valA > valB) return this.sortAsc ? 1 : -1
        return 0
      })

      this.filteredBarang = sorted
      this.paginateBarang()
    },
    nextPage() {
      if (this.currentPage < this.totalPages) {
        this.currentPage++
        this.paginateBarang()
      }
    },
    prevPage() {
      if (this.currentPage > 1) {
        this.currentPage--
        this.paginateBarang()
      }
    },

    openAddModal() {
      this.editMode = false
      this.editId = null
      this.form = {
        kode_barang: '',
        nama_barang: '',
        jenis_id: '',
        satuan_id: '',
        harga_beli: 0,
        harga_jual: 0,
        stok_minimum: 0,
      }
      this.showModal = true
    },
    openEditModal(item) {
      this.editMode = true
      this.editId = item.id
      this.form = { ...item }
      this.form.jenis_id = parseInt(item.jenis_id, 10)
      this.form.satuan_id = parseInt(item.satuan_id, 10)
      delete this.form.stok
      this.showModal = true
    },
    closeModal() {
      this.showModal = false
      this.editId = null
    },

    async addBarang() {
      try {
        const payload = { ...this.form }
        delete payload.stok

        const res = await axiosInstance.post('/api/barang', payload)

        this.loadBarang()
        this.closeModal()

        Swal.fire({
          icon: 'success',
          title: 'Barang Ditambahkan!',
          html: '<strong>Data barang berhasil disimpan.</strong>',
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true,
          background: '#ffffff',
          color: '#1f2937',
          backdrop: false,
          customClass: {
            popup: 'rounded-2xl p-8 shadow-xl text-lg',
            title: 'text-2xl font-bold',
          },
        })
      } catch (err) {
        console.error('Error adding barang:', err.response?.data || err.message || err)

        Swal.fire({
          icon: 'error',
          title: 'Gagal!',
          html: `<strong>Gagal menambahkan barang:</strong><br>${err.response?.data?.message || 'Terjadi kesalahan.'}`,
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true,
          background: '#ffffff',
          color: '#991b1b',
          backdrop: false,
          customClass: {
            popup: 'rounded-2xl p-8 shadow-xl text-lg',
            title: 'text-2xl font-bold',
          },
        })
      }
    },
    async updateBarang() {
      if (!this.editId) {
        Swal.fire({
          icon: 'warning',
          title: 'ID Barang Tidak Ditemukan',
          html: 'Silakan coba kembali.',
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true,
          background: '#ffffff',
          color: '#b45309',
          backdrop: false,
          customClass: {
            popup: 'rounded-2xl p-8 shadow-xl text-lg',
            title: 'text-2xl font-bold',
          },
        })
        return
      }

      try {
        const payload = { ...this.form }
        delete payload.stok

        const res = await axiosInstance.put(`/api/barang/${this.editId}`, payload)

        this.loadBarang()
        this.closeModal()

        Swal.fire({
          icon: 'success',
          title: 'Barang Diperbarui!',
          html: '<strong>Data barang berhasil diperbarui.</strong>',
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true,
          background: '#ffffff',
          color: '#1f2937',
          backdrop: false,
          customClass: {
            popup: 'rounded-2xl p-8 shadow-xl text-lg',
            title: 'text-2xl font-bold',
          },
        })
      } catch (err) {
        console.error('Error updating barang:', err.response?.data || err.message || err)

        Swal.fire({
          icon: 'error',
          title: 'Gagal!',
          html: `<strong>Gagal memperbarui barang:</strong><br>${err.response?.data?.message || 'Terjadi kesalahan.'}`,
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true,
          background: '#ffffff',
          color: '#991b1b',
          backdrop: false,
          customClass: {
            popup: 'rounded-2xl p-8 shadow-xl text-lg',
            title: 'text-2xl font-bold',
          },
        })
      }
    },
    openDeleteModal(item) {
      this.deleteId = item.id
      this.form.nama_barang = item.nama_barang
      this.showDeleteModal = true
    },
    closeDeleteModal() {
      this.showDeleteModal = false
      this.deleteId = null
      this.form.nama_barang = ''
    },
    async confirmDeleteBarang() {
      if (!this.deleteId) {
        alert('ID barang tidak ditemukan.')
        return
      }
      try {
        const res = await axiosInstance.delete(`/api/barang/${this.deleteId}`)
        this.loadBarang()
        this.closeDeleteModal()
      } catch (err) {
        alert('Gagal menghapus barang: ' + (err.response?.data?.message || 'Terjadi kesalahan.'))
        console.error('Error deleting barang:', err.response?.data || err.message || err)
      }
    },

    openDetailModal(item) {
      this.detailItem = item
      this.showDetailModal = true
    },
    closeDetailModal() {
      this.showDetailModal = false
      this.detailItem = null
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
      const parsedId = parseInt(id, 10)
      const jenis = this.jenisList.find((j) => j.id === parsedId)
      return jenis ? jenis.nama_jenis : 'Tidak Diketahui'
    },
    getSatuanName(id) {
      const parsedId = parseInt(id, 10)
      const satuan = this.satuanList.find((s) => s.id === parsedId)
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

.modal-fade-enter-active > div:not(.bg-black),
.modal-fade-leave-active > div:not(.bg-black) {
  transition:
    transform 0.3s ease-out,
    opacity 0.3s ease-out;
}
.modal-fade-enter-from > div:not(.bg-black),
.modal-fade-leave-to > div:not(.bg-black) {
  transform: scale(0.95);
  opacity: 0;
}
</style>
