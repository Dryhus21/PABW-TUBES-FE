import { useCallback, useEffect, useState } from 'react'
import {
  Button, Card, CardBody, CardHeader, EmptyState, ErrorState, ListRow, PageHeader,
  SelectField, Skeleton, StatusBadge,
} from '../../../components/ui'
import { daftarAbk, daftarModulOrtu, formatTanggal, pesanError } from '../api'
import CatatanLatihanModal from '../components/CatatanLatihanModal'

export default function OrangTuaPanduanLatihanPage() {
  const [anak, setAnak] = useState(null)
  const [idAbk, setIdAbk] = useState('')
  const [daftar, setDaftar] = useState(null)
  const [error, setError] = useState('')
  const [dipilih, setDipilih] = useState(null)

  const muatAnak = useCallback(async () => {
    setError('')
    try {
      const list = await daftarAbk()
      setAnak(list)
      setIdAbk(String(list[0]?.id_abk ?? ''))
    } catch (err) {
      setError(pesanError(err))
    }
  }, [])
  useEffect(() => { muatAnak() }, [muatAnak])

  const muat = useCallback(async () => {
    if (!idAbk) return
    setDaftar(null); setError('')
    try {
      const res = await daftarModulOrtu(idAbk)
      setDaftar(res.data.data)
    } catch (err) {
      setError(pesanError(err))
    }
  }, [idAbk])
  useEffect(() => { muat() }, [muat])

  const aktif = daftar?.filter((item) => item.status === 'aktif') ?? []
  const riwayat = daftar?.filter((item) => item.status !== 'aktif') ?? []

  return (
    <div className="ik-stack">
      <PageHeader
        title="Panduan Latihan"
        description="Panduan latihan di rumah dari guru dan catatan latihan anak."
      />

      {error && <ErrorState text={error} onRetry={anak ? muat : muatAnak} />}
      {!anak && !error && <Skeleton height={48} />}
      {anak?.length === 0 && <EmptyState title="Belum ada data anak" text="Hubungi guru pendamping di sekolah." />}
      {anak?.length > 0 && (
        <SelectField
          label="Anak"
          options={anak.map(a => ({ value: a.id_abk, label: a.nama }))}
          value={idAbk}
          onChange={e => setIdAbk(e.target.value)}
        />
      )}

      {idAbk && !daftar && !error && <Skeleton height={160} />}

      {daftar && (
        <>
          <Card>
            <CardHeader title="Panduan aktif" subtitle="Panduan yang dapat dikerjakan di rumah." />
            <CardBody>
              {aktif.length === 0 && (
                <EmptyState title="Belum ada panduan aktif" text="Panduan dari guru akan tampil di sini." />
              )}
              {aktif.map(p => (
                <ListRow
                  key={p.id_modul_ortu}
                  icon="ri-home-heart-line"
                  title={p.judul}
                  meta={`Tenggat: ${formatTanggal(p.deadline)} · ${p.jumlah_log} catatan`}
                  trail={<Button size="sm" icon="ri-edit-line" onClick={() => setDipilih(p)}>Tulis catatan</Button>}
                />
              ))}
            </CardBody>
          </Card>

          {riwayat.length > 0 && (
            <Card>
              <CardHeader title="Riwayat panduan" subtitle="Panduan yang sudah selesai atau dibatalkan." />
              <CardBody>
                {riwayat.map(p => (
                  <ListRow
                    key={p.id_modul_ortu}
                    icon="ri-history-line"
                    title={p.judul}
                    meta={`Tenggat: ${formatTanggal(p.deadline)} · ${p.jumlah_log} catatan`}
                    trail={<StatusBadge status={p.status} />}
                  />
                ))}
              </CardBody>
            </Card>
          )}
        </>
      )}

      {dipilih && (
        <CatatanLatihanModal
          panduan={dipilih}
          onClose={() => setDipilih(null)}
          onTersimpan={muat}
        />
      )}
    </div>
  )
}
