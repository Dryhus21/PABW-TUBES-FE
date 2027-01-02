import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Alert, Button, Card, CardBody, CardHeader, DetailList, ErrorState, Modal, PageHeader, Segmented,
  Skeleton, StatusBadge, TextArea,
} from '../../../components/ui'
import { ambilValidasi, formatTanggal, pesanError, putuskanValidasi, urlBerkas } from '../api'
import PratinjauBukti from '../components/PratinjauBukti'

const KEPUTUSAN = [
  { value: 'terverifikasi', label: 'Terverifikasi' },
  { value: 'perlu_perbaikan', label: 'Perlu perbaikan' },
  { value: 'perlu_unggah_ulang', label: 'Perlu unggah ulang' },
  { value: 'ditolak', label: 'Ditolak' },
]

// Alamat dari backend bergantung APP_URL, jadi disusun ulang memakai alamat API.
const alamat = url => url && urlBerkas(url.split('/storage/')[1])

export default function DetailValidasiPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [gagalMuat, setGagalMuat] = useState('')
  const [keputusan, setKeputusan] = useState('')
  const [catatan, setCatatan] = useState('')
  const [errors, setErrors] = useState({})
  const [pesan, setPesan] = useState('')
  const [konfirmasi, setKonfirmasi] = useState(false)
  const [menyimpan, setMenyimpan] = useState(false)

  const muat = useCallback(() => {
    setGagalMuat('')
    ambilValidasi(id).then(res => setData(res.data.data)).catch(err => setGagalMuat(pesanError(err)))
  }, [id])
  useEffect(muat, [muat])

  const periksa = () => {
    if (!keputusan) return setPesan('Pilih keputusan dulu.')
    if (keputusan !== 'terverifikasi' && !catatan.trim()) return setErrors({ catatan: ['Catatan wajib diisi bila keputusan bukan terverifikasi.'] })
    setErrors({}); setPesan(''); setKonfirmasi(true)
  }

  const simpan = async () => {
    setKonfirmasi(false); setMenyimpan(true)
    try {
      const res = await putuskanValidasi(id, { keputusan, catatan: catatan.trim() || null })
      navigate('/dinas/portofolio-validasi', { state: { sukses: res.data.message } })
    } catch (err) {
      setErrors(err.response?.data?.errors ?? {})
      setPesan(pesanError(err))
      setMenyimpan(false)
    }
  }

  const { permintaan, bukti, abk, asesmen_terakhir: asesmen, hasil_pelatihan: hasil } = data ?? {}

  return (
    <>
      <PageHeader
        title="Detail pengajuan"
        description="Periksa bukti, lalu tentukan keputusan."
        onBack={() => navigate('/dinas/portofolio-validasi')}
        breadcrumbs={[{ label: 'Validasi kompetensi', to: '/dinas/portofolio-validasi' }, { label: 'Detail' }]}
      />
      <div className="ik-stack">
        {gagalMuat && <ErrorState text={gagalMuat} onRetry={muat} />}
        {!data && !gagalMuat && <Skeleton height={240} />}
        {data && (
          <>
            {/* Dua kolom di desktop, satu kolom di layar sempit. */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(360px, 100%), 1fr))', gap: 'var(--ik-space-4)', alignItems: 'start' }}>
              <Card>
                <CardHeader title="Bukti" actions={<StatusBadge status={permintaan.status} />} />
                <CardBody>
                  <div className="ik-stack">
                    <PratinjauBukti url={alamat(bukti?.url_berkas)} tipe={bukti?.tipe_file} />
                    <DetailList items={[
                      { label: 'Keterampilan', value: bukti?.keterampilan?.nama_keterampilan },
                      { label: 'Keterangan', value: bukti?.keterangan },
                      { label: 'Guru', value: bukti?.guru?.nama },
                      { label: 'Diajukan', value: formatTanggal(permintaan.tgl_pengajuan) },
                    ]} />
                  </div>
                </CardBody>
              </Card>

              <div className="ik-stack">
                <Card>
                  <CardHeader title="Profil ABK" />
                  <CardBody>
                    <DetailList items={[
                      { label: 'Nama', value: abk?.nama },
                      { label: 'NISN', value: abk?.nisn },
                      { label: 'Sekolah', value: abk?.sekolah?.nama_sekolah },
                      { label: 'Kebutuhan', value: abk?.kategori_kebutuhan },
                      { label: 'Minat', value: abk?.minat },
                      { label: 'Kemampuan awal', value: abk?.kemampuan_awal },
                      { label: 'Akomodasi', value: abk?.kebutuhan_akomodasi },
                    ]} />
                  </CardBody>
                </Card>
                <Card>
                  <CardHeader title="Asesmen final terakhir" />
                  <CardBody>
                    {!asesmen ? <p>Belum ada asesmen final.</p> : (
                      <DetailList items={[
                        { label: 'Periode', value: asesmen.periode },
                        { label: 'Tanggal', value: formatTanggal(asesmen.tgl_asesmen) },
                        { label: 'Ringkasan', value: asesmen.ringkasan_capaian },
                        ...(asesmen.detail ?? []).map(d => ({ label: d.rubrik?.aspek ?? 'Aspek', value: d.nilai })),
                      ].map((item, i) => ({ ...item, label: i > 2 ? `Nilai ${i - 2}: ${item.label}` : item.label }))} />
                    )}
                  </CardBody>
                </Card>
                <Card>
                  <CardHeader title="Hasil pelatihan terkait" />
                  <CardBody>
                    {!hasil ? <p>Bukti ini tidak terkait hasil pelatihan.</p> : (
                      <DetailList items={[
                        { label: 'Modul', value: hasil.jadwal?.modul?.judul },
                        { label: 'Tanggal', value: formatTanggal(hasil.jadwal?.tanggal) },
                        { label: 'Nilai praktik', value: hasil.nilai_praktik },
                        { label: 'Catatan', value: hasil.catatan },
                      ]} />
                    )}
                  </CardBody>
                </Card>
              </div>
            </div>

            <Card padded>
              <div className="ik-stack">
                {pesan && <Alert tone="danger">{pesan}</Alert>}
                {permintaan.status !== 'menunggu_validasi' ? (
                  <DetailList items={[
                    { label: 'Keputusan', value: <StatusBadge status={permintaan.status} /> },
                    { label: 'Catatan', value: permintaan.catatan },
                    { label: 'Diputuskan', value: formatTanggal(permintaan.tgl_keputusan) },
                    { label: 'Oleh', value: permintaan.disnaker?.nama },
                  ]} />
                ) : (
                  <>
                    <Segmented label="Keputusan" options={KEPUTUSAN} value={keputusan} onChange={v => { setKeputusan(v); setErrors({}); setPesan('') }} />
                    <TextArea label="Catatan" required={!!keputusan && keputusan !== 'terverifikasi'} maxLength={2000}
                      value={catatan} onChange={e => setCatatan(e.target.value)} error={errors.catatan?.[0]} />
                    <div><Button icon="ri-check-line" loading={menyimpan} onClick={periksa}>Simpan keputusan</Button></div>
                  </>
                )}
              </div>
            </Card>
          </>
        )}
      </div>

      <Modal open={konfirmasi} onClose={() => setKonfirmasi(false)} title="Simpan keputusan?"
        footer={<>
          <Button variant="ghost" onClick={() => setKonfirmasi(false)}>Batal</Button>
          <Button onClick={simpan}>Ya, simpan</Button>
        </>}>
        Keputusan “{KEPUTUSAN.find(k => k.value === keputusan)?.label}” tidak bisa diubah setelah disimpan.
      </Modal>
    </>
  )
}
