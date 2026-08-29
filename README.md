# Frontend UD.NANA

Frontend aplikasi **Sistem Manajemen Inventory dan Penjualan UD.NANA** yang dibangun menggunakan **Vue.js 3** dan **Vite**.

Aplikasi ini digunakan sebagai antarmuka untuk mengelola data inventory, barang masuk, barang keluar, pelanggan, transaksi penjualan, serta fitur-fitur pendukung lainnya.

## 🚀 Tech Stack

* **Vue.js 3** — Framework frontend
* **Vite** — Build tool dan development server
* **Vue Router** — Routing halaman
* **Pinia** — State management
* **Tailwind CSS** — Styling dan UI
* **Heroicons** — Icon
* **Axios** — HTTP client untuk komunikasi dengan REST API
* **Laravel REST API** — Backend
* **MySQL** — Database

## 📁 Struktur Project

```text
frontend-udnana/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   ├── layouts/
│   ├── router/
│   ├── stores/
│   ├── views/
│   ├── App.vue
│   └── main.js
├── .env
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## ✨ Fitur

Beberapa fitur yang tersedia pada frontend:

* 🔐 Login dan autentikasi pengguna
* 📊 Dashboard
* 👤 Manajemen pengguna
* 📦 Manajemen barang
* 🏷️ Manajemen kategori
* 🚚 Barang masuk
* 📤 Barang keluar
* 👥 Manajemen pelanggan
* 💰 Transaksi penjualan
* 📋 Riwayat transaksi
* 🔎 Pencarian dan filtering data
* 📱 Responsive interface
* 🔄 Integrasi dengan REST API

## ⚙️ Project Setup

### 1. Clone Repository

```sh
git clone <repository-url>
```

Masuk ke folder project:

```sh
cd frontend-udnana
```

### 2. Install Dependencies

```sh
npm install
```

### 3. Konfigurasi Environment

Buat file `.env` pada root project:

```env
VITE_API_URL=http://127.0.0.1:8000/api
```

Sesuaikan URL API dengan alamat backend Laravel yang digunakan.

### 4. Jalankan Development Server

```sh
npm run dev
```

Setelah berhasil dijalankan, buka alamat yang ditampilkan oleh Vite, biasanya:

```text
http://localhost:5173
```

## 🔨 Build untuk Production

Untuk melakukan build aplikasi:

```sh
npm run build
```

Hasil build akan berada di folder:

```text
dist/
```

Untuk melakukan preview hasil production build:

```sh
npm run preview
```

## 🔗 Backend

Frontend ini menggunakan **REST API** sebagai backend untuk proses autentikasi, pengolahan data, transaksi, dan komunikasi dengan database.

Backend dikembangkan menggunakan:

* Laravel
* PHP
* REST API
* MySQL

Pastikan backend sudah berjalan sebelum menggunakan fitur yang membutuhkan koneksi API.

## 🧑‍💻 Development

Recommended development environment:

* **VS Code**
* **Node.js**
* **npm**
* **Vue.js DevTools**

## 📌 Notes

Pastikan versi **Node.js** dan **npm** yang digunakan kompatibel dengan dependency pada `package.json`.

Sebelum menjalankan project untuk pertama kali, lakukan:

```sh
npm install
```

Kemudian jalankan:

```sh
npm run dev
```

---

**UD.NANA — Sistem Manajemen Inventory dan Penjualan Berbasis Web**
