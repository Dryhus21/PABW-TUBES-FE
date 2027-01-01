// Label dan warna untuk semua nilai status di database (snake_case, sesuai migration).
// Pakai <StatusBadge status="menunggu_validasi" />, jangan menulis label dan warna sendiri.
export const STATUS = {
  // Akun
  terdaftar: { label: 'Terdaftar', tone: 'info' },
  aktif: { label: 'Aktif', tone: 'success' },
  ditolak: { label: 'Ditolak', tone: 'danger' },
  nonaktif: { label: 'Nonaktif', tone: 'neutral' },
  // Sekolah, orang tua
  menunggu: { label: 'Menunggu', tone: 'warning' },
  terverifikasi: { label: 'Terverifikasi', tone: 'success' },
  belum: { label: 'Belum terverifikasi', tone: 'warning' },
  // Profil ABK, asesmen, hasil pelatihan
  draft: { label: 'Draf', tone: 'neutral' },
  final: { label: 'Final', tone: 'success' },
  // Persetujuan
  menunggu_persetujuan: { label: 'Menunggu persetujuan', tone: 'warning' },
  perlu_verifikasi_akun: { label: 'Perlu verifikasi akun', tone: 'info' },
  disetujui: { label: 'Disetujui', tone: 'success' },
  kedaluwarsa: { label: 'Kedaluwarsa', tone: 'neutral' },
  // Bukti dan validasi
  belum_diajukan: { label: 'Belum diajukan', tone: 'neutral' },
  menunggu_validasi: { label: 'Menunggu validasi', tone: 'warning' },
  perlu_perbaikan: { label: 'Perlu perbaikan', tone: 'danger' },
  perlu_unggah_ulang: { label: 'Perlu unggah ulang', tone: 'danger' },
  ditarik: { label: 'Ditarik', tone: 'neutral' },
  // Modul pelatihan dan lowongan
  diterbitkan: { label: 'Diterbitkan', tone: 'success' },
  diarsipkan: { label: 'Diarsipkan', tone: 'neutral' },
  ditutup: { label: 'Ditutup', tone: 'neutral' },
  // Jadwal pelatihan
  dijadwalkan: { label: 'Dijadwalkan', tone: 'info' },
  terlaksana: { label: 'Terlaksana', tone: 'primary' },
  selesai: { label: 'Selesai', tone: 'success' },
  dibatalkan: { label: 'Dibatalkan', tone: 'neutral' },
  // Shortlist
  dipilih: { label: 'Dipilih', tone: 'primary' },
  disalurkan: { label: 'Disalurkan', tone: 'info' },
  // Penyaluran
  menunggu_keputusan: { label: 'Menunggu keputusan', tone: 'warning' },
  diterima: { label: 'Diterima', tone: 'success' },
  ditempatkan: { label: 'Ditempatkan', tone: 'success' },
  // Laporan dan antrian
  diproses: { label: 'Diproses', tone: 'info' },
  gagal: { label: 'Gagal', tone: 'danger' },
  terkirim: { label: 'Terkirim', tone: 'success' },
}

export function statusInfo(status) {
  return STATUS[status] || { label: String(status ?? '-').replace(/_/g, ' '), tone: 'neutral' }
}
