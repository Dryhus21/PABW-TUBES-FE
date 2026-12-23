import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'

export default function DatabaseABK() {
  const [siswa, setSiswa]   = useState([])
  const [search, setSearch] = useState('')
  const [filterKota, setFilterKota]   = useState('')
  const [filterDis, setFilterDis]     = useState('')
  const [kotaList, setKotaList]       = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/api/dinas/siswa').then(r => {
      const list = r.data.data || []
      setSiswa(list)
      setKotaList([...new Set(list.map(s => s.kota_kabupaten).filter(Boolean))])
    }).finally(() => setLoading(false))
  }, [])

  const filtered = siswa.filter(s => {
    const matchSearch = s.nama_lengkap.toLowerCase().includes(search.toLowerCase())
    const matchKota   = !filterKota || s.kota_kabupaten === filterKota
    const matchDis    = !filterDis  || (s.kategori_disabilitas || '').toLowerCase().includes(filterDis.toLowerCase())
    return matchSearch && matchKota && matchDis
  })

  if (loading) return <div className="loading">Memuat...</div>

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Database ABK</h1>
          <p className="page-subtitle">{siswa.length} siswa terdaftar</p>
        </div>
      </div>

      <div className="card">
        <div className="card-toolbar" style={{display:'flex', gap:'0.75rem', flexWrap:'wrap'}}>
          <div className="search-box" style={{flex:1, minWidth:200}}>
            <i className="ri-search-line"></i>
            <input type="text" placeholder="Cari nama siswa..."
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="form-control" style={{width:'auto'}} value={filterKota} onChange={e => setFilterKota(e.target.value)}>
            <option value="">Semua Kota</option>
            {kotaList.map(k => <option key={k} value={k}>{k}</option>)}
          </select>
          <input className="form-control" style={{width:180}} placeholder="Filter disabilitas..."
            value={filterDis} onChange={e => setFilterDis(e.target.value)} />
        </div>

        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Nama</th>
                <th>Kelas</th>
                <th>Disabilitas</th>
                <th>Sekolah</th>
                <th>Kota</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={7} style={{textAlign:'center', padding:'2rem', color:'var(--text-light)'}}>Tidak ada data</td></tr>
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
    </div>
  )
}
