import { Badge, Card, CardBody, CardHeader, EmptyState, ListRow } from '../../../components/ui'
import { formatTanggal } from '../api'

const KEHADIRAN = { hadir: 'Hadir', izin: 'Izin', tidak_hadir: 'Tidak hadir' }

export default function KartuPortofolio({ data }) {
  const keterampilan = data.keterampilan_terverifikasi
  const lencana = (data.portofolio.lencana ?? '').split(';').map(s => s.trim()).filter(Boolean)
  const riwayat = data.riwayat_pelatihan

  return (
    <Card>
      <CardHeader title="Portofolio" subtitle={data.abk.nama} />
      <CardBody>
        <div className="ik-stack">
          <h3>Keterampilan terverifikasi</h3>
          {keterampilan.length === 0
            ? <p>Belum ada keterampilan terverifikasi.</p>
            : <div className="ik-row" style={{ flexWrap: 'wrap' }}>
              {keterampilan.map((k, i) => (
                <Badge key={i} tone="success">{k.keterampilan?.nama_keterampilan} ({k.jumlah_bukti} bukti)</Badge>
              ))}
            </div>}

          <h3>Lencana</h3>
          {lencana.length === 0
            ? <p>Belum ada lencana.</p>
            : <div className="ik-row" style={{ flexWrap: 'wrap' }}>{lencana.map(l => <Badge key={l} tone="primary">{l}</Badge>)}</div>}

          <h3>Riwayat pelatihan</h3>
          {riwayat.length === 0 && <EmptyState title="Belum ada riwayat" text="Pelatihan yang hasilnya sudah final akan tampil di sini." />}
          {riwayat.map(r => (
            <ListRow key={r.id_hasil} icon="ri-book-open-line" title={r.modul}
              meta={`${formatTanggal(r.tanggal)} · ${KEHADIRAN[r.kehadiran] ?? '-'} · Nilai: ${r.nilai_praktik ?? '-'}`} />
          ))}
        </div>
      </CardBody>
    </Card>
  )
}
