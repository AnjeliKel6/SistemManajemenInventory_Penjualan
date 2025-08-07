<template>
  <div class="p-6 sm:p-10 bg-gray-50 min-h-screen">
    <h1 class="text-4xl sm:text-5xl font-bold text-gray-900 mb-8 sm:mb-10 text-center sm:text-left">
      Data Satuan Barang
    </h1>

    <div class="bg-white rounded-3xl shadow-lg p-6 sm:p-8">
      <div class="flex flex-col sm:flex-row justify-between items-center mb-6 sm:mb-8 gap-4">
        <div class="relative w-full sm:w-1/3">
          <input
            v-model="search"
            type="text"
            placeholder="Cari Satuan Barang..."
            class="w-full border border-gray-300 rounded-xl px-4 py-3 pl-10 text-base sm:text-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition duration-200"
            @input="filterSatuan"
          />
          <MagnifyingGlassIcon
            class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
          />
        </div>

        <button
          @click="openAddModal"
          class="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-6 sm:px-8 rounded-xl shadow-md text-base sm:text-lg transition duration-200 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          aria-label="Tambah Satuan"
        >
          <span class="flex items-center justify-center">
            <PlusIcon class="w-5 h-5 mr-2" /> Tambah Satuan
          </span>
        </button>
      </div>

      <div class="mb-6 sm:mb-8 text-base sm:text-lg flex items-center justify-end sm:justify-start">
        <label for="entries-select" class="mr-3 text-gray-700 font-medium">Tampilkan</label>
        <select
          id="entries-select"
          v-model.number="entries"
          @change="filterSatuan"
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
          Memuat data satuan barang...
        </div>
      </div>
      <div
        v-else-if="error"
        class="text-red-600 bg-red-50 border border-red-200 rounded-xl p-4 text-center py-6 text-xl"
      >
        <p class="font-bold mb-2">Terjadi Kesalahan:</p>
        <p>{{ error }}</p>
        <button
          @click="loadSatuan"
          class="mt-4 px-6 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition duration-200"
        >
          Coba Lagi
        </button>
      </div>
      <div
        v-else-if="filteredSatuan.length === 0"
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
                Nama Satuan Barang
                <span class="cursor-pointer ml-1" @click="sortUsers('nama_satuan')">
                  {{ sortKey === 'nama_satuan' ? (sortAsc ? '▲' : '▼') : '⇅' }}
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
              v-for="(item, index) in pagedSatuan"
              :key="item.id"
              class="bg-white border-b border-gray-100 hover:bg-indigo-50 transition-colors duration-200"
            >
              <td class="py-3 px-6 text-center text-gray-800 border border-gray-200">
                {{ (currentPage - 1) * entries + index + 1 }}
              </td>
              <td class="py-3 px-6 text-center text-gray-800 font-medium border border-gray-200">
                {{ item.nama_satuan }}
              </td>
              <td class="py-3 px-6 text-center border border-gray-200">
                <div class="inline-flex space-x-3 sm:space-x-4 items-center">
                  <button
                    @click="openEditModal(item)"
                    title="Edit"
                    class="text-yellow-600 hover:text-yellow-800 transform hover:scale-110 transition duration-200"
                  >
                    <PencilIcon class="w-6 h-6 sm:w-7 sm:h-7" />
                  </button>
                  <button
                    @click="openDeleteModal(item)"
                    title="Hapus"
                    class="text-red-600 hover:text-red-800 transform hover:scale-110 transition duration-200"
                  >
                    <TrashIcon class="w-6 h-6 sm:w-7 sm:h-7" />
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="pagedSatuan.length === 0 && !loading && !error">
              <td colspan="3" class="text-center py-4 text-gray-600 text-lg">
                Tidak ada data satuan barang.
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
          class="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-lg max-h-[90vh] overflow-y-auto transform transition-all duration-300 ease-out scale-95 opacity-0"
          :class="{ 'scale-100 opacity-100': showModal }"
          @click.stop
        >
          <h3 class="text-3xl sm:text-4xl text-center font-bold text-gray-800 mb-6">
            {{ editMode ? 'Edit Satuan Barang' : 'Tambah Satuan Barang' }}
          </h3>

          <form @submit.prevent="editMode ? updateSatuan() : addSatuan()">
            <div class="mb-6">
              <label for="nama_satuan" class="text-gray-700 font-semibold mb-2 block text-xl"
                >Nama Satuan Barang</label
              >
              <input
                id="nama_satuan"
                v-model="formNamaSatuan"
                type="text"
                class="w-full border border-gray-300 rounded-lg px-4 py-3 text-lg focus:ring-indigo-500 focus:border-indigo-500 transition duration-200"
                required
              />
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
            Anda yakin ingin menghapus satuan barang "<strong>{{ formNamaSatuan }}</strong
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
              @click="confirmDeleteSatuan"
              class="px-6 py-3 bg-red-600 text-white font-semibold rounded-xl hover:bg-red-700 transition duration-200 text-base sm:text-lg shadow-md"
            >
              Hapus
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
  PlusIcon,
} from '@heroicons/vue/24/outline'

