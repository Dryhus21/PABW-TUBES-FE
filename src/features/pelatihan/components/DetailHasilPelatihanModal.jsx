import { Alert, Badge, DetailList, Modal, StatusBadge } from '../../../components/ui'
import { formatTanggal, urlBerkas } from '../api'

const KEHADIRAN = { hadir: 'Hadir', izin: 'Izin', tidak_hadir: 'Tidak hadir' }

export default function DetailHasilPelatihanModal({ jadwal, onClose }) {
  if (!jadwal) return null
  const h = jadwal.milik
  const final = h?.status === 'final'

  return (
    <Modal
      open
      size="lg"
      onClose={onClose}
      title={jadwal.modul?.judul || 'Hasil pelatihan'}
      subtitle={formatTanggal(jadwal.tanggal)}
      footer={<Badge tone={final ? 'success' : 'warning'}>{final ? 'Hasil final' : 'Hasil draf'}</Badge>}
    >
      <div className="ik-stack">
        {!final && (
          <Alert tone="info">Hasil pelatihan belum difinalkan oleh guru. Nilai dan catatan masih dapat berubah.</Alert>
        )}
        <div className="ik-row">
          <StatusBadge status={jadwal.status} />
        </div>
        <DetailList
          items={[
            { label: 'Modul', value: jadwal.modul?.judul || '-' },
            { label: 'Tanggal', value: formatTanggal(jadwal.tanggal) },
            { label: 'Lokasi', value: jadwal.lokasi || '-' },
            { label: 'Kehadiran', value: KEHADIRAN[h?.kehadiran] || '-' },
            { label: 'Nilai praktik', value: h?.nilai_praktik ?? '-' },
            { label: 'Catatan guru', value: h?.catatan || '-' },
            {
              label: 'Dokumentasi',
              value: h?.file_dokumentasi
                ? <a href={urlBerkas(h.file_dokumentasi)} target="_blank" rel="noreferrer">Buka dokumentasi</a>
                : '-',
            },
          ]}
        />
      </div>
    </Modal>
  )
}
