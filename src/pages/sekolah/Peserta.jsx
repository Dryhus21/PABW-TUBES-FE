import { useEffect, useState } from 'react'
import api from '../../services/api'

export default function SekolahPeserta() {
  const [list, setList] = useState([])
  const [ortuList, setOrtuList] = useState([])
  const [form, setForm] = useState({ jenis_kelamin: 'L' })
  const [show, setShow] = useState(false)
  const [msg, setMsg] = useState('')

  const load = () => api.get('/api/sekolah/peserta').then(r => setList(r.data.data))
  useEffect(() => {
    load()
    api.get('/api/sekolah/orangtua_list').then(r => setOrtuList(r.data.data)).catch(() => {})
  }, [])

  const set = (k) => (e) => setForm({...form, [k]: e.target.value})

  const submit = async (e) => {
    e.preventDefault()
    try {
      await api.post('/api/sekolah/peserta', form)
      setMsg('Peserta ditambahkan'); setShow(false); setForm({jenis_kelamin:'L'}); load()
    } catch (err) {
      setMsg(err.response?.data?.message || 'Gagal menambahkan')
    }
  }

  const del = async (id) => {
    if (!confirm('Hapus peserta?')) return
    await api.delete(`/api/sekolah/peserta_detail/${id}`)
    load()
  }

  return (
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:8}}>
        <h1 className="page-title" style={{margin:0}}>Data Peserta</h1>
        <button className="btn btn-primary" onClick={() => setShow(!show)}>
          <i className="ri-add-line"></i> Tambah Peserta
        </button>
      </div>
      <p className="page-subtitle">Kelola data remaja ABK di sekolahmu</p>

      {msg && <div className="alert alert-success">{msg}</div>}

      {show && (
        <div className="card" style={{marginBottom:16}}>
          <h3 style={{marginBottom:12}}>Tambah Peserta Baru</h3>
          <form onSubmit={submit}>
            <div className="grid grid-2">
              <div className="form-group"><label>Nama Depan</label><input className="form-control" required onChange={set('nama_depan')} /></div>
              <div className="form-group"><label>Nama Belakang</label><input className="form-control" required onChange={set('nama_belakang')} /></div>
              <div className="form-group"><label>Tanggal Lahir</label><input type="date" className="form-control" required onChange={set('tanggal_lahir')} /></div>
              <div className="form-group"><label>Jenis Kelamin</label>
                <select className="form-control" onChange={set('jenis_kelamin')}>
                  <option value="L">Laki-laki</option><option value="P">Perempuan</option>
                </select>
              </div>
              <div className="form-group" style={{gridColumn:'1/-1'}}>
                <label>Orang Tua / Wali</label>
                <select className="form-control" required onChange={set('id_orangtua')} defaultValue="">
                  <option value="" disabled>-- pilih orang tua --</option>
                  {ortuList.map(o => <option key={o.id_orangtua} value={o.id_orangtua}>{o.nama} ({o.email})</option>)}
                </select>
              </div>
            </div>
            <button className="btn btn-primary" type="submit">Simpan</button>
          </form>
        </div>
      )}

      <div className="card" style={{padding:0,overflow:'auto'}}>
        <table>
          <thead><tr><th>Nama</th><th>L/P</th><th>Tgl Lahir</th><th>Orang Tua</th><th>Aksi</th></tr></thead>
          <tbody>
            {list.map(p => (
              <tr key={p.id_peserta}>
                <td>{p.nama_depan} {p.nama_tengah} {p.nama_belakang}</td>
                <td>{p.jenis_kelamin}</td>
                <td>{p.tanggal_lahir}</td>
                <td>{p.nama_orangtua || '-'}</td>
                <td><button className="btn btn-danger btn-sm" onClick={() => del(p.id_peserta)}>Hapus</button></td>
              </tr>
            ))}
            {list.length === 0 && <tr><td colSpan={5} style={{textAlign:'center',padding:24,color:'var(--gray)'}}>Belum ada peserta</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}
