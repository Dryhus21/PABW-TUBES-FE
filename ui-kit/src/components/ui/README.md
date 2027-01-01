# UI kit InkluSkill

Semua halaman modul baru disusun dari komponen di folder ini, supaya tampilan seragam walaupun dikerjakan orang yang berbeda.

Lihat semua komponen: jalankan `npm run dev`, lalu buka:

- `http://localhost:5173/ui-kit` : galeri semua komponen
- `http://localhost:5173/ui-kit/contoh` : contoh halaman daftar (desktop, Disnaker)
- `http://localhost:5173/ui-kit/contoh-hp` : contoh halaman orang tua (HP)

## Aturan

1. Impor komponen dari `components/ui`, contoh dari `src/features/karier/pages`:
   `import { Button, Card, DataTable, PageHeader, StatusBadge } from '../../../components/ui'`
2. Jangan menulis warna hex, ukuran font, atau bayangan sendiri. Kalau terpaksa menulis CSS, pakai token `var(--ik-...)` dari `src/styles/tokens.css`.
3. Jangan memakai kelas lama dari `global.css` (`.btn`, `.card`, `.form-control`, dan sebagainya) di halaman baru.
4. Setiap halaman dibuka dengan `<PageHeader>` (judul, deskripsi, tombol aksi utama).
5. Satu tombol `primary` per area. Aksi lain `secondary` atau `ghost`. Aksi yang menghapus atau menonaktifkan memakai `danger` dan dikonfirmasi dengan `<Modal>`.
6. Status dari database selalu ditampilkan dengan `<StatusBadge status={row.status} />`. Kalau ada status baru, tambahkan di `status.js`, jangan membuat badge sendiri.
7. Daftar data memakai `<DataTable>`. Isi `loading`, `error`, dan `onRetry` supaya keadaan memuat dan gagal tampil rapi. Atur `mobile: 'title' | 'meta' | 'trail'` di kolom supaya enak dibaca di HP.
8. Detail dan form panjang dibuka di `<Sheet>`, konfirmasi singkat di `<Modal>`.
9. Teks memakai bahasa Indonesia yang sopan dan jelas: "Data berhasil disimpan", bukan "Sip, udah kesimpen!".
10. Setiap isian punya `label`. Tombol ikon wajib punya `label`. Ini supaya aplikasi bisa dipakai dengan pembaca layar.

## Daftar komponen

| Komponen | Untuk |
| --- | --- |
| `Button`, `IconButton` | Tombol |
| `TextField`, `SelectField`, `TextArea` | Isian form, lengkap dengan label, petunjuk, dan pesan galat |
| `Card`, `CardHeader`, `CardBody`, `StatCard` | Kartu dan angka dashboard |
| `Badge`, `StatusBadge`, `StatusDot` | Label status |
| `Alert` | Pesan info, berhasil, peringatan, galat |
| `Segmented` | Pilihan tab berbentuk pill |
| `SearchFilterBar` | Cari dan filter di atas tabel |
| `DataTable` | Tabel yang otomatis jadi kartu di HP |
| `ListRow` | Baris daftar (notifikasi, jadwal, anak) |
| `Avatar` | Foto atau inisial |
| `EmptyState`, `ErrorState`, `Skeleton` | Keadaan kosong, gagal, dan memuat |
| `Modal`, `Sheet` | Dialog konfirmasi dan panel samping/bawah |
| `PageHeader`, `DetailList` | Judul halaman dan daftar label-nilai |
