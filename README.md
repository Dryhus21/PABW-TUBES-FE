# InkluSkill Frontend

Antarmuka Sistem Informasi InkluSkill. Dibangun dengan React 18, Vite, React Router v6, dan axios. Backend ada di repo `PABW-TUBES-BE`.

## Setup lokal

Butuh Node.js 20 atau 22, dan backend yang sudah jalan di `http://localhost:8000`.

```
npm install
echo VITE_API_BASE=http://localhost:8000 > .env
npm run dev
```

Buka http://localhost:5173 dan login dengan akun seeder (lihat README backend, kata sandi `password`).

## Struktur fitur

Setiap modul punya folder sendiri di `src/features/<Modul>/`:

```
src/features/Karier/
  pages/        halaman modul
  components/   komponen khusus modul
  api.js        pemanggilan endpoint modul
  routes.jsx    route dan menu modul
```

`src/features/index.js` mengumpulkan route dan menu semua modul, lalu dipasang sekali di `App.jsx`, `Sidebar.jsx`, dan `MobileLayout.jsx`. Untuk menambah halaman, cukup ubah `routes.jsx` modulmu sendiri, tidak perlu menyentuh file bersama.

| Modul | Pemilik | Branch |
| --- | --- | --- |
| Akun | Sarah | `feat/akun` |
| ProfilAsesmen | Sarah | `feat/profil-asesmen` |
| Administrasi | Hafid | `feat/administrasi` |
| Persetujuan | Hafid | `feat/persetujuan` |
| Pelaporan | Hafid | `feat/pelaporan` |
| Pelatihan | Fariza | `feat/pelatihan` |
| PortofolioValidasi | Fariza | `feat/portofolio-validasi` |
| Karier | Dryhus | `feat/karier` |
| Penyaluran | Dryhus | `feat/penyaluran` |

Halaman orang tua memakai layout mobile. Halaman lama di `src/pages` akan diganti modul baru, dan sebagian sementara error karena skema database sudah berubah.

## Alur kerja Git

- Ngoding di branch modul sendiri, jangan di `dev` atau `main`.
- Sebelum ngoding: `git fetch origin` lalu `git merge origin/dev`.
- PR selalu ke `dev`, dan pastikan `npm run build` berhasil.
- Pesan commit: `tipe(scope): deskripsi`, contoh `feat(karier): tambah halaman daftar lowongan`.
- Jangan commit `.env` atau `node_modules`.
