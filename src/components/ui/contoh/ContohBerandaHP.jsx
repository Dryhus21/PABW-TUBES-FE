// CONTOH POLA HALAMAN ORANG TUA (tampilan HP). Data masih contoh.
import { Alert, Avatar, Button, Card, CardHeader, ListRow, StatusBadge } from '..'

export default function ContohBerandaHP() {
  return (
    <div className="ik-stack">
      <Card padded>
        <div className="ik-row">
          <Avatar name="Farhan Maulana" size="lg" />
          <div style={{ flex: 1 }}>
            <div className="ik-muted" style={{ fontSize: 'var(--ik-text-sm)' }}>Anak Anda</div>
            <div style={{ fontWeight: 800, fontSize: 'var(--ik-text-xl)' }}>Farhan Maulana</div>
            <div className="ik-muted" style={{ fontSize: 'var(--ik-text-sm)' }}>SLB Negeri 1 Bandung</div>
          </div>
        </div>
      </Card>

      <Alert tone="warning" title="Perlu persetujuan Anda">Sekolah meminta izin memakai data Sari untuk pencocokan kerja.</Alert>
      <Button block icon="ri-shield-check-line">Tinjau permintaan</Button>

      <Card>
        <CardHeader title="Perkembangan terbaru" />
        <ListRow icon="ri-award-line" title="Menjahit lurus terverifikasi" meta="16 Des 2026" trail={<StatusBadge status="terverifikasi" />} />
        <ListRow icon="ri-calendar-check-line" title="Pelatihan menjahit" meta="Hadir · nilai 88" trail={<StatusBadge status="selesai" />} />
        <ListRow icon="ri-briefcase-4-line" title="Disalurkan ke CV Bandung Konveksi" meta="23 Des 2026" trail={<StatusBadge status="menunggu_keputusan" />} />
      </Card>

      <Card>
        <CardHeader title="Latihan di rumah" subtitle="Dari Bu Dita Rahayu" />
        <ListRow icon="ri-book-2-line" title="Latihan menjahit 20 menit" meta="Batas 10 Jan 2027" onClick={() => {}} />
      </Card>
    </div>
  )
}
