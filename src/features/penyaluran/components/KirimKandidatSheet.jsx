import { useEffect, useState } from 'react'
import {
  Alert, Button, EmptyState, ErrorState, ListRow, Modal, SelectField, Skeleton, StatusBadge,
} from '../ui'
import { daftarLowonganDiterbitkan, daftarShortlistLowongan, kirimPenyaluran } from '../api'
import { ambilError } from '../utils'

export default function KirimKandidatSheet({ open, onClose, onSent }) {
  const [lowongan, setLowongan] = useState([])
  const [lowonganLoading, setLowonganLoading] = useState(false)
  const [lowonganError, setLowonganError] = useState(null)
  const [selectedLowongan, setSelectedLowongan] = useState('')

  const [shortlist, setShortlist] = useState([])
  const [shortlistLoading, setShortlistLoading] = useState(false)
  const [shortlistError, setShortlistError] = useState(null)
  const [shortlistReload, setShortlistReload] = useState(0)
  const [selectedIds, setSelectedIds] = useState([])

  const [sending, setSending] = useState(false)
  const [error, setError] = useState(null)

  const muatLowongan = async () => {
    setLowonganLoading(true)
    setLowonganError(null)
    try {
      const res = await daftarLowonganDiterbitkan({ per_page: 100 })
      const data = res.data.data
      setLowongan(Array.isArray(data) ? data : data?.data || [])
    } catch (err) {
      setLowonganError(ambilError(err).message)
    } finally {
      setLowonganLoading(false)
    }
  }

  useEffect(() => {
    if (!open) return
    setSelectedLowongan('')
    setShortlist([])
    setSelectedIds([])
    setError(null)
    muatLowongan()
  }, [open])

  useEffect(() => {
    if (!selectedLowongan) {
      setShortlist([])
      setSelectedIds([])
      return
    }

    let aktif = true
    setShortlistLoading(true)
    setShortlistError(null)
    setSelectedIds([])

    daftarShortlistLowongan(selectedLowongan, { per_page: 100 })
      .then((res) => {
        if (!aktif) return
        const data = res.data.data
        const daftar = Array.isArray(data) ? data : data?.data || []
        setShortlist(daftar.filter((item) => item.status === 'dipilih'))
      })
      .catch((err) => {
        if (!aktif) return
        setShortlistError(ambilError(err).message)
      })
      .finally(() => {
        if (aktif) setShortlistLoading(false)
      })

    return () => { aktif = false }
  }, [selectedLowongan, shortlistReload])

  const toggle = (idShortlist) => {
    setSelectedIds((prev) => prev.includes(idShortlist)
      ? prev.filter((id) => id !== idShortlist)
      : [...prev, idShortlist])
  }

  const kirim = async () => {
    if (selectedIds.length === 0) return
    setSending(true)
    setError(null)
    try {
      await kirimPenyaluran(selectedIds)
      onSent('Kandidat berhasil dikirim ke mitra.')
      onClose()
    } catch (err) {
      setError(ambilError(err).message)
    } finally {
      setSending(false)
    }
  }

  const opsiLowongan = lowongan.map((item) => ({
    value: String(item.id_lowongan),
    label: `${item.posisi} — ${item.mitra?.nama_perusahaan || '-'} (sisa kuota ${item.sisa_kuota}/${item.kuota})`,
  }))

  return (
    <Modal
      open={open}
      size="lg"
      onClose={onClose}
      title="Salurkan kandidat"
      subtitle="Pilih lowongan diterbitkan, lalu centang shortlist berstatus dipilih."
      footer={(
        <>
          <Button variant="ghost" onClick={onClose} disabled={sending}>Batal</Button>
          <Button
            icon="ri-send-plane-line"
            loading={sending}
            disabled={selectedIds.length === 0 || shortlistLoading}
            onClick={kirim}
          >
            Kirim
          </Button>
        </>
      )}
    >
      <div className="ik-stack">
        {error && <Alert tone="danger">{error}</Alert>}

        {lowonganLoading && <Skeleton height={48} />}
        {!lowonganLoading && lowonganError && (
          <ErrorState text={lowonganError} onRetry={muatLowongan} />
        )}
        {!lowonganLoading && !lowonganError && lowongan.length === 0 && (
          <EmptyState
            icon="ri-briefcase-4-line"
            title="Belum ada lowongan diterbitkan"
            text="Terbitkan lowongan dari modul Karier terlebih dahulu."
          />
        )}
        {!lowonganLoading && !lowonganError && lowongan.length > 0 && (
          <SelectField
            label="Lowongan"
            required
            placeholder="Pilih lowongan"
            options={opsiLowongan}
            value={selectedLowongan}
            onChange={(e) => setSelectedLowongan(e.target.value)}
          />
        )}

        {selectedLowongan && (
          <div className="ik-stack">
            <Alert tone="info">Centang kandidat shortlist yang akan dikirim ke mitra.</Alert>

            {shortlistLoading && (
              <div className="ik-stack">
                {[1, 2, 3].map((item) => <Skeleton key={item} height={44} />)}
              </div>
            )}
            {!shortlistLoading && shortlistError && (
              <ErrorState text={shortlistError} onRetry={() => setShortlistReload((v) => v + 1)} />
            )}
            {!shortlistLoading && !shortlistError && shortlist.length === 0 && (
              <EmptyState
                icon="ri-list-check"
                title="Belum ada shortlist berstatus dipilih"
                text="Tambahkan kandidat ke shortlist dari halaman detail lowongan Karier."
              />
            )}
            {!shortlistLoading && !shortlistError && shortlist.length > 0 && (
              <div className="ik-stack">
                {shortlist.map((item) => (
                  <ListRow
                    key={item.id_shortlist}
                    lead={(
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(item.id_shortlist)}
                        onChange={() => toggle(item.id_shortlist)}
                        aria-label={`Pilih ${item.abk?.nama || 'ABK'}`}
                      />
                    )}
                    title={item.abk?.nama || 'ABK'}
                    meta={`NISN: ${item.abk?.nisn || '-'}`}
                    trail={<StatusBadge status={item.status} />}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  )
}
