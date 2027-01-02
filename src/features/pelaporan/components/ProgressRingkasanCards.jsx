import { Badge, Card, CardBody, CardHeader, ListRow, StatCard, StatusBadge } from '../../../components/ui'
import { formatTanggal } from '../api'

function formatPerubahan(nilai) {
  if (nilai === null || nilai === undefined) return 'Belum ada pembanding'
  const num = Number(nilai)
  if (Number.isNaN(num)) return '-'
  const tanda = num > 0 ? '+' : ''
  return `${tanda}${num} dari periode sebelumnya`
}

export default function ProgressRingkasanCards({ progres, compact = false }) {
  if (!progres) return null

  const asesmen = progres.asesmen || {}
  const pelatihan = progres.pelatihan || {}
  const portofolio = progres.portofolio || {}
  const persetujuan = progres.status_persetujuan || null
  const penyaluran = progres.penyaluran_terakhir || null

  const nilaiAsesmen = asesmen.rata_rata_terakhir !== null && asesmen.rata_rata_terakhir !== undefined
    ? String(asesmen.rata_rata_terakhir)
    : '-'
  const hadirText = `${pelatihan.hadir ?? 0} / ${pelatihan.total_sesi ?? 0}`
  const nilaiPraktik = pelatihan.nilai_praktik_rata_rata !== null && pelatihan.nilai_praktik_rata_rata !== undefined
    ? String(pelatihan.nilai_praktik_rata_rata)
    : '-'
  const jumlahTerverifikasi = String(portofolio.total_terverifikasi ?? 0)
  const daftarKeterampilan = Array.isArray(portofolio.per_keterampilan) ? portofolio.per_keterampilan : []

  return (
    <div className="ik-stack">
      {compact ? (
        <Card>
          <CardHeader
            title="Ringkasan perkembangan"
            subtitle={progres.abk?.sekolah ? `${progres.abk.sekolah} · ${progres.abk.wilayah || ''}` : undefined}
          />
          <ListRow
            icon="ri-line-chart-line"
            title="Asesmen terakhir"
            meta={`${asesmen.terakhir?.periode || 'Belum ada asesmen'} · ${formatPerubahan(asesmen.perubahan_dari_periode_sebelumnya)}`}
            trail={<Badge tone="primary" plain>{nilaiAsesmen}</Badge>}
          />
          <ListRow
            icon="ri-calendar-check-line"
            title="Kehadiran pelatihan"
            meta={`Izin: ${pelatihan.izin ?? 0} · Tidak hadir: ${pelatihan.tidak_hadir ?? 0}`}
            trail={<Badge tone="info" plain>{hadirText} sesi</Badge>}
          />
          <ListRow
            icon="ri-star-smile-line"
            title="Nilai praktik rata-rata"
            meta="Nilai rata-rata dari sesi pelatihan yang dinilai"
            trail={<Badge tone="success" plain>{nilaiPraktik}</Badge>}
          />
          <ListRow
            icon="ri-award-line"
            title="Keterampilan terverifikasi"
            meta={
              daftarKeterampilan.length > 0
                ? daftarKeterampilan.map((k) => `${k.nama_keterampilan} (${k.jumlah_terverifikasi})`).join(', ')
                : 'Belum ada bukti keterampilan terverifikasi'
            }
            trail={<Badge tone="primary" plain>{jumlahTerverifikasi}</Badge>}
          />
        </Card>
      ) : (
        <div className="ik-grid">
          <StatCard
            icon="ri-line-chart-line"
            label="Asesmen terakhir"
            value={nilaiAsesmen}
            note={`${asesmen.terakhir?.periode ? `${asesmen.terakhir.periode} · ` : ''}${formatPerubahan(asesmen.perubahan_dari_periode_sebelumnya)}`}
          />
          <StatCard
            icon="ri-calendar-check-line"
            label="Kehadiran pelatihan"
            value={hadirText}
            note={`Izin: ${pelatihan.izin ?? 0} · Tidak hadir: ${pelatihan.tidak_hadir ?? 0}`}
          />
          <StatCard
            icon="ri-star-smile-line"
            label="Nilai praktik rata-rata"
            value={nilaiPraktik}
            note="Rata-rata penilaian praktik"
          />
          <StatCard
            icon="ri-award-line"
            label="Keterampilan terverifikasi"
            value={jumlahTerverifikasi}
            note={`${daftarKeterampilan.length} bidang keterampilan`}
          />
        </div>
      )}

      <Card>
        <CardHeader title="Status persetujuan & penyaluran" />
        <ListRow
          icon="ri-shield-check-line"
          title="Persetujuan orang tua"
          meta={
            persetujuan
              ? `${persetujuan.periode_mulai ? `${formatTanggal(persetujuan.periode_mulai)} – ${formatTanggal(persetujuan.periode_selesai)}` : 'Periode belum diatur'}${persetujuan.jenis_data_diizinkan?.length ? ` · Izin: ${persetujuan.jenis_data_diizinkan.join(', ')}` : ''}`
              : 'Belum ada pengajuan persetujuan'
          }
          trail={<StatusBadge status={persetujuan?.status || 'belum_diajukan'} />}
        />
        <ListRow
          icon="ri-briefcase-4-line"
          title="Penyaluran kerja terakhir"
          meta={
            penyaluran
              ? `${penyaluran.posisi || 'Posisi'} di ${penyaluran.perusahaan || 'Mitra'} · ${formatTanggal(penyaluran.tgl_kirim)}`
              : 'Belum ada riwayat penyaluran'
          }
          trail={<StatusBadge status={penyaluran?.status || 'belum_diajukan'} />}
        />
      </Card>

      {!compact && daftarKeterampilan.length > 0 && (
        <Card>
          <CardHeader title="Keterampilan terverifikasi" />
          <CardBody>
            <div className="ik-row">
              {daftarKeterampilan.map((k) => (
                <Badge key={k.id_keterampilan} tone="success" plain>
                  {k.nama_keterampilan} ({k.jumlah_terverifikasi})
                </Badge>
              ))}
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  )
}
