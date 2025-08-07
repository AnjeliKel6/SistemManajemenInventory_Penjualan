<template>
  <div class="p-6 sm:p-10 bg-gray-50 min-h-screen">
    <h1 class="text-4xl sm:text-5xl font-bold text-gray-900 mb-8 sm:mb-10 text-center sm:text-left">
      Data Barang Keluar
    </h1>

    <div class="bg-white rounded-3xl shadow-lg p-6 sm:p-8">
      <div class="flex flex-col sm:flex-row justify-between items-center mb-6 sm:mb-8 gap-4">
        <div class="relative w-full sm:w-1/3">
          <input
            v-model="search"
            type="text"
            placeholder="Cari transaksi atau barang..."
            class="w-full border border-gray-300 rounded-xl px-4 py-3 pl-10 text-base sm:text-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition duration-200"
            @input="filterBarangKeluar"
          />
          <MagnifyingGlassIcon
            class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
          />
        </div>
        <button
          v-if="auth.user?.role === 'admin' || auth.user?.role === 'kasir'"
          @click="openAddModal"
          class="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-6 sm:px-8 rounded-xl shadow-md text-base sm:text-lg transition duration-200 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          aria-label="Tambah Barang Keluar"
        >
          <span class="flex items-center justify-center">
            <PlusIcon class="w-5 h-5 mr-2" />
            Tambah Barang Keluar
          </span>
        </button>
      </div>

      <div class="mb-6 sm:mb-8 text-base sm:text-lg flex items-center justify-end sm:justify-start">
        <label for="entries-select" class="mr-3 text-gray-700 font-medium">Tampilkan</label>
        <select
          id="entries-select"
          v-model.number="entries"
          @change="filterBarangKeluar"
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
          Memuat data barang keluar...
        </div>
      </div>
      <div
        v-else-if="errorMessage"
        class="text-red-600 bg-red-50 border border-red-200 rounded-xl p-4 text-center py-6 text-xl"
      >
        <p class="font-bold mb-2">Terjadi Kesalahan:</p>
        {{ errorMessage }}
        <button
          @click="loadBarangKeluar"
          class="mt-4 px-6 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition duration-200"
        >
          Coba Lagi
        </button>
      </div>

      <div
        v-else-if="filteredBarangKeluar.length === 0 && !loading"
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
                class="py-4 px-6 text-center text-gray-700 font-bold uppercase tracking-wider border-r border-gray-300 w-12 sm:w-16"
              >
                No
              </th>
              <th
                class="py-4 px-6 text-center text-gray-700 font-bold uppercase tracking-wider border-r border-gray-300"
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
                Pelanggan
              </th>
              <th
                class="py-4 px-6 text-center text-gray-700 font-bold uppercase tracking-wider border border-gray-300"
              >
                Jumlah Item Berbeda
              </th>
              <th
                class="py-4 px-6 text-center text-gray-700 font-bold uppercase tracking-wider border border-gray-300"
              >
                Total Jumlah Keluar
              </th>
              <th
                class="py-4 px-6 text-center text-gray-700 font-bold uppercase tracking-wider border border-gray-300"
              >
                Total Penjualan
              </th>
              <th
                class="py-4 px-6 text-center text-gray-700 font-bold uppercase tracking-wider border border-gray-300 w-36"
              >
                Aksi
              </th>
            </tr>
          </thead>
          <tbody>
            <template v-for="(item, index) in pagedBarangKeluar" :key="item.id">
              <tr
                class="bg-white border-b border-gray-100 hover:bg-indigo-50 transition-colors duration-200"
              >
                <td class="py-3 px-6 text-center text-gray-800 border border-gray-200">
                  {{ (currentPage - 1) * entries + index + 1 }}
                </td>
                <td class="py-3 px-6 text-center text-gray-800 font-medium border border-gray-200">
                  {{ item.kode_transaksi }}
                </td>
                <td class="py-3 px-6 text-center text-gray-800 border-r border-gray-200">
                  {{ item.tanggal_keluar }}
                </td>
                <td class="py-3 px-6 text-center text-gray-800 border-r border-gray-200">
                  {{ item.nama_pelanggan || 'Umum' }}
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
                <td class="py-3 px-6 text-center text-gray-800 font-medium border border-gray-200">
                  <div class="inline-flex space-x-3 sm:space-x-4 items-center">
                    <button
                      @click="openDetailModal(item)"
                      title="Lihat Detail"
                      class="text-blue-600 hover:text-blue-800 transform hover:scale-110 transition duration-200"
                    >
                      <EyeIcon class="w-6 h-6 sm:w-7 sm:h-7" />
                    </button>
                    <button
                      v-if="auth.user?.role === 'admin' || auth.user?.role === 'kasir'"
                      @click="printStruk(item)"
                      title="Cetak Struk"
                      class="text-green-600 hover:text-green-800 transform hover:scale-110 transition duration-200"
                    >
                      <PrinterIcon class="w-6 h-6 sm:w-7 sm:h-7" />
                    </button>
                  </div>
                </td>
              </tr>
            </template>
          </tbody>
        </table>
      </div>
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

    <!-- create data -->
    <transition name="modal-fade">
      <div
        v-if="showModal && (auth.user?.role === 'admin' || auth.user?.role === 'kasir')"
        class="fixed inset-0 bg-black/70 flex justify-center items-center z-50 p-4"
        @click.self="closeModal"
      >
        <div
          class="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-5xl max-h-[90vh] overflow-y-auto relative transform transition-all duration-300 ease-out"
          :class="{ 'scale-100 opacity-100': showModal, 'scale-95 opacity-0': !showModal }"
          @click.stop
        >
          <h3 class="text-3xl sm:text-4xl text-center font-bold text-gray-800 mb-6">
            {{ editMode ? 'Edit Transaksi Barang Keluar' : 'Transaksi Barang Keluar' }}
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
              <p class="text-3xl text-gray-700">Memuat detail...</p>
            </div>
          </div>
          <div
            v-if="modalErrorMessage"
            class="text-red-600 bg-red-50 border border-red-200 rounded-xl p-4 text-center py-3 text-lg mb-4"
          >
            {{ modalErrorMessage }}
          </div>

          <form @submit.prevent="editMode ? updateBarangKeluar() : addBarangKeluar()">
            <div class="mb-5">
              <label for="tanggal_keluar" class="text-gray-700 font-semibold mb-2 block text-xl"
                >Tanggal Keluar</label
              >
              <input
                v-model="formBarangKeluar.tanggal_keluar"
                type="date"
                id="tanggal_keluar"
                class="w-full border border-gray-300 rounded-lg px-4 py-3 text-lg focus:ring-indigo-500 focus:border-indigo-500 transition duration-200"
                required
              />
            </div>

            <div class="mb-5">
              <label for="nama_pelanggan" class="text-gray-700 font-semibold mb-2 block text-xl"
                >Pelanggan</label
              >
              <input
                v-model="formBarangKeluar.nama_pelanggan"
                type="text"
                id="nama_pelanggan"
                placeholder="Nama Pelanggan"
                class="w-full border border-gray-300 rounded-xl px-4 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition duration-200"
              />
            </div>

            <h4 class="text-2xl sm:text-3xl font-bold text-gray-800 mb-4 mt-6">
              Detail Barang Keluar
            </h4>
            <div class="space-y-4 mb-6">
              <div
                v-for="(detail, index) in formBarangKeluar.details"
                :key="detail.tempId || detail.id"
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
                        formatCurrency(item.harga_jual)
                      }})
                    </option>
                  </select>
                </div>
                <div class="w-full sm:w-auto mb-3 sm:mb-0">
                  <label :for="'jumlah_keluar_' + index" class="sr-only">Jumlah Keluar</label>
                  <input
                    v-model.number="detail.jumlah_keluar"
                    type="number"
                    :id="'jumlah_keluar_' + index"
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
                <div class="w-full sm:w-auto mb-3 sm:mb-0">
                  <div
                    class="w-full border border-gray-300 rounded-lg px-4 py-3 text-lg focus:ring-indigo-500 focus:border-indigo-500 transition duration-200"
                  >
                    {{ formatCurrency(getSubtotal(detail.barang_id, detail.jumlah_keluar)) }}
                  </div>
                </div>
                <button
                  @click="removeDetail(index)"
                  type="button"
                  class="flex items-center justify-center bg-white text-red-500 hover:text-red-700 hover:bg-gray-100 p-2 rounded-full transition duration-200 transform hover:scale-110"
                  v-if="formBarangKeluar.details.length > 1"
                  title="Hapus Barang ini"
                >
                  <TrashIcon class="w-7 h-7" />
                </button>
              </div>
            </div>
            <button
              @click="addDetail"
              type="button"
              class="flex items-center bg-green-600 text-white font-semibold py-3 px-6 rounded-xl hover:bg-green-700 text-base sm:text-lg transition duration-200 shadow-md transform hover:scale-105"
            >
              <PlusCircleIcon class="w-5 h-5 mr-2" />
              Tambah Barang
            </button>

            <div class="text-right font-semibold text-xl mt-4">
              Total Harga:
              <span class="text-indigo-600">{{
                formatCurrency(calculateTotalPrice(formBarangKeluar.details))
              }}</span>
            </div>

            <div class="flex justify-end space-x-6 pt-6 border-t border-gray-200">
              <button
                @click="closeModal"
                type="button"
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
          class="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-5xl max-h-[90vh] overflow-y-auto relative transform transition-all duration-300 ease-out"
          :class="{
            'scale-100 opacity-100': showDetailModal,
            'scale-95 opacity-0': !showDetailModal,
          }"
          @click.stop
        >
          <h3 class="text-3xl sm:text-4xl font-bold text-gray-800 mb-8 text-center">
            Detail Transaksi Barang Keluar
          </h3>
          <div class="space-y-2 mb-8 text-xl sm:text-xl">
            <div class="flex">
              <span class="w-48 font-semibold text-gray-700">Kode Transaksi</span>
              <span class="w-4 font-semibold text-gray-700">:</span>
              <span class="flex-1">{{ selectedItemDetails.kode_transaksi }}</span>
            </div>
            <div class="flex">
              <span class="w-48 font-semibold text-gray-700">Tanggal Keluar</span>
              <span class="w-4 font-semibold text-gray-700">:</span>
              <span class="flex-1">{{ formatDate(selectedItemDetails.tanggal_keluar) }}</span>
            </div>
            <div class="flex">
              <span class="w-48 font-semibold text-gray-700">Pelanggan</span>
              <span class="w-4 font-semibold text-gray-700">:</span>
              <span class="flex-1">
                {{ selectedItemDetails.nama_pelanggan || 'Umum' }}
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
                    Jumlah Keluar
                  </th>
                  <th
                    class="py-3 px-4 text-center font-bold text-gray-700 uppercase border-r border-gray-200"
                  >
                    Satuan
                  </th>
                  <th
                    class="py-3 px-4 text-center font-bold text-gray-700 uppercase border-r border-gray-200"
                  >
                    Harga Satuan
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
                    {{ detail.jumlah_keluar }}
                  </td>
                  <td class="py-3 px-4 text-center border-r border-gray-200">
                    {{ getSatuanName(detail.barang_id) }}
                  </td>
                  <td class="py-3 px-4 text-left border-r border-gray-200">
                    {{ formatCurrency(getHargaJual(detail.barang_id)) }}
                  </td>
                  <td class="py-3 px-4 text-left">
                    {{ formatCurrency(detail.jumlah_keluar * getHargaJual(detail.barang_id)) }}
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
            Total Biaya Penjualan:
            <span class="text-indigo-600">{{
              formatCurrency(calculateTotalPrice(selectedItemDetails.details))
            }}</span>
          </div>

          <div class="flex space-x-4 justify-end">
            <button
              v-if="auth.user?.role === 'admin' || auth.user?.role === 'kasir'"
              @click="printContent"
              class="px-6 py-3 bg-blue-400 text-gray-800 font-semibold rounded-xl hover:bg-blue-200 transition duration-200 text-base sm:text-lg shadow-md"
            >
              Cetak Struk
            </button>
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
import { useAuthStore } from '@/stores/auth'

