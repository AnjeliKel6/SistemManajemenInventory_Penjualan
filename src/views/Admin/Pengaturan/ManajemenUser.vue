<template>
  <div class="p-6 sm:p-10 bg-gray-50 min-h-screen">
    <h1 class="text-4xl sm:text-5xl font-bold text-gray-900 mb-8 sm:mb-10 text-center sm:text-left">
      Manajemen User
    </h1>

    <div class="bg-white rounded-3xl shadow-lg p-6 sm:p-8">
      <div class="flex flex-col sm:flex-row justify-between items-center mb-6 sm:mb-8 gap-4">
        <div class="relative w-full sm:w-1/3">
          <input
            v-model="search"
            type="text"
            placeholder="Cari Nama User atau Email..."
            class="w-full border border-gray-300 rounded-xl px-4 py-3 pl-10 text-base sm:text-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition duration-200"
            @input="filterUsers"
          />
          <MagnifyingGlassIcon
            class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
          />
        </div>

        <button
          @click="openAddModal"
          class="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-6 sm:px-8 rounded-xl shadow-md text-base sm:text-lg transition duration-200 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          aria-label="Tambah User"
        >
          <span class="flex items-center justify-center">
            <PlusIcon class="w-5 h-5 mr-2" /> Tambah User
          </span>
        </button>
      </div>

      <div class="mb-6 sm:mb-8 text-base sm:text-lg flex items-center justify-end sm:justify-start">
        <label for="entries-select" class="mr-3 text-gray-700 font-medium">Tampilkan</label>
        <select
          id="entries-select"
          v-model.number="entries"
          @change="filterUsers"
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

      <div v-if="loading" class="text-center py-10 text-indigo-600 text-xl">
        Memuat data user...
      </div>

      <div
        v-else-if="filteredUsers.length === 0"
        class="text-gray-600 text-center py-10 text-xl bg-blue-50 border border-blue-200 rounded-xl"
      >
        <p class="font-bold text-blue-700 mb-2">Tidak ada data user yang ditemukan.</p>
        <p>Coba sesuaikan pencarian atau filter Anda.</p>
      </div>

      <div v-else class="overflow-x-auto shadow-xl rounded-2xl border border-gray-200">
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
                Nama
                <span class="cursor-pointer ml-1" @click="sortUsers('name')">
                  {{ sortKey === 'name' ? (sortAsc ? '▲' : '▼') : '⇅' }}
                </span>
              </th>
              <th
                class="py-4 px-6 text-center text-gray-700 font-bold uppercase tracking-wider border-r border-gray-300"
              >
                Email
                <span class="cursor-pointer ml-1" @click="sortUsers('email')">
                  {{ sortKey === 'email' ? (sortAsc ? '▲' : '▼') : '⇅' }}
                </span>
              </th>
              <th
                class="py-4 px-6 text-center text-gray-700 font-bold uppercase tracking-wider border-r border-gray-300"
              >
                Hak Akses
                <span class="cursor-pointer ml-1" @click="sortUsers('role_id')">
                  {{ sortKey === 'role_id' ? (sortAsc ? '▲' : '▼') : '⇅' }}
                </span>
              </th>
              <th
                class="py-4 px-6 text-center text-gray-700 font-bold uppercase tracking-wider border-r border-gray-300"
              >
                Aksi
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(user, index) in pagedUsers"
              :key="user.id"
              class="bg-white border-b border-gray-100"
            >
              <td class="py-3 px-6 text-center text-gray-800 border border-gray-200">
                {{ index + 1 }}
              </td>
              <td class="py-3 px-6 text-center text-gray-800 border border-gray-200">
                {{ user.name }}
              </td>
              <td class="py-3 px-6 text-center text-gray-800 border border-gray-200">
                {{ user.email }}
              </td>
              <td class="py-3 px-6 text-center text-gray-800 border border-gray-200 capitalize">
                {{ user.role?.name || 'Tidak ada' }}
              </td>
              <td class="py-3 px-6 text-center border border-gray-200">
                <div class="inline-flex gap-x-4 items-center">
                  <button
                    @click="openDetailModal(user)"
                    title="Detail"
                    class="text-blue-600 hover:text-blue-800 transform hover:scale-110 transition duration-200"
                  >
                    <EyeIcon class="w-6 h-6 sm:w-7 sm:h-7" />
                  </button>
                  <button
                    @click="openEditModal(user)"
                    title="Edit"
                    class="text-yellow-600 hover:text-yellow-800 transform hover:scale-110 transition duration-200"
                  >
                    <PencilIcon class="w-6 h-6 sm:w-7 sm:h-7" />
                  </button>
                  <button
                    @click="openDeleteModal(user)"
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
    </div>

    <!-- Modal Add/Edit -->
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
            {{ editMode ? 'Edit User' : 'Tambah User Baru' }}
          </h3>

          <form @submit.prevent="editMode ? updateUser() : addUser()">
            <div class="space-y-6 text-base sm:text-xl">
              <div>
                <label class="block font-semibold text-gray-700 mb-1">Nama</label>
                <input
                  v-model="form.name"
                  type="text"
                  class="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-indigo-500 focus:border-indigo-500"
                  required
                />
              </div>

              <div>
                <label class="block font-semibold text-gray-700 mb-1">Email</label>
                <input
                  v-model="form.email"
                  type="email"
                  class="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-indigo-500 focus:border-indigo-500"
                  required
                />
              </div>

              <div>
                <label class="block font-semibold text-gray-700 mb-1">Password</label>
                <input
                  v-model="form.password"
                  type="password"
                  class="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-indigo-500 focus:border-indigo-500"
                  :required="!editMode"
                />
              </div>

              <div>
                <label class="block font-semibold text-gray-700 mb-1">Hak Akses</label>
                <select
                  v-model="form.role_id"
                  class="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-indigo-500 focus:border-indigo-500"
                  required
                >
                  <option value="" disabled>Pilih Hak Akses</option>
                  <option v-for="role in roles" :key="role.id" :value="role.id">
                    {{ role.name }}
                  </option>
                </select>
              </div>
            </div>

            <div class="flex justify-end space-x-4 mt-8">
              <button
                type="button"
                @click="closeModal"
                class="px-6 py-3 bg-gray-300 text-gray-800 font-semibold rounded-xl hover:bg-gray-400"
              >
                Batal
              </button>
              <button
                type="submit"
                class="px-6 py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700"
              >
                Simpan
              </button>
            </div>
          </form>
        </div>
      </div>
    </transition>

    <!-- Modal Delete -->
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
            <ExclamationTriangleIcon class="w-20 h-20 text-red-500" />
          </div>
          <h3 class="text-3xl font-bold text-gray-800 mb-3">Konfirmasi Hapus</h3>
          <p class="text-xl text-gray-700 mb-8">
            Anda yakin ingin menghapus user "<strong>{{ selectedUser.name }}</strong
            >"?
          </p>
          <div class="flex justify-center space-x-4">
            <button
              @click="closeDeleteModal"
              class="px-6 py-3 bg-gray-300 text-gray-800 font-semibold rounded-xl hover:bg-gray-400"
            >
              Batal
            </button>
            <button
              @click="confirmDeleteUser"
              class="px-6 py-3 bg-red-600 text-white font-semibold rounded-xl hover:bg-red-700"
            >
              Hapus
            </button>
          </div>
        </div>
      </div>
    </transition>

    <!-- Modal Detail -->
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
          <h3 class="text-3xl sm:text-4xl text-center font-bold text-gray-800 mb-6">Detail User</h3>

          <div class="space-y-4 text-xl">
            <div class="grid grid-cols-[150px_10px_1fr] gap-2 py-2">
              <p class="font-semibold text-gray-700">Nama</p>
              <p class="text-gray-700 text-center">:</p>
              <p class="text-gray-900">{{ detailItem?.name || 'N/A' }}</p>
            </div>
            <div class="grid grid-cols-[150px_10px_1fr] gap-2 py-2">
              <p class="font-semibold text-gray-700">Email</p>
              <p class="text-gray-700 text-center">:</p>
              <p class="text-gray-900">{{ detailItem?.email || 'N/A' }}</p>
            </div>
            <div class="grid grid-cols-[150px_10px_1fr] gap-2 py-2">
              <p class="font-semibold text-gray-700">Hak Akses</p>
              <p class="text-gray-700 text-center">:</p>
              <p class="text-gray-900">{{ detailItem?.role?.name || 'Tidak ada' }}</p>
            </div>
          </div>

          <div class="flex justify-center mt-8 pt-4">
            <button
              @click="closeDetailModal"
              class="px-6 py-3 bg-gray-300 text-gray-800 font-semibold rounded-xl hover:bg-gray-400"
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
import axios from '@/lib/axios'
import {
  MagnifyingGlassIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  ExclamationTriangleIcon,
  PlusIcon,
  XMarkIcon,
} from '@heroicons/vue/24/outline'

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
  data() {
    return {
      loading: false,
      users: [],
      filteredUsers: [],
      pagedUsers: [],
      search: '',
      entries: 5,
      currentPage: 1,
      sortKey: 'id',
      sortAsc: true,
      form: {
        name: '',
        email: '',
        password: '',
        role_id: '',
      },
      showModal: false,
      showDeleteModal: false,
      showDetailModal: false,
      editMode: false,
      editId: null,
      roles: [],
      selectedUser: {},
      detailItem: {},
    }
  },
  mounted() {
    this.loadUsers()
    this.loadRoles()
  },
  methods: {
    async loadUsers() {
      this.loading = true
      try {
        const res = await axios.get('/api/users')
        this.users = res.data.data || res.data
        this.filterUsers()
      } catch (error) {
        console.error('Gagal memuat user:', error)
      } finally {
        this.loading = false
      }
    },
    async loadRoles() {
      try {
        const res = await axios.get('/api/role')
        this.roles = res.data.data || res.data
      } catch (error) {
        console.error('Gagal memuat roles:', error)
      }
    },
    filterUsers() {
      const q = this.search.toLowerCase()
      this.filteredUsers = this.users.filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          (u.role?.name && u.role.name.toLowerCase().includes(q)),
      )
      this.paginate()
    },
    paginate() {
      const start = (this.currentPage - 1) * this.entries
      this.pagedUsers = this.filteredUsers.slice(start, start + this.entries)
    },

    sortUsers(key) {
      if (this.sortKey === key) {
        this.sortAsc = !this.sortAsc
      } else {
        this.sortKey = key
        this.sortAsc = true
      }

      const sorted = [...this.filteredUsers].sort((a, b) => {
        let valA = a[key]
        let valB = b[key]

        // Jika sorting role.name, khusus
        if (key === 'role_id') {
          valA = a.role?.name || ''
          valB = b.role?.name || ''
        }

        if (typeof valA === 'string') valA = valA.toLowerCase()
        if (typeof valB === 'string') valB = valB.toLowerCase()

        if (valA < valB) return this.sortAsc ? -1 : 1
        if (valA > valB) return this.sortAsc ? 1 : -1
        return 0
      })

      this.filteredUsers = sorted
      this.paginate()
    },

    nextPage() {
      if (this.currentPage < this.totalPages) {
        this.currentPage++
        this.paginate()
      }
    },
    prevPage() {
      if (this.currentPage > 1) {
        this.currentPage--
        this.paginate()
      }
    },

    openAddModal() {
      this.editMode = false
      this.form = { name: '', email: '', password: '', role_id: '' }
      this.showModal = true
    },
    openEditModal(user) {
      this.editMode = true
      this.editId = user.id
      this.form = {
        name: user.name,
        email: user.email,
        password: '',
        role_id: user.role_id,
      }
      this.showModal = true
    },
    closeModal() {
      this.showModal = false
    },
    async addUser() {
      try {
        await axios.post('/api/data-pengguna', this.form)
        this.loadUsers()
        this.closeModal()

        Swal.fire({
          icon: 'success',
          title: 'Berhasil!',
          html: '<strong>User berhasil ditambahkan.</strong><br>Terima kasih telah menginput data.',
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true,
          background: '#ffffff',
          color: '#1f2937',
          backdrop: false,
          customClass: {
            popup: 'rounded-4xl p-8 shadow-xl text-lg',
            title: 'text-2xl font-bold',
          },
        })
      } catch (error) {
        console.error('Gagal menambah user:', error)

        Swal.fire({
          icon: 'error',
          title: 'Gagal!',
          html: '<strong>Terjadi kesalahan saat menambahkan user.</strong>',
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true,
          background: '#ffffff',
          color: '#991b1b',
          backdrop: false,
          customClass: {
            popup: 'rounded-4xl p-8 shadow-xl text-lg',
            title: 'text-2xl font-bold',
          },
        })
      }
    },
    async updateUser() {
      try {
        await axios.put(`/api/data-pengguna/${this.editId}`, this.form)
        this.loadUsers()
        this.closeModal()

        Swal.fire({
          icon: 'success',
          title: 'Berhasil Diperbarui!',
          html: '<strong>Data user berhasil diperbarui.</strong>',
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
        console.error('Gagal memperbarui user:', error)

        Swal.fire({
          icon: 'error',
          title: 'Gagal!',
          html: '<strong>Terjadi kesalahan saat memperbarui user.</strong>',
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
    openDeleteModal(user) {
      this.selectedUser = user
      this.showDeleteModal = true
    },
    closeDeleteModal() {
      this.showDeleteModal = false
    },
    async confirmDeleteUser() {
      try {
        await axios.delete(`/api/data-pengguna/${this.selectedUser.id}`)
        this.loadUsers()
        this.closeDeleteModal()
      } catch (error) {
        console.error('Gagal menghapus user:', error)
      }
    },
    openDetailModal(user) {
      this.detailItem = user
      this.showDetailModal = true
    },
    closeDetailModal() {
      this.showDetailModal = false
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
