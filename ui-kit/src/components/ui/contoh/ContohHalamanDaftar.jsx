// CONTOH POLA HALAMAN DAFTAR. Salin file ini ke features/<modul>/pages/ lalu sesuaikan.
// Data di sini masih contoh. Ganti bagian "muat data" dengan pemanggilan api.js modulmu.
import { useEffect, useMemo, useState } from 'react'
import {
  Alert, Button, Card, DataTable, DetailList, Modal, PageHeader, SearchFilterBar,
  Sheet, StatCard, StatusBadge, TextArea, TextField, SelectField,
} from '..'

const CONTOH = [
  { id_lowongan: 1, posisi: 'Asisten Penjahit', mitra: 'CV Bandung Konveksi', lokasi: 'Kota Bandung', kuota: 2, sisa_kuota: 2, batas_waktu: '2027-02-28', status: 'diterbitkan' },
  { id_lowongan: 2, posisi: 'Operator Laundry', mitra: 'Laundry Bersih Jaya', lokasi: 'Kota Bandung', kuota: 1, sisa_kuota: 0, batas_waktu: '2027-01-31', status: 'ditutup' },
  { id_lowongan: 3, posisi: 'Staf Gudang Kain', mitra: 'CV Bandung Konveksi', lokasi: 'Kota Bandung', kuota: 1, sisa_kuota: 1, batas_waktu: '2027-03-15', status: 'draft' },
  { id_lowongan: 4, posisi: 'Pembantu Dapur', mitra: 'UD Roti Mama', lokasi: 'Kab. Bandung', kuota: 3, sisa_kuota: 3, batas_waktu: '2027-02-10', status: 'diterbitkan' },
]

const STATUS_OPSI = [
  { value: 'draft', label: 'Draf' },
  { value: 'diterbitkan', label: 'Diterbitkan' },
  { value: 'ditutup', label: 'Ditutup' },
]

const tanggal = d => new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })

export default function ContohHalamanDaftar() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [pilih, setPilih] = useState(null)   // baris yang dibuka di panel detail
  const [tambah, setTambah] = useState(false)
  const [tutup, setTutup] = useState(null)   // baris yang akan ditutup

  // 1. Muat data. Di modul sungguhan: const res = await api.daftarLowongan({ q, status })
  const muat = () => {
    setLoading(true); setError(null)
    setTimeout(() => { setRows(CONTOH); setLoading(false) }, 500)
  }
  useEffect(muat, [])

  // 2. Saring di sisi klien (kalau API sudah mendukung ?q= dan ?filter[status]=, saring di server saja)
  const tampil = useMemo(() => rows.filter(r =>
    (!q || `${r.posisi} ${r.mitra}`.toLowerCase().includes(q.toLowerCase())) && (!status || r.status === status)), [rows, q, status])

  // 3. Kolom tabel. mobile: 'title' | 'meta' | 'trail' mengatur tampilan kartu di HP.
  const kolom = [
    { key: 'posisi', header: 'Posisi', mobile: 'title', render: r => <b>{r.posisi}</b> },
    { key: 'mitra', header: 'Mitra', mobile: 'meta' },
    { key: 'lokasi', header: 'Lokasi' },
    { key: 'sisa_kuota', header: 'Sisa kuota', align: 'right', render: r => `${r.sisa_kuota} / ${r.kuota}` },
    { key: 'batas_waktu', header: 'Batas waktu', mobile: 'meta', render: r => tanggal(r.batas_waktu) },
    { key: 'status', header: 'Status', mobile: 'trail', render: r => <StatusBadge status={r.status} /> },
  ]

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Karier', to: '/ui-kit/contoh' }, { label: 'Lowongan kerja' }]}
        title="Lowongan kerja"
        description="Kelola lowongan dari mitra industri, lalu terbitkan supaya kandidat bisa dicocokkan."
        actions={<Button icon="ri-add-line" onClick={() => setTambah(true)}>Tambah lowongan</Button>}
      />

      <div className="ik-grid" style={{ marginBottom: 'var(--ik-space-6)' }}>
        <StatCard icon="ri-briefcase-4-line" label="Lowongan diterbitkan" value="2" note="dari 4 lowongan" />
        <StatCard icon="ri-team-line" label="Total sisa kuota" value="6" note="posisi masih terbuka" />
        <StatCard icon="ri-building-line" label="Mitra aktif" value="3" />
      </div>

      <Card>
        <div style={{ padding: 'var(--ik-space-4)' }}>
          <SearchFilterBar search={q} onSearch={setQ} placeholder="Cari posisi atau mitra"
            filters={[{ name: 'status', placeholder: 'Semua status', options: STATUS_OPSI, value: status, onChange: setStatus }]} />
        </div>
        <DataTable columns={kolom} rows={tampil} rowKey="id_lowongan" loading={loading} error={error} onRetry={muat}
          onRowClick={setPilih} caption="Daftar lowongan kerja"
          footer={<><span>{tampil.length} lowongan</span><span>Halaman 1 dari 1</span></>} />
      </Card>

      <Sheet open={!!pilih} onClose={() => setPilih(null)} title={pilih?.posisi} subtitle={pilih?.mitra}
        footer={pilih?.status === 'diterbitkan' && (
          <>
            <Button variant="ghost" onClick={() => setPilih(null)}>Batal</Button>
            <Button variant="danger" icon="ri-lock-line" onClick={() => setTutup(pilih)}>Tutup lowongan</Button>
          </>
        )}>
        {pilih && (
          <div className="ik-stack">
            <StatusBadge status={pilih.status} />
            <DetailList items={[
              { label: 'Lokasi', value: pilih.lokasi },
              { label: 'Kuota', value: `${pilih.kuota} orang` },
              { label: 'Sisa kuota', value: `${pilih.sisa_kuota} orang` },
              { label: 'Batas waktu', value: tanggal(pilih.batas_waktu) },
            ]} />
          </div>
        )}
      </Sheet>

      <Modal open={!!tutup} onClose={() => setTutup(null)} title="Tutup lowongan ini?"
        footer={<>
          <Button variant="ghost" onClick={() => setTutup(null)}>Batal</Button>
          <Button variant="danger" onClick={() => { setTutup(null); setPilih(null) }}>Ya, tutup</Button>
        </>}>
        Lowongan <b>{tutup?.posisi}</b> tidak akan muncul lagi di hasil pencocokan. Kandidat yang sudah disalurkan tetap tercatat.
      </Modal>

      <Sheet open={tambah} onClose={() => setTambah(false)} title="Tambah lowongan" subtitle="Lowongan disimpan sebagai draf."
        footer={<>
          <Button variant="ghost" onClick={() => setTambah(false)}>Batal</Button>
          <Button icon="ri-save-line" onClick={() => setTambah(false)}>Simpan draf</Button>
        </>}>
        <form className="ik-stack" onSubmit={e => e.preventDefault()}>
          <Alert tone="info">Mitra harus berstatus aktif sebelum lowongan bisa diterbitkan.</Alert>
          <SelectField label="Mitra industri" required placeholder="Pilih mitra" options={[{ value: 1, label: 'CV Bandung Konveksi' }, { value: 2, label: 'Laundry Bersih Jaya' }]} />
          <TextField label="Posisi" required placeholder="Contoh: Asisten Penjahit" />
          <TextField label="Kuota" type="number" min={1} required hint="Jumlah orang yang dibutuhkan." />
          <TextArea label="Akomodasi yang tersedia" placeholder="Contoh: instruksi tertulis, area ramah kursi roda" />
        </form>
      </Sheet>
    </>
  )
}
