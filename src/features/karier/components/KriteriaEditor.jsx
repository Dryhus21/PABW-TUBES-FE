import { useEffect, useState } from 'react'
import {
  Alert, Button, Card, CardBody, CardHeader, EmptyState, IconButton, TextField,
} from '../ui'
import { simpanKriteria } from '../api'
import { ambilError } from '../utils'

const KRITERIA_BAWAAN = [
  { nama_kriteria: 'Kesesuaian keterampilan', bobot: '0.6' },
  { nama_kriteria: 'Kesesuaian minat', bobot: '0.1' },
  { nama_kriteria: 'Jarak lokasi', bobot: '0.2' },
  { nama_kriteria: 'Kesesuaian akomodasi', bobot: '0.1' },
]

function siapkanBaris(initialKriteria) {
  if (initialKriteria?.length) {
    return initialKriteria.map((item) => ({
      nama_kriteria: item.nama_kriteria || '',
      bobot: String(item.bobot ?? ''),
    }))
  }
  return KRITERIA_BAWAAN.map((item) => ({ ...item }))
}

export default function KriteriaEditor({ lowonganId, initialKriteria = [], onSaved }) {
  const [rows, setRows] = useState(() => siapkanBaris(initialKriteria))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  useEffect(() => {
    setRows(siapkanBaris(initialKriteria))
  }, [initialKriteria])

  const total = rows.reduce((jumlah, item) => jumlah + (Number(item.bobot) || 0), 0)
  const totalValid = Math.abs(total - 1) < 0.0001
  const namaValid = rows.length > 0 && rows.every((item) => item.nama_kriteria.trim() !== '')
  const bisaSimpan = totalValid && namaValid

  const ubah = (index, key, value) => {
    setRows((prev) => prev.map((item, i) => (i === index ? { ...item, [key]: value } : item)))
  }

  const tambah = () => {
    setRows((prev) => [...prev, { nama_kriteria: '', bobot: '0' }])
  }

  const hapus = (index) => {
    setRows((prev) => prev.filter((_, i) => i !== index))
  }

  const simpan = async () => {
    if (!bisaSimpan) return
    setSaving(true)
    setError(null)
    setSuccess(null)

    try {
      await simpanKriteria(lowonganId, rows.map((item) => ({
        nama_kriteria: item.nama_kriteria.trim(),
        bobot: Number(item.bobot),
      })))
      setSuccess('Kriteria matching berhasil disimpan.')
      onSaved?.()
    } catch (err) {
      setError(ambilError(err).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card>
      <CardHeader
        title="Kriteria matching"
        subtitle="Total bobot seluruh kriteria harus 1.0."
        actions={<Button variant="secondary" icon="ri-add-line" onClick={tambah}>Tambah kriteria</Button>}
      />
      <CardBody>
        <div className="ik-stack">
          {success && <Alert tone="success">{success}</Alert>}
          {error && <Alert tone="danger">{error}</Alert>}

          {rows.length === 0 ? (
            <EmptyState
              icon="ri-scales-3-line"
              title="Belum ada kriteria"
              text="Tambahkan kriteria dan bobotnya, lalu simpan."
            />
          ) : (
            <div className="ik-stack">
              {rows.map((item, index) => (
                <div
                  key={index}
                  className="ik-row"
                  style={{ alignItems: 'flex-end', gap: 'var(--ik-space-3)' }}
                >
                  <div style={{ flex: '1 1 240px' }}>
                    <TextField
                      label={`Nama kriteria ${index + 1}`}
                      required
                      value={item.nama_kriteria}
                      onChange={(e) => ubah(index, 'nama_kriteria', e.target.value)}
                      placeholder="Contoh: Kesesuaian keterampilan"
                    />
                  </div>
                  <div style={{ flex: '0 1 140px' }}>
                    <TextField
                      label="Bobot"
                      type="number"
                      step="0.01"
                      min="0"
                      max="1"
                      required
                      value={item.bobot}
                      onChange={(e) => ubah(index, 'bobot', e.target.value)}
                    />
                  </div>
                  <IconButton
                    icon="ri-delete-bin-line"
                    label={`Hapus kriteria ${index + 1}`}
                    outline
                    onClick={() => hapus(index)}
                  />
                </div>
              ))}
            </div>
          )}

          <Alert tone={totalValid ? 'info' : 'warning'}>
            Total bobot saat ini: <b>{total.toFixed(2)}</b>
            {!totalValid && ' — total harus 1.0 agar kriteria dapat disimpan.'}
            {totalValid && !namaValid && ' — lengkapi nama setiap kriteria.'}
          </Alert>

          <div className="ik-row" style={{ justifyContent: 'flex-end' }}>
            <Button icon="ri-save-line" loading={saving} disabled={!bisaSimpan} onClick={simpan}>
              Simpan kriteria
            </Button>
          </div>
        </div>
      </CardBody>
    </Card>
  )
}