export default {
  components: {
    MagnifyingGlassIcon,
    PencilIcon,
    TrashIcon,
    ExclamationTriangleIcon,
    PlusIcon,
  },
  data() {
    return {
      satuan: [],
      filteredSatuan: [],
      loading: true,
      pagedSatuan: [],
      error: null,
      search: '',
      entries: 10,
      currentPage: 1,
      sortKey: 'id',
      sortAsc: true,

      showModal: false,
      editMode: false,
      formNamaSatuan: '',
      editId: null,

      showDeleteModal: false,
      deleteId: null,
    }
  },
  computed: {
    totalPages() {
      return Math.ceil(this.filteredSatuan.length / this.entries)
    },
  },
  mounted() {
    this.loadSatuan()
  },
  methods: {
    async loadSatuan() {
      this.loading = true
      this.error = null
      try {
        const res = await axiosInstance.get('/api/satuan')
        this.satuan = res.data.data
        this.filterSatuan()
      } catch (err) {
        this.error = 'Gagal memuat data satuan barang. Silakan coba lagi.'
        console.error('Error loading satuan:', err.response?.data || err.message)
      } finally {
        this.loading = false
      }
    },

    // --- Filtering and Pagination ---
    filterSatuan() {
      const searchLower = this.search.toLowerCase()
      this.filteredSatuan = this.satuan.filter((item) =>
        item.nama_satuan.toLowerCase().includes(searchLower),
      )
      this.currentPage = 1
      this.paginateSatuan()
    },
    paginateSatuan() {
      const start = (this.currentPage - 1) * this.entries
      const end = start + this.entries
      this.pagedSatuan = this.filteredSatuan.slice(start, end)
    },
    sortUsers(key) {
      if (this.sortKey === key) {
        this.sortAsc = !this.sortAsc
      } else {
        this.sortKey = key
        this.sortAsc = true
      }

      const sorted = [...this.filteredSatuan].sort((a, b) => {
        let valA = a[key]
        let valB = b[key]

        if (typeof valA === 'string') valA = valA.toLowerCase()
        if (typeof valB === 'string') valB = valB.toLowerCase()

        if (valA < valB) return this.sortAsc ? -1 : 1
        if (valA > valB) return this.sortAsc ? 1 : -1
        return 0
      })

      this.filteredSatuan = sorted
      this.paginateSatuan()
    },
    nextPage() {
      if (this.currentPage < this.totalPages) {
        this.currentPage++
        this.paginateSatuan()
      }
    },
    prevPage() {
      if (this.currentPage > 1) {
        this.currentPage--
        this.paginateSatuan()
      }
    },

    // --- Modal Management (Add/Edit) ---
    openAddModal() {
      this.editMode = false
      this.formNamaSatuan = ''
      this.editId = null
      this.showModal = true
    },
    openEditModal(item) {
      this.editMode = true
      this.editId = item.id
      this.formNamaSatuan = item.nama_satuan
      this.showModal = true
    },
    closeModal() {
      this.showModal = false
      this.formNamaSatuan = ''
      this.editId = null
    },

    async addSatuan() {
      if (!this.formNamaSatuan.trim()) {
        Swal.fire({
          icon: 'warning',
          title: 'Nama Satuan Kosong!',
          html: 'Silakan isi nama satuan barang terlebih dahulu.',
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true,
          background: '#ffffff',
          color: '#b45309', // amber-700
          backdrop: false,
          customClass: {
            popup: 'rounded-2xl p-8 shadow-xl text-lg',
            title: 'text-2xl font-bold',
          },
        })
        return
      }

      try {
        await axiosInstance.post('/api/satuan', { nama_satuan: this.formNamaSatuan })

        this.loadSatuan()
        this.closeModal()

        Swal.fire({
          icon: 'success',
          title: 'Satuan Ditambahkan!',
          html: '<strong>Data satuan barang berhasil disimpan.</strong>',
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true,
          background: '#ffffff',
          color: '#1f2937', // Tailwind gray-800
          backdrop: false,
          customClass: {
            popup: 'rounded-2xl p-8 shadow-xl text-lg',
            title: 'text-2xl font-bold',
          },
        })
      } catch (err) {
        console.error('Error adding satuan:', err.response?.data || err.message)

        Swal.fire({
          icon: 'error',
          title: 'Gagal!',
          html: `<strong>Gagal menambahkan satuan:</strong><br>${err.response?.data?.message || 'Terjadi kesalahan.'}`,
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true,
          background: '#ffffff',
          color: '#991b1b', // Tailwind red-700
          backdrop: false,
          customClass: {
            popup: 'rounded-2xl p-8 shadow-xl text-lg',
            title: 'text-2xl font-bold',
          },
        })
      }
    },

    async updateSatuan() {
      if (!this.formNamaSatuan.trim()) {
        Swal.fire({
          icon: 'warning',
          title: 'Nama Satuan Kosong!',
          html: 'Silakan isi nama satuan barang terlebih dahulu.',
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true,
          background: '#ffffff',
          color: '#b45309', // amber-700
          backdrop: false,
          customClass: {
            popup: 'rounded-2xl p-8 shadow-xl text-lg',
            title: 'text-2xl font-bold',
          },
        })
        return
      }

      if (!this.editId) {
        Swal.fire({
          icon: 'warning',
          title: 'ID Tidak Ditemukan!',
          html: 'ID satuan tidak tersedia untuk diperbarui.',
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
        await axiosInstance.put(`/api/satuan/${this.editId}`, {
          nama_satuan: this.formNamaSatuan,
        })

        this.loadSatuan()
        this.closeModal()

        Swal.fire({
          icon: 'success',
          title: 'Satuan Diperbarui!',
          html: '<strong>Data satuan barang berhasil diperbarui.</strong>',
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true,
          background: '#ffffff',
          color: '#1f2937', // gray-800
          backdrop: false,
          customClass: {
            popup: 'rounded-2xl p-8 shadow-xl text-lg',
            title: 'text-2xl font-bold',
          },
        })
      } catch (err) {
        console.error('Error updating satuan:', err.response?.data || err.message)

        Swal.fire({
          icon: 'error',
          title: 'Gagal!',
          html: `<strong>Gagal memperbarui satuan:</strong><br>${err.response?.data?.message || 'Terjadi kesalahan.'}`,
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true,
          background: '#ffffff',
          color: '#991b1b', // red-700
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
      this.formNamaSatuan = item.nama_satuan
      this.showDeleteModal = true
    },
    closeDeleteModal() {
      this.showDeleteModal = false
      this.deleteId = null
      this.formNamaSatuan = ''
    },
    async confirmDeleteSatuan() {
      if (!this.deleteId) {
        alert('ID satuan untuk dihapus tidak ditemukan.')
        return
      }
      try {
        const res = await axiosInstance.delete(`/api/satuan/${this.deleteId}`)
        alert('Satuan barang berhasil dihapus!')
        this.loadSatuan()
        this.closeDeleteModal()
      } catch (err) {
        alert(
          'Gagal menghapus satuan barang: ' + (err.response?.data?.message || 'Terjadi kesalahan.'),
        )
        console.error('Error deleting satuan:', err.response?.data || err.message)
      }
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
