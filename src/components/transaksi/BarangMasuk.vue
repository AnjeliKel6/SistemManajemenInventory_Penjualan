<template>
  <div class="p-6 sm:p-10 bg-gray-50 min-h-screen">
    <h1 class="text-4xl sm:text-5xl font-bold text-gray-900 mb-8 sm:mb-10 text-center sm:text-left">
      Data Barang Masuk
    </h1>

    <div class="bg-white rounded-3xl shadow-lg p-6 sm:p-8">
      <div class="flex flex-col sm:flex-row justify-between items-center mb-6 sm:mb-8 gap-4">
        <div class="relative w-full sm:w-1/3">
          <input
            v-model="search"
            type="text"
            placeholder="Cari Transaksi, Supplier, atau Barang..."
            class="w-full border border-gray-300 rounded-xl px-4 py-3 pl-10 text-base sm:text-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition duration-200"
            @input="filterBarangMasuk"
          />
          <MagnifyingGlassIcon
            class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
          />
        </div>

        <button
          @click="openAddModal"
          class="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-6 sm:px-8 rounded-xl shadow-md text-base sm:text-lg transition duration-200 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          aria-label="Tambah Barang Masuk"
        >
          <span class="flex items-center justify-center">
            <PlusIcon class="w-5 h-5 mr-2" /> Tambah Barang Masuk
          </span>
        </button>
      </div>

      <div class="mb-6 sm:mb-8 text-base sm:text-lg flex items-center justify-end sm:justify-start">
        <label for="entries-select" class="mr-3 text-gray-700 font-medium">Tampilkan</label>
        <select
          id="entries-select"
          v-model.number="entries"
          @change="filterBarangMasuk"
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
          Memuat data barang masuk...
        </div>
      </div>
      <div
        v-else-if="errorMessage"
        class="text-red-600 bg-red-50 border border-red-200 rounded-xl p-4 text-center py-6 text-xl"
      >
        <p class="font-bold mb-2">Terjadi Kesalahan:</p>
        <p>{{ errorMessage }}</p>
        <button
          @click="loadBarangMasuk"
          class="mt-4 px-6 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition duration-200"
        >
          Coba Lagi
        </button>
      </div>
      <div
        v-else-if="filteredBarangMasuk.length === 0"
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
                class="py-4 px-6 text-center text-gray-700 font-bold uppercase tracking-wider border border-gray-300 w-12 sm:w-16"
              >
                No
              </th>
              <th
                class="py-4 px-6 text-center text-gray-700 font-bold uppercase tracking-wider border border-gray-300"
              >
                Kode Transaksi
              </th>
              <th
                class="py-4 px-6 text-center text-gray-700 font-bold uppercase tracking-wider border border-gray-300"
              >
                Tanggal
              </th>
              <th
                class="py-4 px-6 text-center text-gray-700 font-bold uppercase tracking-wider border border-gray-300"
              >
                Supplier
              </th>
              <th
                class="py-4 px-6 text-center text-gray-700 font-bold uppercase tracking-wider border border-gray-300"
              >
                Jumlah Item Berbeda
              </th>
              <th
                class="py-4 px-6 text-center text-gray-700 font-bold uppercase tracking-wider border border-gray-300"
              >
                Total Jumlah Masuk
              </th>
              <th
                class="py-4 px-6 text-center text-gray-700 font-bold uppercase tracking-wider border border-gray-300"
              >
                Total Biaya Pembelian
              </th>
              <th
                class="py-4 px-6 text-center text-gray-700 font-bold uppercase tracking-wider border border-gray-300 w-36"
              >
                Aksi
              </th>
            </tr>
          </thead>
          <tbody>
            <template v-for="(item, index) in pagedBarangMasuk" :key="item.id">
              <tr
                class="bg-white border-b border-gray-100 hover:bg-indigo-50 transition-colors duration-200"
              >
                <td class="py-3 px-6 text-center text-gray-800 border border-gray-200">
                  {{ (currentPage - 1) * entries + index + 1 }}
                </td>
                <td class="py-3 px-6 text-center text-gray-800 font-medium border border-gray-200">
                  {{ item.kode_transaksi }}
                </td>
                <td class="py-3 px-6 text-center text-gray-800 border border-gray-200">
                  {{ item.tanggal_masuk }}
                </td>
                <td class="py-3 px-6 text-left text-gray-800 border border-gray-200">
                  {{ item.supplier ? item.supplier.nama_supplier : '-' }}
                </td>
                <td class="py-3 px-6 text-center text-gray-800 border border-gray-200">
                  {{ item.details ? item.details.length : 0 }}
                </td>
                <td class="py-3 px-6 text-center text-gray-800 border border-gray-200">
                  {{ calculateTotalQuantity(item.details) }}
                </td>
                <td class="py-3 px-6 text-left text-gray-800 border border-gray-200">
                  {{ formatCurrency(calculateTotalPrice(item.details)) }}
                </td>
                <td class="py-3 px-6 text-center border border-gray-200">
                  <div class="inline-flex space-x-3 sm:space-x-4 items-center">
                    <button
                      @click="openDetailModal(item)"
                      title="Lihat Detail"
                      class="text-blue-600 hover:text-blue-800 transform hover:scale-110 transition duration-200"
                    >
                      <EyeIcon class="w-6 h-6 sm:w-7 sm:h-7" />
                    </button>
                    <button
                      @click="openEditModal(item)"
                      title="Edit"
                      class="text-yellow-600 hover:text-yellow-800 transform hover:scale-110 transition duration-200"
                    >
                      <PencilIcon class="w-6 h-6 sm:w-7 sm:h-7" />
                    </button>
                  </div>
                </td>
              </tr>
            </template>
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
          class="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-5xl max-h-[90vh] overflow-y-auto relative transform transition-all duration-300 ease-out scale-95 opacity-0"
          :class="{ 'scale-100 opacity-100': showModal }"
          @click.stop
        >
          <h3 class="text-3xl sm:text-4xl text-center font-bold text-gray-800 mb-6">
            {{ editMode ? 'Edit Transaksi Barang Masuk' : 'Transaksi Barang Masuk' }}
          </h3>

          <div
            v-if="loadingModal"
            class="absolute inset-0 bg-white bg-opacity-80 flex items-center justify-center rounded-2xl z-10"
          >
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
              Memuat detail...
            </div>
          </div>
          <div
            v-if="modalErrorMessage"
            class="text-red-600 bg-red-50 border border-red-200 rounded-xl p-4 mb-6 text-center text-lg"
          >
            {{ modalErrorMessage }}
          </div>

          <form @submit.prevent="editMode ? updateBarangMasuk() : addBarangMasuk()">
            <div class="mb-5">
              <label for="tanggal_masuk" class="text-gray-700 font-semibold mb-2 block text-xl"
                >Tanggal Masuk</label
              >
              <input
                v-model="formBarangMasuk.tanggal_masuk"
                type="date"
                id="tanggal_masuk"
                class="w-full border border-gray-300 rounded-lg px-4 py-3 text-lg focus:ring-indigo-500 focus:border-indigo-500 transition duration-200"
                required
              />
            </div>

            <div class="mb-5">
              <label for="supplier_id" class="text-gray-700 font-semibold mb-2 block text-xl"
                >Supplier</label
              >
              <select
                v-model="formBarangMasuk.supplier_id"
                id="supplier_id"
                class="w-full border border-gray-300 rounded-lg px-4 py-3 text-lg focus:ring-indigo-500 focus:border-indigo-500 transition duration-200"
                required
              >
                <option value="" disabled selected>Pilih Supplier</option>
                <option v-for="supplier in suppliers" :key="supplier.id" :value="supplier.id">
                  {{ supplier.nama_supplier }}
                </option>
              </select>
            </div>

            <h4 class="text-2xl sm:text-3xl font-bold text-gray-800 mb-4 mt-6">
              Detail Barang Masuk
            </h4>
            <div class="space-y-4 mb-6">
              <div
                v-for="(detail, index) in formBarangMasuk.details"
                :key="detail.tempId || index"
                class="flex flex-col sm:flex-row items-center sm:space-x-4 border border-gray-200 p-4 rounded-xl shadow-sm bg-gray-50"
              >
                <div class="flex-grow w-full mb-3 sm:mb-0">
                  <label :for="'barang_id_' + index" class="sr-only">Nama Barang</label>
                  <select
                    v-model="detail.barang_id"
                    :id="'barang_id_' + index"
                    class="w-full border border-gray-300 rounded-lg px-4 py-3 text-lg focus:ring-indigo-500 focus:border-indigo-500 transition duration-200"
                    required
                  >
                    <option value="" disabled>Pilih Barang</option>
                    <option v-for="item in items" :key="item.id" :value="item.id">
                      {{ item.kode_barang }} - {{ item.nama_barang }} ({{
                        formatCurrency(item.harga_beli)
                      }})
                    </option>
                  </select>
                </div>
                <div class="w-full sm:w-auto mb-3 sm:mb-0">
                  <label :for="'jumlah_masuk_' + index" class="sr-only">Jumlah Masuk</label>
                  <input
                    v-model.number="detail.jumlah_masuk"
                    type="number"
                    :id="'jumlah_masuk_' + index"
                    placeholder="Jumlah"
                    min="1"
                    class="w-full border border-gray-300 rounded-lg px-4 py-3 text-lg focus:ring-indigo-500 focus:border-indigo-500 transition duration-200"
                    required
                  />
                </div>
                <div class="w-full sm:w-auto mb-3 sm:mb-0 text-center">
                  <div
                    class="w-full border border-gray-300 rounded-lg px-4 py-3 text-lg bg-white text-gray-700"
                  >
                    {{ getSatuanName(detail.barang_id) }}
                  </div>
                </div>
                <button
                  type="button"
                  @click="removeDetail(index)"
                  class="flex items-center justify-center bg-white text-red-500 hover:text-red-700 hover:bg-gray-100 p-2 rounded-full transition duration-200 transform hover:scale-110"
                  v-if="formBarangMasuk.details.length > 1"
                  title="Hapus Barang ini"
                >
                  <TrashIcon class="w-7 h-7" />
                </button>
              </div>
            </div>
            <button
              type="button"
              @click="addDetail"
              class="flex items-center bg-green-600 text-white font-semibold py-3 px-6 rounded-xl hover:bg-green-700 text-base sm:text-lg transition duration-200 shadow-md transform hover:scale-105"
            >
              <PlusCircleIcon class="w-5 h-5 mr-2" /> Tambah Barang
            </button>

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

    <!-- detail data -->
    <transition name="modal-fade">
      <div
        v-if="showDetailModal"
        class="fixed inset-0 bg-black/70 flex justify-center items-center z-50 p-4"
        @click.self="closeDetailModal"
      >
        <div
          class="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-5xl max-h-[90vh] overflow-y-auto relative transform transition-all duration-300 ease-out scale-95 opacity-0"
          :class="{ 'scale-100 opacity-100': showDetailModal }"
          @click.stop
        >
          <h3 class="text-3xl sm:text-4xl font-bold text-gray-800 mb-8 text-center">
            Detail Transaksi Barang Masuk
          </h3>
          <div class="space-y-2 mb-8 text-xl sm:text-xl">
            <div class="flex">
              <span class="w-48 font-semibold text-gray-700">Kode Transaksi</span>
              <span class="w-4 text-gray-700">:</span>
              <span class="flex-1">{{ selectedItemDetails.kode_transaksi }}</span>
            </div>
            <div class="flex">
              <span class="w-48 font-semibold text-gray-700">Tanggal Masuk</span>
              <span class="w-4 text-gray-700">:</span>
              <span class="flex-1">{{ formatDate(selectedItemDetails.tanggal_masuk) }}</span>
            </div>
            <div class="flex">
              <span class="w-48 font-semibold text-gray-700">Supplier</span>
              <span class="w-4 text-gray-700">:</span>
              <span class="flex-1">
                {{
                  selectedItemDetails.supplier ? selectedItemDetails.supplier.nama_supplier : '-'
                }}
              </span>
            </div>
          </div>

          <h4 class="text-2xl sm:text-3xl font-bold text-gray-800 mb-4 mt-6">Daftar Barang:</h4>
          <div class="overflow-x-auto border border-gray-200 rounded-xl shadow-sm mb-6">
            <table class="min-w-full table-auto text-base sm:text-lg">
              <thead class="bg-blue-100 border-b border-gray-200">
                <tr>
                  <th
                    class="py-3 px-4 text-center font-bold text-gray-700 uppercase border-r border-gray-200"
                  >
                    No
                  </th>
                  <th
                    class="py-3 px-4 text-center font-bold text-gray-700 uppercase border-r border-gray-200"
                  >
                    Kode Barang
                  </th>
                  <th
                    class="py-3 px-4 text-center font-bold text-gray-700 uppercase border-r border-gray-200"
                  >
                    Nama Barang
                  </th>
                  <th
                    class="py-3 px-4 text-center font-bold text-gray-700 uppercase border-r border-gray-200"
                  >
                    Jumlah Masuk
                  </th>
                  <th
                    class="py-3 px-4 text-center font-bold text-gray-700 uppercase border-r border-gray-200"
                  >
                    Satuan
                  </th>
                  <th
                    class="py-3 px-4 text-center font-bold text-gray-700 uppercase border-r border-gray-200"
                  >
                    Harga Beli
                  </th>
                  <th class="py-3 px-4 text-center font-bold text-gray-700 uppercase">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(detail, detIndex) in selectedItemDetails.details"
                  :key="detail.id || detIndex"
                  class="bg-white border-b border-gray-100"
                >
                  <td class="py-3 px-4 text-center border-r border-gray-200">{{ detIndex + 1 }}</td>
                  <td class="py-3 px-4 text-center border-r border-gray-200">
                    {{ detail.barang ? detail.barang.kode_barang : '-' }}
                  </td>
                  <td class="py-3 px-4 text-left border-r border-gray-200">
                    {{ detail.barang ? detail.barang.nama_barang : '-' }}
                  </td>
                  <td class="py-3 px-4 text-center border-r border-gray-200">
                    {{ detail.jumlah_masuk }}
                  </td>
                  <td class="py-3 px-4 text-center border-r border-gray-200">
                    {{ getSatuanName(detail.barang_id) }}
                  </td>
                  <td class="py-3 px-4 text-left border-r border-gray-200">
                    {{ formatCurrency(getHargaBeli(detail.barang_id)) }}
                  </td>
                  <td class="py-3 px-4 text-left">
                    {{ formatCurrency(detail.jumlah_masuk * getHargaBeli(detail.barang_id)) }}
                  </td>
                </tr>
                <tr v-if="!selectedItemDetails.details || selectedItemDetails.details.length === 0">
                  <td :colspan="6" class="text-center py-4 text-gray-500">
                    Tidak ada detail barang untuk transaksi ini.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="text-right text-xl sm:text-2xl font-bold text-gray-900 mb-8 mt-4">
            Total Biaya Pembelian:
            <span class="text-indigo-600">{{
              formatCurrency(calculateTotalPrice(selectedItemDetails.details))
            }}</span>
          </div>

          <div class="flex justify-end">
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
import axiosInstance from '@/lib/axios'

