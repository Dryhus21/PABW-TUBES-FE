import { useEffect, useState } from 'react'
import {
  Alert, Badge, Button, Card, CardBody, CardHeader, DataTable, EmptyState, ErrorState,
  ListRow, Modal, Skeleton, StatusBadge,
} from '../ui'
import {
  batalkanShortlist, daftarKandidat, daftarShortlist, tambahShortlist,
} from '../api'
import { ambilError } from '../utils'

export default function KandidatShortlist({ lowonganId }) {
  const [kandidat, setKandidat] = useState([])
  const [kandidatLoading, setKandidatLoading] = useState(true)
  const [kandidatError, setKandidatError] = useState(null)

  const [shortlist, setShortlist] = useState([])
  const [shortlistLoading, setShortlistLoading] = useState(true)
  const [shortlistError, setShortlistError] = useState(null)

  const [success, setSuccess] = useState(null)
  const [actionError, setActionError] = useState(null)
  const [shortlistLoadingId, setShortlistLoadingId] = useState(null)

  const [batalTarget, setBatalTarget] = useState(null)
  const [batalError, setBatalError] = useState(null)
  const [batalLoading, setBatalLoading] = useState(false)

  const muatKandidat = async () => {
    setKandidatLoading(true)
    setKandidatError(null)
    try {
      const res = await daftarKandidat(lowonganId, { per_page: 100 })
      const data = res.data.data
      setKandidat(Array.isArray(data) ? data : data?.data || [])
    } catch (err) {
      setKandidatError(ambilError(err).message)
    } finally {
      setKandidatLoading(false)
    }
  }

  const muatShortlist = async () => {
    setShortlistLoading(true)
    setShortlistError(null)
    try {
      const res = await daftarShortlist(lowonganId, { per_page: 100 })
      const data = res.data.data
      setShortlist(Array.isArray(data) ? data : data?.data || [])
    } catch (err) {
      setShortlistError(ambilError(err).message)
    } finally {
      setShortlistLoading(false)
    }
  }

  useEffect(() => {
    muatKandidat()
    muatShortlist()
  }, [lowonganId])

  const shortlistUntuk = (idAbk) => shortlist.find((item) => item.id_abk === idAbk && item.status !== 'dibatalkan')

  const masukkan = async (row) => {
    setShortlistLoadingId(row.id_abk)
    setSuccess(null)
    setActionError(null)

    try {
      await tambahShortlist(lowonganId, row.id_abk)
      setSuccess(`${row.nama} berhasil dimasukkan ke shortlist.`)
      await muatShortlist()
    } catch (err) {
      setActionError(ambilError(err).message)
    } finally {
      setShortlistLoadingId(null)
    }
  }

  const mintaBatalkan = (item) => {
    setBatalTarget(item)
    setBatalError(null)
  }

  const batalkan = async () => {
    if (!batalTarget) return
    setBatalLoading(true)
    setBatalError(null)

    try {
      await batalkanShortlist(lowonganId, batalTarget.id_abk)
      setSuccess(`${batalTarget.abk?.nama || 'Kandidat'} dibatalkan dari shortlist.`)
      setBatalTarget(null)
      await muatShortlist()
    } catch (err) {
      setBatalError(ambilError(err).message)
    } finally {
      setBatalLoading(false)
    }
  }

  const kolomKandidat = [
    {
      key: 'nama',
      header: 'Nama',
      mobile: 'title',
      render: (r) => (
        <div>
          <b>{r.nama}</b>
          <div className="ik-muted" style={{ fontSize: 'var(--ik-text-xs)' }}>{r.nisn}</div>
        </div>
      ),
    },
    { key: 'sekolah', header: 'Sekolah', mobile: 'meta', render: (r) => r.sekolah || '-' },
    {
      key: 'skor',
      header: 'Skor',
      align: 'right',
      mobile: 'meta',
      render: (r) => r.skor === null || r.skor === undefined ? '-' : <b>{r.skor}</b>,
    },
    {
      key: 'alasan',
      header: 'Alasan',
      mobile: 'meta',
      render: (r) => (
        <span
          title={r.alasan || ''}
          style={{
            display: 'inline-block',
            maxWidth: 280,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            verticalAlign: 'bottom',
          }}
        >
          {r.alasan || '-'}
        </span>
      ),
    },
    {
      key: 'data_lengkap',
      header: 'Data lengkap',
      mobile: 'meta',
      render: (r) => (
        <Badge tone={r.data_lengkap ? 'success' : 'warning'}>
          {r.data_lengkap ? 'Lengkap' : 'Belum lengkap'}
        </Badge>
      ),
    },
    {
      key: 'aksi',
      header: 'Aksi',
      mobile: 'trail',
      render: (r) => {
        const terdaftar = shortlistUntuk(r.id_abk)
        if (terdaftar) {
          return (
            <Button variant="secondary" size="sm" disabled>
              {terdaftar.status === 'disalurkan' ? 'Sudah disalurkan' : 'Sudah di shortlist'}
            </Button>
          )
        }
        return (
          <Button
            variant="primary"
            size="sm"
            icon="ri-add-line"
            loading={shortlistLoadingId === r.id_abk}
            onClick={() => masukkan(r)}
          >
            Masukkan shortlist
          </Button>
        )
      },
    },
  ]

  return (
    <div className="ik-stack">
      {success && <Alert tone="success">{success}</Alert>}
      {actionError && <Alert tone="danger">{actionError}</Alert>}

      <Card>
        <CardHeader
          title="Kandidat"
          subtitle="Kandidat ABK aktif dengan persetujuan disetujui, diurutkan dari skor tertinggi."
        />
        <DataTable
          columns={kolomKandidat}
          rows={kandidat}
          rowKey="id_abk"
          loading={kandidatLoading}
          error={kandidatError}
          onRetry={muatKandidat}
          caption="Kandidat hasil matching"
          empty={(
            <EmptyState
              icon="ri-user-search-line"
              title="Belum ada kandidat"
              text="Kandidat muncul setelah ada ABK aktif dengan persetujuan yang masih berlaku."
            />
          )}
        />
      </Card>

      <Card>
        <CardHeader
          title="Shortlist"
          subtitle="Kandidat terpilih untuk lowongan ini."
        />
        <CardBody>
          {shortlistLoading && (
            <div className="ik-stack">
              {[1, 2, 3].map((item) => <Skeleton key={item} height={48} />)}
            </div>
          )}
          {!shortlistLoading && shortlistError && (
            <ErrorState text={shortlistError} onRetry={muatShortlist} />
          )}
          {!shortlistLoading && !shortlistError && shortlist.length === 0 && (
            <EmptyState
              icon="ri-list-check"
              title="Shortlist masih kosong"
              text="Masukkan kandidat dari tabel kandidat di atas."
            />
          )}
          {!shortlistLoading && !shortlistError && shortlist.length > 0 && (
            <div className="ik-stack">
              {shortlist.map((item) => (
                <ListRow
                  key={item.id_shortlist}
                  icon="ri-user-line"
                  title={item.abk?.nama || 'ABK'}
                  meta={`NISN: ${item.abk?.nisn || '-'}`}
                  trail={(
                    <div className="ik-row" style={{ gap: 'var(--ik-space-2)' }}>
                      <StatusBadge status={item.status} />
                      {item.status === 'dipilih' && (
                        <Button
                          variant="danger"
                          size="sm"
                          icon="ri-close-line"
                          onClick={() => mintaBatalkan(item)}
                        >
                          Batalkan
                        </Button>
                      )}
                    </div>
                  )}
                />
              ))}
            </div>
          )}
        </CardBody>
      </Card>

      <Modal
        open={!!batalTarget}
        onClose={() => { if (!batalLoading) setBatalTarget(null) }}
        title="Batalkan shortlist?"
        footer={(
          <>
            <Button variant="ghost" onClick={() => setBatalTarget(null)} disabled={batalLoading}>Batal</Button>
            <Button variant="danger" loading={batalLoading} onClick={batalkan}>Ya, batalkan</Button>
          </>
        )}
      >
        <div className="ik-stack">
          {batalError && <Alert tone="danger">{batalError}</Alert>}
          <p>
            Kandidat <b>{batalTarget?.abk?.nama || 'ABK'}</b> akan dibatalkan dari shortlist. Status shortlist
            menjadi dibatalkan dan tidak dihapus permanen.
          </p>
        </div>
      </Modal>
    </div>
  )
}
