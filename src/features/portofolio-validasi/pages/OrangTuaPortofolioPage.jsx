import { useCallback, useEffect, useState } from 'react'
import {
  Badge, Card, CardBody, CardHeader, EmptyState, ErrorState, ListRow, PageHeader, SelectField, Skeleton,
} from '../../../components/ui'
import { ambilPortofolio, daftarAbk, formatTanggal, pesanError, urlBerkas } from '../api'

export default function OrangTuaPortofolioPage() {
  const [anak, setAnak] = useState(null)
  const [idAbk, setIdAbk] = useState('')
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  const muatAnak = useCallback(async () => {
    setError('')
    try {
      // Selama memakai data cadangan, saring hanya ABK yang boleh diakses orang tua ini.
      const semua = await daftarAbk()
      const cek = await Promise.allSettled(semua.map(a => ambilPortofolio(a.id_abk)))
      const gagal = cek.find(c => c.status === 'rejected' && c.reason.response?.status !== 404)
      if (gagal) throw gagal.reason
      const milik = semua.filter((_, i) => cek[i].status === 'fulfilled')
      setAnak(milik)
      setIdAbk(String(milik[0]?.id_abk ?? ''))
    } catch (err) {
      setError(pesanError(err))
    }
  }, [])
  useEffect(() => { muatAnak() }, [muatAnak])

  const muat = useCallback(() => {
    if (!idAbk) return
    setData(null); setError('')
    ambilPortofolio(idAbk).then(res => setData(res.data.data)).catch(err => setError(pesanError(err)))
  }, [idAbk])
  useEffect(muat, [muat])

  const lencana = (data?.portofolio.lencana ?? '').split(';').map(s => s.trim()).filter(Boolean)

  return (
    <>
      <PageHeader title="Portofolio anak" description="Keterampilan anak yang sudah diverifikasi." />
      <div className="ik-stack">
        {error && <ErrorState text={error} onRetry={anak ? muat : muatAnak} />}
        {!anak && !error && <Skeleton height={48} />}
        {anak?.length === 0 && <EmptyState title="Belum ada data anak" text="Hubungi guru pendamping di sekolah." />}
        {anak?.length > 0 && (
          <SelectField label="Anak" options={anak.map(a => ({ value: a.id_abk, label: a.nama }))}
            value={idAbk} onChange={e => setIdAbk(e.target.value)} />
        )}
        {idAbk && !data && !error && <Skeleton height={200} />}
        {data && (
          <>
            <Card>
              <CardHeader title="Portofolio" subtitle={data.abk.nama} />
              <CardBody>
                <div className="ik-stack">
                  {data.abk.minat && <p>Minat: {data.abk.minat}</p>}
                  {lencana.length === 0
                    ? <p>Belum ada lencana.</p>
                    : <div className="ik-row" style={{ flexWrap: 'wrap' }}>{lencana.map(l => <Badge key={l} tone="primary">{l}</Badge>)}</div>}
                </div>
              </CardBody>
            </Card>

            {data.keterampilan_terverifikasi.length === 0 && (
              <EmptyState title="Belum ada keterampilan terverifikasi" text="Keterampilan tampil setelah disetujui Disnaker." />
            )}
            {data.keterampilan_terverifikasi.map((k, i) => (
              <Card key={i}>
                <CardHeader title={k.keterampilan?.nama_keterampilan} actions={<Badge tone="success">Terverifikasi</Badge>} />
                <CardBody>
                  {k.bukti.map(b => (
                    <ListRow key={b.id_bukti} icon="ri-award-line" title={b.keterangan || 'Bukti kompetensi'}
                      meta={<>
                        {formatTanggal(b.tgl_unggah)}
                        {b.nama_file && <> · <a href={urlBerkas(b.nama_file)} target="_blank" rel="noreferrer">Lihat bukti</a></>}
                      </>} />
                  ))}
                </CardBody>
              </Card>
            ))}
          </>
        )}
      </div>
    </>
  )
}