import {
  MagnifyingGlassIcon,
  PencilIcon,
  TrashIcon,
  ExclamationTriangleIcon,
  EyeIcon,
  PlusIcon,
  MinusCircleIcon,
  PlusCircleIcon,
} from '@heroicons/vue/24/outline'

export default {
  components: {
    MagnifyingGlassIcon,
    PencilIcon,
    TrashIcon,
    ExclamationTriangleIcon,
    EyeIcon,
    PlusIcon,
    MinusCircleIcon,
    PlusCircleIcon,
  },
  data() {
    return {
      satuanList: [],
      barangMasuk: [],
      filteredBarangMasuk: [],
      pagedBarangMasuk: [],
      suppliers: [],
      items: [],
      loading: true,
      errorMessage: null,
      loadingModal: false,
      modalErrorMessage: null,
      search: '',
      entries: 10,
      currentPage: 1,
      showModal: false,
      editMode: false,
      formBarangMasuk: {
        tanggal_masuk: '',
        supplier_id: '',
        details: [
          {
            barang_id: '',
            jumlah_masuk: null,
            tempId: Date.now(),
          },
        ],
      },
      editId: null,
      showDeleteModal: false,
      deleteId: null,
      tempDetailIdCounter: 0,

      showDetailModal: false,
      selectedItemDetails: {},
    }
  },
  computed: {
    totalPages() {
      return Math.ceil(this.filteredBarangMasuk.length / this.entries)
    },
  },
  async mounted() {
    const [itemsResult, suppliersResult] = await Promise.allSettled([
      this.loadSatuan(),
      this.loadItems(),
      this.loadSuppliers(),
    ])

    if (itemsResult.status === 'rejected') {
      console.error('Failed to load items:', itemsResult.reason)
      this.errorMessage = 'Gagal memuat daftar barang. Beberapa fungsi mungkin terbatas.'
    }
    if (suppliersResult.status === 'rejected') {
      console.error('Failed to load suppliers:', suppliersResult.reason)
      this.errorMessage =
        (this.errorMessage ? this.errorMessage + '\n' : '') +
        'Gagal memuat daftar supplier. Beberapa fungsi mungkin terbatas.'
    }

    this.loadBarangMasuk()
  },
  watch: {
    entries() {
      this.currentPage = 1
      this.paginateBarangMasuk()
    },
    filteredBarangMasuk() {
      this.paginateBarangMasuk()
    },
  },
  methods: {
    calculateTotalQuantity(details) {
      if (!details || details.length === 0) return 0
      return details.reduce((sum, detail) => sum + (detail.jumlah_masuk || 0), 0)
    },

    getSatuanName(barangId) {
      const barang = this.items.find((item) => item.id === barangId)
      if (!barang || !barang.satuan_id) return '-'
      const satuan = this.satuanList.find((s) => s.id === barang.satuan_id)
      return satuan ? satuan.nama_satuan : '-'
    },

    getHargaBeli(barangId) {
      const item = this.items.find((i) => i.id === barangId)
      return item ? item.harga_beli : 0
    },

    calculateTotalPrice(details) {
      if (!details || details.length === 0) return 0
      return details.reduce((totalCost, detail) => {
        const hargaBeli = this.getHargaBeli(detail.barang_id)
        const jumlahMasuk = typeof detail.jumlah_masuk === 'number' ? detail.jumlah_masuk : 0
        return totalCost + jumlahMasuk * hargaBeli
      }, 0)
    },

    formatCurrency(value) {
      if (value === null || value === undefined || isNaN(value)) return 'Rp 0'
      return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(value)
    },

    async loadBarangMasuk() {
      this.loading = true
      this.errorMessage = null
      try {
        const response = await axiosInstance.get('/api/barangmasuk')
        this.barangMasuk = response.data.data.map((transaction) => {
          if (transaction.supplier_id && !transaction.supplier) {
            transaction.supplier = this.suppliers.find((s) => s.id === transaction.supplier_id)
          }
          if (transaction.details) {
            transaction.details = transaction.details.map((detail) => {
              if (detail.barang_id && !detail.barang) {
                detail.barang = this.items.find((item) => item.id === detail.barang_id)
              }
              return detail
            })
          }
          return transaction
        })
        this.filterBarangMasuk()
      } catch (err) {
        console.error('Error loading barang masuk:', err.response?.data || err.message)
        this.errorMessage = 'Gagal memuat data barang masuk. Silakan coba lagi.'
      } finally {
        this.loading = false
      }
    },

    async loadSuppliers() {
      try {
        const response = await axiosInstance.get('/api/supplier')
        this.suppliers = response.data.data
        return Promise.resolve()
      } catch (err) {
        console.error('Error loading suppliers:', err.response?.data || err.message)
        throw new Error('Gagal memuat daftar supplier.')
      }
    },

    async loadSatuan() {
      try {
        const res = await axiosInstance.get('/api/satuan')
        this.satuanList = res.data.data
        console.log('[loadSatuan] Satuan loaded:', this.satuanList)
      } catch (err) {
        console.error('Gagal memuat data satuan:', err)
        this.satuanList = []
      }
    },

    async loadItems() {
      try {
        const response = await axiosInstance.get('/api/barang')
        this.items = response.data.data
        return Promise.resolve()
      } catch (err) {
        console.error('Error loading items:', err.response?.data || err.message)
        throw new Error('Gagal memuat daftar barang.')
      }
    },

    filterBarangMasuk() {
      const searchLower = this.search.toLowerCase()
      this.filteredBarangMasuk = this.barangMasuk.filter((item) => {
        const supplierName = item.supplier ? item.supplier.nama_supplier.toLowerCase() : ''
        const kodeTransaksi = item.kode_transaksi ? item.kode_transaksi.toLowerCase() : ''

        let match = kodeTransaksi.includes(searchLower) || supplierName.includes(searchLower)

        if (!match && item.details && item.details.length > 0) {
          match = item.details.some((detail) => {
            const itemName = detail.barang ? detail.barang.nama_barang.toLowerCase() : ''
            const itemCode = detail.barang ? detail.barang.kode_barang.toLowerCase() : ''
            return itemName.includes(searchLower) || itemCode.includes(searchLower)
          })
        }
        return match
      })
      this.currentPage = 1
      this.paginateBarangMasuk()
    },

    paginateBarangMasuk() {
      const start = (this.currentPage - 1) * this.entries
      const end = start + this.entries
      this.pagedBarangMasuk = this.filteredBarangMasuk.slice(start, end)
    },

    goToPage(page) {
      this.currentPage = page
      this.paginateBarangMasuk()
    },

    nextPage() {
      if (this.currentPage < this.totalPages) {
        this.currentPage++
        this.paginateBarangMasuk()
      }
    },

    prevPage() {
      if (this.currentPage > 1) {
        this.currentPage--
        this.paginateBarangMasuk()
      }
    },

    openAddModal() {
      this.editMode = false
      this.modalErrorMessage = null
      this.formBarangMasuk = {
        tanggal_masuk: this.getCurrentDate(),
        supplier_id: '',
        details: [{ barang_id: '', jumlah_masuk: null, tempId: Date.now() }],
      }
      this.showModal = true
    },

    async openEditModal(item) {
      this.editMode = true
      this.editId = item.id
      this.formBarangMasuk.tanggal_masuk = item.tanggal_masuk
      this.formBarangMasuk.supplier_id = item.supplier_id
      this.formBarangMasuk.kode_transaksi = item.kode_transaksi

      this.loadingModal = true
      this.modalErrorMessage = null

      try {
        const response = await axiosInstance.get(`/api/barangmasuk/${item.id}`)
        const transactionData = response.data.data
        if (transactionData && transactionData.details) {
          this.formBarangMasuk.details = transactionData.details.map((detail) => ({
            detail_id: detail.id,
            barang_id: detail.barang_id,
            jumlah_masuk: detail.jumlah_masuk,
            tempId: detail.id || Date.now() + Math.random(),
          }))
        } else {
          this.formBarangMasuk.details = []
        }

        if (this.formBarangMasuk.details.length === 0) {
          this.formBarangMasuk.details.push({
            barang_id: '',
            jumlah_masuk: 1,
            tempId: Date.now(),
          })
        }
        this.showModal = true
      } catch (err) {
        console.error(
          'Error loading transaction details for edit:',
          err.response ? err.response.data : err.message,
        )
        this.modalErrorMessage = 'Gagal memuat detail transaksi untuk diedit. Silakan coba lagi.'
      } finally {
        this.loadingModal = false
      }
    },

    closeModal() {
      this.showModal = false
      this.formBarangMasuk = {
        tanggal_masuk: '',
        supplier_id: '',
        details: [{ barang_id: '', jumlah_masuk: null, tempId: Date.now() }],
      }
      this.editId = null
      this.modalErrorMessage = null
    },

    addDetail() {
      this.formBarangMasuk.details.push({
        barang_id: '',
        jumlah_masuk: 1,
        tempId: Date.now() + this.tempDetailIdCounter++,
      })
    },

    removeDetail(index) {
      this.formBarangMasuk.details.splice(index, 1)
      if (!this.editMode && this.formBarangMasuk.details.length === 0) {
        this.addDetail()
      }
    },

    async addBarangMasuk() {
      this.modalErrorMessage = null

      if (!this.validateForm()) {
        return
      }

      try {
        await axiosInstance.post('/api/barangmasuk', {
          tanggal_masuk: this.formBarangMasuk.tanggal_masuk,
          supplier_id: this.formBarangMasuk.supplier_id,
          details: this.formBarangMasuk.details.map((d) => ({
            barang_id: d.barang_id,
            jumlah_masuk: d.jumlah_masuk,
          })),
        })

        this.loadBarangMasuk()
        this.closeModal()

        Swal.fire({
          icon: 'success',
          title: 'Barang Masuk Ditambahkan!',
          html: '<strong>Data barang masuk berhasil disimpan.</strong>',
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
        console.error('Error adding barang masuk:', err.response ? err.response.data : err.message)

        if (err.response && err.response.data && err.response.data.errors) {
          const errorMessages = Object.values(err.response.data.errors).flat().join('<br>')
          this.modalErrorMessage = `Validasi Gagal:<br>${errorMessages}`

          Swal.fire({
            icon: 'error',
            title: 'Validasi Gagal',
            html: `<strong>${errorMessages}</strong>`,
            showConfirmButton: false,
            timer: 4000,
            timerProgressBar: true,
            background: '#ffffff',
            color: '#991b1b',
            backdrop: false,
            customClass: {
              popup: 'rounded-2xl p-8 shadow-xl text-lg',
              title: 'text-2xl font-bold',
            },
          })
        } else {
          this.modalErrorMessage =
            'Gagal menambah data barang masuk. Silakan periksa konsol untuk detail.'

          Swal.fire({
            icon: 'error',
            title: 'Gagal!',
            html: `<strong>${this.modalErrorMessage}</strong>`,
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
      }
    },
    async updateBarangMasuk() {
      this.modalErrorMessage = null
      if (!this.validateForm()) {
        return
      }
      if (!this.editId) {
        alert('ID transaksi tidak ditemukan untuk pembaruan.')
        return
      }

      try {
        await axiosInstance.put(`/api/barangmasuk/${this.editId}`, {
          tanggal_masuk: this.formBarangMasuk.tanggal_masuk,
          supplier_id: this.formBarangMasuk.supplier_id,
          details: this.formBarangMasuk.details.map((d) => ({
            detail_id: d.detail_id,
            barang_id: d.barang_id,
            jumlah_masuk: d.jumlah_masuk,
          })),
        })
        this.loadBarangMasuk()
        this.closeModal()

        Swal.fire({
          icon: 'success',
          title: 'Transaksi Barang Masuk Diperbarui!',
          html: '<strong>Data barang masuk berhasil diperbarui.</strong>',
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
        console.error(
          'Error updating barang masuk:',
          err.response ? err.response.data : err.message,
        )
        if (err.response && err.response.data && err.response.data.errors) {
          let errorMessages = Object.values(err.response.data.errors).flat().join('\n')
          this.modalErrorMessage = `Validasi Gagal:\n${errorMessages}`
          alert(this.modalErrorMessage)
        } else {
          this.modalErrorMessage =
            'Gagal memperbarui data barang masuk. Silakan periksa konsol untuk detail.'
          alert(this.modalErrorMessage)
        }
      }
    },

    validateForm() {
      this.modalErrorMessage = null

      if (!this.formBarangMasuk.tanggal_masuk.trim()) {
        this.modalErrorMessage = 'Tanggal masuk harus diisi!'
        return false
      }
      if (!this.formBarangMasuk.supplier_id) {
        this.modalErrorMessage = 'Supplier wajib dipilih!'
        return false
      }

      if (this.formBarangMasuk.details.length === 0) {
        this.modalErrorMessage = 'Setidaknya harus ada satu barang masuk!'
        return false
      }

      const selectedBarangIds = new Set()
      for (const detail of this.formBarangMasuk.details) {
        if (!detail.barang_id) {
          this.modalErrorMessage = 'Nama Barang pada detail harus dipilih untuk semua item!'
          return false
        }
        if (selectedBarangIds.has(detail.barang_id)) {
          this.modalErrorMessage = 'Tidak boleh ada barang yang sama dalam satu transaksi!'
          return false
        }
        selectedBarangIds.add(detail.barang_id)

        if (
          detail.jumlah_masuk === null ||
          detail.jumlah_masuk <= 0 ||
          isNaN(detail.jumlah_masuk)
        ) {
          this.modalErrorMessage =
            'Jumlah masuk pada detail harus diisi dan lebih dari 0 untuk semua item!'
          return false
        }
      }
      return true
    },

    openDeleteModal(item) {
      this.deleteId = item.id
      this.formBarangMasuk.kode_transaksi = item.kode_transaksi
      this.showDeleteModal = true
    },

    closeDeleteModal() {
      this.showDeleteModal = false
      this.deleteId = null
      this.formBarangMasuk.kode_transaksi = ''
    },

    async confirmDeleteBarangMasuk() {
      this.errorMessage = null
      if (!this.deleteId) {
        alert('ID transaksi tidak ditemukan untuk penghapusan.')
        return
      }
      try {
        await axiosInstance.delete(`/api/barangmasuk/${this.deleteId}`)
        this.loadBarangMasuk()
        this.closeDeleteModal()
        alert('Data barang masuk berhasil dihapus!')
      } catch (err) {
        console.error(
          'Error deleting barang masuk:',
          err.response ? err.response.data : err.message,
        )
        this.errorMessage =
          'Gagal menghapus data barang masuk. Silakan periksa konsol untuk detail.'
        alert(this.errorMessage)
      }
    },

    openDetailModal(item) {
      this.selectedItemDetails = JSON.parse(JSON.stringify(item))
      this.showDetailModal = true
    },

    closeDetailModal() {
      this.showDetailModal = false
      this.selectedItemDetails = {}
    },

    getCurrentDate() {
      const today = new Date()
      const year = today.getFullYear()
      const month = String(today.getMonth() + 1).padStart(2, '0')
      const day = String(today.getDate()).padStart(2, '0')
      return `${year}-${month}-${day}`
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
