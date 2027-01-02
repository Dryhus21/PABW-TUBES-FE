import { useCallback, useEffect, useState } from 'react'
import {
  Alert, Card, CardBody, CardHeader, DetailList, EmptyState, ErrorState, ListRow, Modal, PageHeader,
  Segmented, Skeleton, StatusBadge,
} from '../../../components/ui'
import { daftarAbk, daftarAsesmen, detailAsesmen } from '../api'

// Halaman orang tua: hanya melihat profil dan asesmen final anak.
export default function ProfilAnakPage() {
  const [anak, setAnak] = useState(null)
  const [pilih, setPilih] = useState(null)
  const [riwayat, setRiwayat] = useState(null)
  const [detail, setDetail] = useState(null)
  const [error, setError] = useState('')
  const [galatDetail, setGalatDetail] = useState('')

  const muatAnak = useCallback(async () => {
    setError('')
    try {
      const rows = (await daftarAbk({ per_page: 100 })).data.data.data
      setAnak(rows)
      setPilih((p) => p ?? rows[0]?.id_abk ?? null)
    } catch (err) {
      setError(err.response?.data?.message || 'Profil anak gagal dimuat.')
    }
  }, [])

  const muatRiwayat = useCallback(async () => {
    if (!pilih) return
    setRiwayat(null); setError('')
    try {
      const rows = (await daftarAsesmen(pilih)).data.data.data
      setRiwayat(rows.filter((a) => a.status === 'final'))
    } catch (err) {
      setError(err.response?.data?.message || 'Riwayat asesmen gagal dimuat.')
    }
  }, [pilih])

  useEffect(() => { muatAnak() }, [muatAnak])
  useEffect(() => { muatRiwayat() }, [muatRiwayat])

  const buka = async (id) => {
    setGalatDetail('')
    try {
      setDetail((await detailAsesmen(id)).data.data)
    } catch (err) {
      setGalatDetail(err.response?.data?.message || 'Detail asesmen gagal dimuat.')
    }
  }

  if (error) return <ErrorState text={error} onRetry={() => { muatAnak(); muatRiwayat() }} />
  if (!anak) return <Skeleton />

  const abk = anak.find((a) => a.id_abk === pilih)

  return (
    <div className="ik-stack">
      <PageHeader title="Profil anak" description="Data dan hasil asesmen dari sekolah." />

      {!abk && <EmptyState title="Belum ada data anak" text="Data akan tampil setelah didaftarkan oleh sekolah." />}

      {anak.length > 1 && (
        <Segmented label="Pilih anak" value={pilih} onChange={setPilih}
          options={anak.map((a) => ({ value: a.id_abk, label: a.nama }))} />
      )}

      {abk && <>
        <Card>
          <CardHeader title={abk.nama} subtitle={`NISN ${abk.nisn}`} actions={<StatusBadge status={abk.status_profil} />} />
          <CardBody>
            <DetailList items={[
              { label: 'Tanggal lahir', value: abk.tgl_lahir },
              { label: 'Kategori kebutuhan', value: abk.kategori_kebutuhan },
              { label: 'Minat', value: abk.minat },
              { label: 'Kemampuan awal', value: abk.kemampuan_awal },
              { label: 'Kebutuhan akomodasi', value: abk.kebutuhan_akomodasi },
              { label: 'Sekolah', value: abk.nama_sekolah },
              { label: 'Guru pendamping', value: abk.nama_guru },
            ]} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Hasil asesmen" />
          <CardBody>
            {galatDetail && <Alert tone="danger">{galatDetail}</Alert>}
            {!riwayat && <Skeleton />}
            {riwayat?.length === 0 && <EmptyState title="Belum ada asesmen" text="Hasil asesmen final akan tampil di sini." />}
            {riwayat?.map((a) => (
              <ListRow key={a.id_asesmen} title={`Periode ${a.periode}`}
                meta={[a.tgl_asesmen, a.ringkasan_capaian].filter(Boolean).join(' · ')}
                onClick={() => buka(a.id_asesmen)} />
            ))}
          </CardBody>
        </Card>
      </>}

      <Modal open={!!detail} size="lg" onClose={() => setDetail(null)} title={`Periode ${detail?.periode}`} subtitle={detail?.tgl_asesmen}>
        <div className="ik-stack">
          {detail?.detail.map((d) => (
            <ListRow key={d.id_detail} title={d.aspek}
              meta={[d.indikator, d.catatan_observasi].filter(Boolean).join(' · ')}
              trail={<b>{d.nilai} / 4</b>} />
          ))}
        </div>
      </Modal>
    </div>
  )
}
