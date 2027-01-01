// Galeri komponen UI InkluSkill. Buka http://localhost:5173/ui-kit saat npm run dev.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Alert, Avatar, Badge, Button, Card, CardBody, CardHeader, DataTable, EmptyState, ErrorState, IconButton,
  ListRow, Modal, PageHeader, SearchFilterBar, Segmented, SelectField, Sheet, Skeleton, StatCard, StatusBadge,
  StatusDot, STATUS, TextArea, TextField,
} from '../components/ui'

function Section({ title, desc, children }) {
  return (
    <section className="ik-kit__section">
      <h2>{title}</h2>
      {desc && <p>{desc}</p>}
      {children}
    </section>
  )
}

export default function UiKit() {
  const [seg, setSeg] = useState('guru')
  const [q, setQ] = useState('')
  const [modal, setModal] = useState(false)
  const [sheet, setSheet] = useState(false)

  return (
    <div className="ik-root ik-kit">
      <div className="ik-kit__inner">
        <PageHeader
          title="UI kit InkluSkill"
          description="Semua halaman modul baru disusun dari komponen di src/components/ui. Jangan membuat warna, tombol, atau tabel sendiri."
          actions={<>
            <Link to="/ui-kit/contoh" className="ik-btn ik-btn--secondary"><i className="ri-layout-left-line" aria-hidden="true" />Contoh halaman desktop</Link>
            <Link to="/ui-kit/contoh-hp" className="ik-btn ik-btn--secondary"><i className="ri-smartphone-line" aria-hidden="true" />Contoh tampilan HP</Link>
          </>}
        />

        <Section title="Tombol" desc="Satu tombol primary per area. Aksi lain pakai secondary atau ghost. Aksi berbahaya pakai danger.">
          <div className="ik-row">
            <Button icon="ri-add-line">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger" icon="ri-delete-bin-line">Danger</Button>
            <Button loading>Menyimpan</Button>
            <Button size="sm">Kecil</Button>
            <IconButton icon="ri-more-2-fill" label="Aksi lain" outline />
          </div>
        </Section>

        <Section title="Isian form">
          <Card padded>
            <div className="ik-grid">
              <TextField label="Nama lengkap" required placeholder="Nama sesuai identitas" />
              <TextField label="Email" icon="ri-mail-line" type="email" hint="Dipakai untuk masuk dan notifikasi." />
              <TextField label="Kata sandi" icon="ri-lock-2-line" type="password" defaultValue="rahasia123" />
              <TextField label="NISN" error="NISN harus 10 digit." defaultValue="12345" />
              <SelectField label="Kategori kebutuhan" placeholder="Pilih kategori" options={[{ value: 'tunarungu', label: 'Tunarungu' }, { value: 'tunagrahita', label: 'Tunagrahita' }]} />
              <TextField label="Dinonaktifkan" disabled defaultValue="Tidak bisa diubah" />
            </div>
            <div style={{ marginTop: 'var(--ik-space-4)' }}><TextArea label="Catatan observasi" placeholder="Tulis pengamatan selama praktik" /></div>
          </Card>
        </Section>

        <Section title="Pilihan tab dan bilah filter">
          <div className="ik-stack">
            <Segmented label="Peran" value={seg} onChange={setSeg} options={[{ value: 'guru', label: 'Guru SLB' }, { value: 'orang_tua', label: 'Orang Tua' }, { value: 'dinas', label: 'Disnaker' }]} />
            <SearchFilterBar search={q} onSearch={setQ} placeholder="Cari nama siswa"
              filters={[{ name: 's', placeholder: 'Semua status', value: '', onChange: () => {}, options: [{ value: 'aktif', label: 'Aktif' }] }]} />
          </div>
        </Section>

        <Section title="Status" desc="Pakai StatusBadge dengan nilai status dari database. Label dan warnanya otomatis (src/components/ui/status.js).">
          <div className="ik-row">{Object.keys(STATUS).map(s => <StatusBadge key={s} status={s} />)}</div>
          <div className="ik-row" style={{ marginTop: 'var(--ik-space-3)' }}>
            <StatusDot status="aktif" /><StatusDot status="menunggu_validasi" /><StatusDot status="ditolak" />
            <Badge tone="primary" plain>Badge bebas</Badge>
          </div>
        </Section>

        <Section title="Pesan">
          <div className="ik-stack">
            <Alert tone="info">Data ABK hanya terlihat oleh Disnaker setelah orang tua menyetujui.</Alert>
            <Alert tone="success" title="Tersimpan">Asesmen berhasil dikirim ke orang tua.</Alert>
            <Alert tone="warning">Dua indikator wajib belum dinilai.</Alert>
            <Alert tone="danger">Email atau kata sandi salah.</Alert>
          </div>
        </Section>

        <Section title="Kartu dan angka">
          <div className="ik-grid">
            <StatCard icon="ri-group-line" label="Siswa ABK" value="128" note="12 sekolah" />
            <StatCard icon="ri-shield-check-line" label="Bukti terverifikasi" value="342" />
            <StatCard icon="ri-briefcase-4-line" label="Tersalurkan" value="27" note="tahun ini" />
          </div>
          <Card style={{ marginTop: 'var(--ik-space-4)' }}>
            <CardHeader title="Jadwal pelatihan" subtitle="Minggu ini" actions={<Button size="sm" variant="secondary">Lihat semua</Button>} />
            <ListRow icon="ri-scissors-cut-line" title="Menjahit lurus dengan mesin" meta="Sen, 12 Jan · Ruang Keterampilan" trail={<StatusBadge status="dijadwalkan" />} onClick={() => {}} />
            <ListRow icon="ri-t-shirt-air-line" title="Mencuci dan melipat pakaian" meta="Rab, 14 Jan · Ruang Praktik" trail={<StatusBadge status="terlaksana" />} onClick={() => {}} />
            <ListRow lead={<Avatar name="Farhan Maulana" />} title="Farhan Maulana" meta="SLB Negeri 1 Bandung" trail={<StatusBadge status="aktif" />} />
          </Card>
        </Section>

        <Section title="Tabel" desc="Kecilkan jendela browser: di HP tabel otomatis jadi daftar kartu.">
          <Card>
            <DataTable rowKey="id" columns={[
              { key: 'nama', header: 'Nama', mobile: 'title' },
              { key: 'sekolah', header: 'Sekolah', mobile: 'meta' },
              { key: 'nilai', header: 'Nilai', align: 'right' },
              { key: 'status', header: 'Status', mobile: 'trail', render: r => <StatusBadge status={r.status} /> },
            ]} rows={[
              { id: 1, nama: 'Farhan Maulana', sekolah: 'SLB Negeri 1 Bandung', nilai: 88, status: 'terverifikasi' },
              { id: 2, nama: 'Sari Dewi', sekolah: 'SLB Negeri 1 Bandung', nilai: 76, status: 'menunggu_validasi' },
              { id: 3, nama: 'Rizky Pratama', sekolah: 'SLB Widya Bhakti', nilai: 80, status: 'perlu_unggah_ulang' },
            ]} />
          </Card>
        </Section>

        <Section title="Keadaan kosong, galat, dan memuat">
          <div className="ik-grid">
            <Card><EmptyState title="Belum ada bukti" text="Unggah foto atau video praktik siswa." action={<Button size="sm" icon="ri-upload-2-line">Unggah bukti</Button>} /></Card>
            <Card><ErrorState onRetry={() => {}} /></Card>
            <Card padded><div className="ik-stack"><Skeleton height={20} width="60%" /><Skeleton /><Skeleton /><Skeleton width="40%" /></div></Card>
          </div>
        </Section>

        <Section title="Dialog dan panel" desc="Modal untuk konfirmasi singkat. Sheet untuk detail atau form panjang (dari kanan di desktop, dari bawah di HP).">
          <div className="ik-row">
            <Button variant="secondary" onClick={() => setModal(true)}>Buka modal</Button>
            <Button variant="secondary" onClick={() => setSheet(true)}>Buka sheet</Button>
          </div>
          <Modal open={modal} onClose={() => setModal(false)} title="Nonaktifkan mitra?"
            footer={<><Button variant="ghost" onClick={() => setModal(false)}>Batal</Button><Button variant="danger" onClick={() => setModal(false)}>Nonaktifkan</Button></>}>
            Mitra yang dinonaktifkan tidak bisa dipilih untuk lowongan baru. Data dan riwayatnya tetap tersimpan.
          </Modal>
          <Sheet open={sheet} onClose={() => setSheet(false)} title="Tambah siswa" subtitle="Undangan dikirim ke orang tua."
            footer={<><Button variant="ghost" onClick={() => setSheet(false)}>Batal</Button><Button onClick={() => setSheet(false)}>Simpan</Button></>}>
            <div className="ik-stack">
              <TextField label="Nama siswa" required />
              <TextField label="NISN" required />
              <TextField label="Email orang tua" type="email" icon="ri-mail-line" />
            </div>
          </Sheet>
        </Section>
      </div>
    </div>
  )
}
