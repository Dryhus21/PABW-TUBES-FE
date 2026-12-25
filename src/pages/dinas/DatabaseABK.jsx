import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'

export default function DatabaseABK() {
  const [sekolahList, setSekolahList] = useState([])
  const [selectedSekolah, setSelectedSekolah] = useState('')
  const [siswa, setSiswa] = useState([])
  const [search, setSearch] = useState('')
  const [filterDis, setFilterDis] = useState('')
  const [loadingSekolah, setLoadingSekolah] = useState(true)
  const [loadingSiswa, setLoadingSiswa] = useState(false)

  useEffect(() => {
    api.get('/api/dinas/sekolah')
      .then(r => setSekolahList(r.data.data || []))
      .catch(() => {})
      .finally(() => setLoadingSekolah(false))
  }, [])

  useEffect(() => {
    if (!selectedSekolah) {
      setSiswa([])
      return
    }
    setLoadingSiswa(true)
    api.get(`/api/dinas/siswa?id_sekolah=${selectedSekolah}`)
      .then(r => setSiswa(r.data.data || []))
      .catch(() => setSiswa([]))
      .finally(() => setLoadingSiswa(false))
  }, [selectedSekolah])

  const filtered = siswa.filter(s => {
    const matchSearch = (s.nama_lengkap || '').toLowerCase().includes(search.toLowerCase())
    const matchDis = !filterDis || (s.kategori_disabilitas || '').toLowerCase().includes(filterDis.toLowerCase())
    return matchSearch && matchDis
  })

  const sekolahAktif = sekolahList.find(s => String(s.id_sekolah) === String(selectedSekolah))

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Database ABK</h1>
          <p className="page-subtitle">
            {selectedSekolah
              ? `${siswa.length} siswa terdaftar di ${sekolahAktif?.nama_sekolah || 'sekolah terpilih'}`
              : 'Pilih sekolah terlebih dahulu untuk melihat daftar anak'}
          </p>
        </div>
      </div>

      <div className="card" style={{marginBottom:'1rem'}}>
        <div className="form-group" style={{marginBottom:0, maxWidth:480}}>
          <label>Pilih Sekolah</label>
          <select className="form-control" value={selectedSekolah}
            onChange={e => { setSelectedSekolah(e.target.value); setSearch(''); setFilterDis('') }}
            disabled={loadingSekolah}>
            <option value="">{loadingSekolah ? 'Memuat daftar sekolah...' : '-- Pilih Sekolah --'}</option>
            {sekolahList.map(sk => (
              <option key={sk.id_sekolah} value={sk.id_sekolah}>
                {sk.nama_sekolah} — {sk.kota_kabupaten}
              </option>
            ))}
          </select>
        </div>
      </div>

      {!selectedSekolah ? (
        <div className="empty-state">
          <i className="ri-building-2-line" style={{fontSize:'2.75rem'}}></i>
          <p>Pilih sekolah terlebih dahulu, lalu daftar anak akan muncul di sini.</p>
        </div>
      ) : loadingSiswa ? (
        <div className="loading">Memuat data siswa...</div>
      ) : (
        <div className="card">
          <div className="card-toolbar" style={{display:'flex', gap:'0.75rem', flexWrap:'wrap'}}>
            <div className="search-box" style={{flex:1, minWidth:200}}>
              <i className="ri-search-line"></i>
              <input type="text" placeholder="Cari nama siswa..."
                value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <input className="form-control" style={{width:200}} placeholder="Filter disabilitas..."
              value={filterDis} onChange={e => setFilterDis(e.target.value)} />
          </div>

          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Nama</th>
                  <th>Kelas</th>
                  <th>Disabilitas</th>
                  <th>Guru</th>
                  <th>Sekolah</th>
                  <th>Kota</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={8} style={{textAlign:'center', padding:'2rem', color:'var(--text-light)'}}>
                    Tidak ada data siswa di sekolah ini
                  </td></tr>
                ) : (
                  filtered.map(s => (
                    <tr key={s.id_siswa}>
                      <td>
                        <div style={{display:'flex', alignItems:'center', gap:'0.5rem'}}>
                          <div className="avatar-sm">{s.nama_lengkap?.charAt(0)}</div>
                          {s.nama_lengkap}
                        </div>
                      </td>
                      <td>{s.kelas}</td>
                      <td><span className="badge badge-info">{s.kategori_disabilitas || '-'}</span></td>
                      <td>{s.nama_guru || '-'}</td>
                      <td>{s.nama_sekolah}</td>
                      <td>{s.kota_kabupaten}</td>
                      <td>
                        <span className={`badge badge-${s.status === 'aktif' ? 'success' : 'warning'}`}>{s.status}</span>
                      </td>
                      <td>
                        <Link to={`/dinas/siswa/${s.id_siswa}`} className="btn btn-sm btn-outline">
                          <i className="ri-eye-line"></i> Detail
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