import {
  MagnifyingGlassIcon,
  EyeIcon,
  PlusIcon,
  PlusCircleIcon,
  PrinterIcon,
  TrashIcon,
} from '@heroicons/vue/24/outline'

export default {
  components: {
    MagnifyingGlassIcon,
    EyeIcon,
    PlusIcon,
    PlusCircleIcon,
    PrinterIcon,
    TrashIcon,
  },
  setup() {
    const auth = useAuthStore()
    return { auth }
  },
  data() {
    return {
      satuanList: [],
      barangKeluar: [],
      filteredBarangKeluar: [],
      pagedBarangKeluar: [],
      items: [],
      loading: true,
      errorMessage: null,
      loadingModal: false,
      modalErrorMessage: null,
      search: '',
      entries: 5,
      currentPage: 1,
      showModal: false,
      editMode: false,

      formBarangKeluar: {
        tanggal_keluar: '',
        nama_pelanggan: '',
        details: [
          {
            barang_id: '',
            jumlah_keluar: null,
            tempId: Date.now(),
          },
        ],
      },
      editId: null,
      tempDetailIdCounter: 0,

      showDetailModal: false,
      selectedItemDetails: {},

      companyName: 'Toko UD.NANA',
      companyAddress: 'Jl. Gunung Nago, Kel. Lambung Bukit, Pauh',
      companyPhone: '0813-7419-8768',
      companyTagline: 'Terima Kasih Atas Kunjungan Anda!',
    }
  },
  computed: {
    totalPages() {
      return Math.ceil(this.filteredBarangKeluar.length / this.entries)
    },
  },
  async mounted() {
    console.log('[Mounted] Starting data load...')
    try {
      await this.loadSatuan()
      console.log('[Mounted] Requesting barangKeluar load.')
      await this.loadItems()
      console.log('[Mounted] Items loaded successfully.', this.items.length, 'items.')
      await this.loadBarangKeluar()
      console.log('[Mounted] Requesting barangKeluar load.')
    } catch (error) {
      console.error('[Mounted] Error during initial data loading:', error)
      this.errorMessage = 'Gagal memuat data awal. Beberapa fitur mungkin tidak berfungsi.'
    }
  },
  watch: {
    entries() {
      this.currentPage = 1
      this.filterBarangKeluar()
    },
    search() {
      this.currentPage = 1
      this.filterBarangKeluar()
    },
  },
  methods: {
    calculateTotalQuantity(details) {
      if (!details || details.length === 0) return 0
      return details.reduce((sum, detail) => sum + (detail.jumlah_keluar || 0), 0)
    },

    getSatuanName(barangId) {
      const barang = this.items.find((item) => item.id === barangId)
      if (!barang || !barang.satuan_id) return '-'
      const satuan = this.satuanList.find((s) => s.id === barang.satuan_id)
      return satuan ? satuan.nama_satuan : '-'
    },
    getHargaJual(barangId) {
      const item = this.items.find((i) => i.id === barangId)
      return item ? item.harga_jual : 0
    },

    getSubtotal(barangId, jumlah) {
      const harga = this.getHargaJual(barangId)
      return harga * (jumlah || 0)
    },

    calculateTotalPrice(details) {
      if (!details || details.length === 0) return 0
      return details.reduce((totalCost, detail) => {
        const hargaJual = this.getHargaJual(detail.barang_id)
        const jumlahKeluar = typeof detail.jumlah_keluar === 'number' ? detail.jumlah_keluar : 0
        return totalCost + jumlahKeluar * hargaJual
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

    formatDate(dateString) {
      if (!dateString) return '-'
      const options = { year: 'numeric', month: 'long', day: 'numeric' }
      try {
        return new Date(dateString).toLocaleDateString('id-ID', options)
      } catch (e) {
        console.error('Error formatting date:', dateString, e)
        return dateString // Fallback to original string if invalid
      }
    },

    formatDateShort(dateString) {
      if (!dateString) return '-'
      try {
        const date = new Date(dateString)
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')
        return `${year}-${month}-${day}`
      } catch (e) {
        console.error('Error formatting short date:', dateString, e)
        return dateString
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
    async loadBarangKeluar() {
      this.loading = true
      this.errorMessage = null
      console.log('[loadBarangKeluar] Fetching data...')
      try {
        const response = await axiosInstance.get('/api/barangkeluar')
        console.log('[loadBarangKeluar] API response:', response.data)
        this.barangKeluar = response.data.data.map((transaction) => ({
          ...transaction,
          details: transaction.details.map((detail) => ({
            ...detail,
            barang: this.items.find((item) => item.id === detail.barang_id) || null,
          })),
        }))
        console.log('[loadBarangKeluar] Processed barangKeluar data:', this.barangKeluar)
        this.filterBarangKeluar()
      } catch (err) {
        console.error(
          'Error loading barang keluar:',
          err.response ? err.response.data : err.message,
        )
        this.errorMessage = 'Gagal memuat data barang keluar. Silakan coba lagi.'
      } finally {
        this.loading = false
        console.log('[loadBarangKeluar] Loading finished.')
      }
    },

    async loadItems() {
      try {
        const response = await axiosInstance.get('/api/barang')
        this.items = response.data.data
        console.log('Items loaded from API:', this.items.length, 'items.')
      } catch (err) {
        console.error(
          'Error loading items from API:',
          err.response ? err.response.data : err.message,
        )
        this.errorMessage = 'Gagal memuat daftar barang. Beberapa fungsionalitas mungkin terganggu.'
        throw err
      }
    },

    filterBarangKeluar() {
      const searchLower = this.search.toLowerCase()
      this.filteredBarangKeluar = this.barangKeluar.filter((item) => {
        const kodeTransaksi = item.kode_transaksi ? item.kode_transaksi.toLowerCase() : ''
        const namaPelanggan = item.nama_pelanggan ? item.nama_pelanggan.toLowerCase() : ''

        let match = kodeTransaksi.includes(searchLower) || namaPelanggan.includes(searchLower)

        if (!match && item.details && item.details.length > 0) {
          match = item.details.some((detail) => {
            const itemName =
              detail.barang && detail.barang.nama_barang
                ? detail.barang.nama_barang.toLowerCase()
                : ''
            return itemName.includes(searchLower)
          })
        }
        return match
      })
      this.paginateBarangKeluar()
    },

    paginateBarangKeluar() {
      const start = (this.currentPage - 1) * this.entries
      const end = start + this.entries
      this.pagedBarangKeluar = this.filteredBarangKeluar.slice(start, end)
      console.log(
        '[Paginate] Current page:',
        this.currentPage,
        'Paged data length:',
        this.pagedBarangKeluar.length,
      )
    },

    goToPage(page) {
      if (page >= 1 && page <= this.totalPages) {
        this.currentPage = page
      }
    },

    nextPage() {
      if (this.currentPage < this.totalPages) {
        this.currentPage++
        this.paginateBarangKeluar()
      }
    },

    prevPage() {
      if (this.currentPage > 1) {
        this.currentPage--
        this.paginateBarangKeluar()
      }
    },

    openAddModal() {
      this.editMode = false
      this.modalErrorMessage = null
      this.formBarangKeluar = {
        tanggal_keluar: new Date().toISOString().split('T')[0],
        nama_pelanggan: '',
        details: [{ barang_id: '', jumlah_keluar: null, tempId: Date.now() }],
      }
      this.showModal = true
    },

    async openEditModal(item) {
      this.editMode = true
      this.editId = item.id
      this.modalErrorMessage = null
      this.loadingModal = true
      console.log('[openEditModal] Opening for item ID:', item.id)

      try {
        const response = await axiosInstance.get(`/api/barangkeluar/${item.id}`)
        const data = response.data.data
        console.log('[openEditModal] Fetched data for edit:', data)

        this.formBarangKeluar = {
          tanggal_keluar: data.tanggal_keluar,
          nama_pelanggan: data.nama_pelanggan,
          kode_transaksi: data.kode_transaksi,
          details: data.details.map((detail) => ({
            id: detail.id,
            barang_id: detail.barang_id,
            jumlah_keluar: detail.jumlah_keluar,
            tempId: detail.id || Date.now() + Math.random(),
          })),
        }

        if (this.formBarangKeluar.details.length === 0) {
          this.formBarangKeluar.details.push({
            barang_id: '',
            jumlah_keluar: null,
            tempId: Date.now(),
          })
        }

        this.showModal = true
      } catch (error) {
        console.error(
          'Error fetching barang keluar details for edit:',
          error.response ? error.response.data : error.message,
        )
        this.modalErrorMessage = 'Gagal memuat detail transaksi. Silakan coba lagi.'
      } finally {
        this.loadingModal = false
      }
    },

    closeModal() {
      this.showModal = false
      this.modalErrorMessage = null
      this.formBarangKeluar = {
        tanggal_keluar: '',
        nama_pelanggan: '',
        details: [{ barang_id: '', jumlah_keluar: null, tempId: Date.now() }],
      }
    },

    addDetail() {
      this.formBarangKeluar.details.push({
        barang_id: '',
        jumlah_keluar: null,
        tempId: Date.now() + this.tempDetailIdCounter++,
      })
    },

    removeDetail(index) {
      if (this.formBarangKeluar.details.length > 1) {
        this.formBarangKeluar.details.splice(index, 1)
      } else {
        alert('Minimal harus ada satu item barang.')
      }
    },

    printStruk(item) {
      console.log('Preparing to print struk for item:', item)

      const detailsWithItemData = item.details.map((detail) => {
        const barangData = this.items.find((b) => b.id === detail.barang_id)
        return {
          ...detail,
          barang: barangData,
        }
      })

      const strukHtml = this.generateStrukHtml({ ...item, details: detailsWithItemData })
      const printWindow = window.open('', '_blank')
      if (printWindow) {
        printWindow.document.open()
        printWindow.document.write(strukHtml)
        printWindow.document.close()
        printWindow.focus()
        printWindow.onload = () => {
          printWindow.print()
        }
      } else {
        alert('Gagal membuka jendela cetak. Mungkin diblokir oleh browser.')
      }
    },

    generateStrukHtml(item) {
      let detailsHtml = ''
      let totalAmount = 0

      item.details.forEach((detail, index) => {
        const barangName = detail.barang ? detail.barang.nama_barang : 'Barang Tidak Ditemukan'
        const satuanId = detail.barang ? detail.barang.satuan_id : null
        const satuanName = this.getSatuanName(satuanId)
        const hargaSatuan = this.getHargaJual(detail.barang_id)
        const subtotal = detail.jumlah_keluar * hargaSatuan
        totalAmount += subtotal

        detailsHtml += `
          <tr>
            <td style="text-align: left; padding: 2px 0;">${barangName}</td>
            <td style="text-align: center; padding: 2px 0;">${satuanName}</td>
            <td style="text-align: center; padding: 2px 0;">${detail.jumlah_keluar}</td>
            <td style="text-align: right; padding: 2px 0;">${this.formatCurrency(hargaSatuan)}</td>
            <td style="text-align: right; padding: 2px 0;">${this.formatCurrency(subtotal)}</td>
          </tr>
        `
      })

      const now = new Date()
      const currentDate = this.formatDate(new Date().toISOString().split('T')[0])
      const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`
      const user = JSON.parse(localStorage.getItem('user'))
      const currentUserName = user?.name || 'Pengguna'
      return `
        <!DOCTYPE html>
        <html>
  <head>
    <title>Struk Penjualan #${item.kode_transaksi}</title>
    <style>
      body {
        font-family: 'Arial', sans-serif;
        font-size: 10pt;
        margin: 0;
        padding: 0;
        box-sizing: border-box;
        width: 100%;
        height: 100%;
      }

      .container {
        width: 450px; 
        margin: 0 auto;
        padding: 5px;
      }
      .header, .footer {
        text-align: center;
        margin-bottom: 10px;
      }
      .header h2 {
        margin: 0;
        font-size: 16pt;
        color: red;
      }
      .header p {
        margin: 2px 0;
        font-size: 9pt;
        color: #555;
      }
      .info-table {
        width: 100%;
        border-collapse: collapse;
        margin-bottom: 10px;
      }
      .info-table td {
        padding: 2px 0;
      }
      .item-table {
        width: 100%;
        border-collapse: collapse;
        margin-bottom: 10px;
      }
      .item-table th {
        padding: 20px 0;
      }
      .item-table td {
        border-top: 1px dashed #ccc;
        border-bottom: 1px dashed #ccc;
        padding: 10px 0;
      }
      .item-table th {
        text-align: left;
        font-weight: bold;
      }
      .total-section {
        text-align: right;
        font-size: 14px;
        font-weight: bold;
        margin-top: 10px;
      }
      .text-center {
        text-align: center;
      }
      /* Gaya baru untuk footer */
      .print-info {
        font-size: 8pt; /* Ukuran font lebih kecil */
        color: #333;
        width: 100%;
        margin-top: 10px;
        text-align: right; /* Selaraskan tabel ke kanan */
      }
      .print-info-table {
        display: inline-block; /* Agar tabel tidak memenuhi seluruh lebar */
      }
      .print-info-table td {
        padding: 0 5px;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <h2>${this.companyName}</h2>
        <p>${this.companyAddress}</p>
        <p>Telp: ${this.companyPhone}</p>
        <hr style="border: none; border-top: 1px dashed #ccc; margin: 10px 0;">
      </div>

      <table class="info-table" style="width: 100%; font-size: 14px;">
        <tr>
          <td style="width: 150px; font-weight: semibold;">Tanggal</td>
          <td style="width: 10px;">:</td>
          <td style="text-align: left;">${currentDate}</td>
        </tr>
        <tr>
          <td style="font-weight: semibold;">No. Transaksi</td>
          <td>:</td>
          <td style="text-align: left;">${item.kode_transaksi}</td>
        </tr>
        <tr>
          <td style="font-weight: semibold;">Pelanggan</td>
          <td>:</td>
          <td style="text-align: left;">${item.nama_pelanggan || 'Umum'}</td>
        </tr>
      </table>

      <hr style="border: none; border-top: 1px dashed #ccc; margin: 10px 0;">

      <table class="item-table">
        <thead>
          <tr>
            <th style="width: 30%; text-align: center;">Nama Barang</th>
            <th style="width: 20%; text-align: center;">Satuan</th>
            <th style="width: 10%; text-align: center;">Qty</th>
            <th style="width: 20%; text-align: center;">Harga</th>
            <th style="width: 20%; text-align: center;">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          ${detailsHtml}
        </tbody>
      </table>

      <hr style="border: none; border-top: 1px dashed #ccc; margin: 10px 0;">

      <div class="total-section">
        <p>Total: ${this.formatCurrency(totalAmount)}</p>
      </div>

      <hr style="border: none; border-top: 1px dashed #ccc; margin: 10px 0;">
      
      <div class="footer">
        <p>${this.companyTagline}</p>
        <p>==========</p>
        
        <div class="print-info">
          <table class="print-info-table">
            <tr>
              <td style="text-align: left;">Dicetak oleh</td>
              <td>:</td>
              <td style="text-align: left;">${currentUserName}</td>
            </tr>
            <tr>
              <td style="text-align: left;">Waktu Cetak</td>
              <td>:</td>
              <td style="text-align: left;">${currentTime}</td>
            </tr>
          </table>
        </div>
      </div>
    </div>
  </body>
</html>
      `
    },

    async addBarangKeluar() {
      this.loadingModal = true
      this.modalErrorMessage = null

      if (!this.formBarangKeluar.details || this.formBarangKeluar.details.length === 0) {
        this.modalErrorMessage = 'Harap tambahkan setidaknya satu detail barang.'
        this.loadingModal = false
        return
      }

      for (const detail of this.formBarangKeluar.details) {
        if (!detail.barang_id || detail.jumlah_keluar === null || detail.jumlah_keluar <= 0) {
          this.modalErrorMessage =
            'Semua detail barang harus diisi dengan benar (barang dan jumlah > 0).'
          this.loadingModal = false
          return
        }
      }

      try {
        console.log('[addBarangKeluar] Sending data:', this.formBarangKeluar)
        const response = await axiosInstance.post('/api/barangkeluar', this.formBarangKeluar)
        console.log('[addBarangKeluar] Response:', response.data)

        this.closeModal()
        await this.loadBarangKeluar()

        Swal.fire({
          icon: 'success',
          title: 'Data Disimpan!',
          html: '<strong>Transaksi barang keluar berhasil ditambahkan.</strong>',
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
      } catch (error) {
        console.error(
          'Error adding barang keluar:',
          error.response ? error.response.data : error.message,
        )

        this.modalErrorMessage =
          error.response?.data?.message ||
          'Gagal melakukan transaksi barang keluar. Stok tidak mencukupi.'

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
      } finally {
        this.loadingModal = false
      }
    },
    // async updateBarangKeluar() {
    //   this.loadingModal = true
    //   this.modalErrorMessage = null

    //   // Validasi sederhana untuk memastikan ada detail barang
    //   if (!this.formBarangKeluar.details || this.formBarangKeluar.details.length === 0) {
    //     this.modalErrorMessage = 'Harap tambahkan setidaknya satu detail barang.'
    //     this.loadingModal = false
    //     return
    //   }

    //   // Validasi setiap detail
    //   for (const detail of this.formBarangKeluar.details) {
    //     if (!detail.barang_id || detail.jumlah_keluar === null || detail.jumlah_keluar <= 0) {
    //       this.modalErrorMessage =
    //         'Semua detail barang harus diisi dengan benar (barang dan jumlah > 0).'
    //       this.loadingModal = false
    //       return
    //     }
    //   }

    //   try {
    //     console.log('[updateBarangKeluar] Sending data for ID:', this.editId, this.formBarangKeluar)
    //     const response = await axios.put(`/api/barangkeluar/${this.editId}`, this.formBarangKeluar)
    //     console.log('[updateBarangKeluar] Response:', response.data)
    //     this.closeModal()
    //     await this.loadBarangKeluar() // Reload data after successful update
    //     alert('Data barang keluar berhasil diperbarui!')
    //   } catch (error) {
    //     console.error(
    //       'Error updating barang keluar:',
    //       error.response ? error.response.data : error.message,
    //     )
    //     this.modalErrorMessage =
    //       error.response && error.response.data && error.response.data.message
    //         ? error.response.data.message
    //         : 'Gagal memperbarui data barang keluar. Silakan coba lagi.'
    //   } finally {
    //     this.loadingModal = false
    //   }
    // },
    openDetailModal(item) {
      this.selectedItemDetails = { ...item }
      this.showDetailModal = true
    },
    closeDetailModal() {
      this.showDetailModal = false
      this.selectedItemDetails = {}
    },
    printContent() {
      this.printStruk(this.selectedItemDetails)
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
