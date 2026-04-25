# 🌱 Lab Klinik Tanaman — Universitas Andalas

Aplikasi web full-stack untuk Laboratorium Klinik Tanaman, Departemen Proteksi Tanaman, Fakultas Pertanian, Universitas Andalas.

## Fitur

### Website Publik (`/`)
- **Beranda** — Hero section, 4 bidang layanan, CTA pendaftaran
- **Layanan** — Detail Bioteknologi, Konvensional, Agen Hayati, Pestisida Nabati + tarif
- **Pendaftaran** — Form 3 langkah (data diri → kegiatan → konfirmasi) → tersimpan di database
- **Absensi** — Check-in/check-out lab, validasi APD wajib, riwayat
- **Info** — Jam operasional, POS, kontak, pembayaran

### Admin Panel (`/admin`)
- **Dashboard** — Statistik real-time, pendaftaran terbaru, pengguna aktif
- **Data Pendaftaran** — Tabel CRUD, approve/reject, search, filter, export CSV
- **Data Absensi** — Semua catatan check-in/out, search, export CSV
- **Pesanan Jasa Uji** — Workflow: pending → processing → completed
- **Pengaturan** — Ganti password, reset data

---

## Tech Stack

- **Frontend**: Next.js 14 (App Router) + Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL via Prisma ORM
- **Auth**: JWT + bcrypt
- **Deploy**: Vercel

---

## 🚀 Cara Deploy ke Vercel

### Step 1: Siapkan Database PostgreSQL

Pilih salah satu (gratis):

**Opsi A — Vercel Postgres (Paling Mudah)**
1. Buka https://vercel.com/dashboard
2. Buat project baru
3. Tab "Storage" → "Create Database" → pilih "Postgres"
4. `DATABASE_URL` otomatis tersedia

**Opsi B — Supabase (Gratis 500MB)**
1. Buka https://supabase.com → buat project
2. Settings → Database → Connection string (URI)
3. Copy sebagai `DATABASE_URL`

**Opsi C — Neon (Gratis 512MB)**
1. Buka https://neon.tech → buat project
2. Dashboard → Connection Details → copy connection string

### Step 2: Push ke GitHub

```bash
# Di folder project ini
git init
git add .
git commit -m "Lab Klinik Tanaman - initial"

# Buat repo baru di GitHub, lalu:
git remote add origin https://github.com/USERNAME/lab-klintan.git
git push -u origin main
```

### Step 3: Deploy di Vercel

1. Buka https://vercel.com/new
2. Import repo GitHub yang baru dibuat
3. **Environment Variables** — tambahkan:
   - `DATABASE_URL` = connection string dari Step 1
   - `JWT_SECRET` = string random panjang (contoh: `lab-klintan-secret-xyz-123456`)
4. Klik **Deploy**

### Step 4: Setup Database

Setelah deploy berhasil, jalankan di terminal lokal:

```bash
# Install dependencies
npm install

# Copy env
cp .env.example .env
# Edit .env → isi DATABASE_URL dan JWT_SECRET yang sama dengan di Vercel

# Push schema ke database
npx prisma db push

# Seed admin default
node prisma/seed.js
```

Atau jika sudah ada Vercel CLI:
```bash
vercel env pull .env.local
npx prisma db push
node prisma/seed.js
```

### Step 5: Selesai! 🎉

- Website publik: `https://nama-project.vercel.app`
- Admin panel: `https://nama-project.vercel.app/admin`
- Login default: **admin** / **admin123** (segera ganti password!)

---

## Development Lokal

```bash
# Install
npm install

# Setup database lokal (PostgreSQL harus berjalan)
cp .env.example .env
# Edit .env dengan DATABASE_URL lokal

npx prisma db push
node prisma/seed.js

# Jalankan
npm run dev
```

Buka http://localhost:3000

---

## Struktur Folder

```
├── app/
│   ├── page.js              # Website publik (beranda, layanan, daftar, absensi, info)
│   ├── admin/page.js         # Admin panel (dashboard, CRUD, settings)
│   ├── layout.js             # Root layout
│   ├── globals.css           # Tailwind CSS
│   └── api/
│       ├── auth/route.js     # Login, change password
│       ├── registrations/    # CRUD pendaftaran
│       ├── attendance/       # CRUD absensi
│       ├── orders/           # CRUD pesanan jasa uji
│       └── stats/route.js    # Dashboard stats, reset data
├── lib/
│   ├── prisma.js             # Prisma client singleton
│   ├── auth.js               # JWT + bcrypt helpers
│   ├── api.js                # Frontend API helper
│   └── constants.js          # Data layanan, tarif, konfigurasi
├── prisma/
│   ├── schema.prisma         # Database models
│   └── seed.js               # Seed admin default
└── package.json
```

---

## API Endpoints

| Method | Endpoint | Deskripsi | Auth |
|--------|----------|-----------|------|
| POST | `/api/auth` | Login admin | - |
| PUT | `/api/auth` | Ganti password | Admin |
| GET | `/api/registrations` | List pendaftaran | - |
| POST | `/api/registrations` | Buat pendaftaran baru | - |
| PUT | `/api/registrations/[id]` | Update status | Admin |
| DELETE | `/api/registrations/[id]` | Hapus | Admin |
| GET | `/api/attendance` | List absensi | - |
| POST | `/api/attendance` | Check-in | - |
| PUT | `/api/attendance/[id]` | Check-out / update | - |
| DELETE | `/api/attendance/[id]` | Hapus | Admin |
| GET | `/api/orders` | List pesanan | - |
| POST | `/api/orders` | Buat pesanan | - |
| PUT | `/api/orders/[id]` | Update status | Admin |
| GET | `/api/stats` | Dashboard stats | Admin |
| DELETE | `/api/stats` | Reset semua data | Admin |
