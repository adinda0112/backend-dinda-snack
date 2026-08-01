# Dinda Snack — Backend API

REST API untuk aplikasi Dinda Snack, dibangun dengan **Node.js + Express.js** dan database **MySQL**.

## Tech Stack
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MySQL
- **Auth:** JWT (JSON Web Token)
- **File Upload:** Multer
- **Template Engine:** EJS (untuk Admin Panel)

## Cara Menjalankan

### 1. Clone Repository
```bash
git clone https://github.com/adinda0112/backend-dinda-snack.git
cd backend-dinda-snack
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Setup Environment
Buat file `.env` di root folder dengan isi:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=dinda_snack
JWT_SECRET=dinda_snack_secret_2026
PORT=3000
```

### 4. Import Database
Import file `dinda_snack.sql` ke MySQL / phpMyAdmin.

### 5. Jalankan Server
```bash
npm run dev
```

Server berjalan di `http://localhost:3000`

## Endpoint Utama
| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/api/auth/register` | Registrasi pengguna baru |
| POST | `/api/auth/login` | Login pengguna |
| GET | `/api/products` | Ambil semua produk |
| POST | `/api/orders` | Buat pesanan baru |
| GET | `/api/orders` | Riwayat pesanan pengguna |
| GET | `/admin` | Panel Admin |
