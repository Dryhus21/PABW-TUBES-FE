import { useEffect, useState } from 'react'
import api from '../../services/api'

export default function DinasPelatihan() {
  const [list, setList] = useState([])
  const [form, setForm] = useState({ program_vokasional: 'Tata Boga' })
  const [show, setShow] = useState(false)
  const [msg, setMsg] = useState('')

  const load = () => api.get('/api/dinas/pelatihan').then(r => setList(r.data.data))
  useEffect(() => { load() }, [])

  const set = (k) => (e) => setForm({...form, [k]: e.target.value})

  const submit = async (e) => {
    e.preventDefault()
    try {
      await api.post('/api/dinas/pelatihan', form)
      setMsg('Pelatihan dibuat'); setShow(false); setForm({program_vokasional:'Tata Boga'}); load()
    } catch (err) { setMsg(err.response?.data?.message || 'Gagal') }
  }

  return (
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
        <h1 className="page-title" style={{margin:0}}>Kelola Pelatihan</h1>
        <button className="btn btn-primary" onClick={() => setShow(!show)}>
          <i className="ri-add-line"></i> Buat Pelatihan
        </button>
      </div>
      <p className="page-subtitle">Daftar pelatihan yang kamu kelola</p>
      {msg && <div className="alert alert-success">{msg}</div>}

      {show && (
        <div className="card" style={{marginBottom:16}}>
          <h3 style={{marginBottom:12}}>Pelatihan Baru</h3>
          <form onSubmit={submit}>
            <div className="grid grid-2">
              <div className="form-group" style={{gridColumn:'1/-1'}}><label>Nama Pelatihan</label><input className="form-control" required onChange={set('nama_pelatihan')} /></div>
              <div className="form-group"><label>Program Vokasional</label>
                <select className="form-control" onChange={set('program_vokasional')} value={form.program_vokasional}>
                  <option>Tata Boga</option><option>Perawatan & Kebersihan</option><option>Kerajinan</option>
                  <option>Pertanian Ringan</option><option>Bisnis Sederhana</option><option>Desain Kreatif</option>
                </select>
              </div>
              <div className="form-group"><label>Sumber Program</label><input className="form-control" placeholder="BLK / Mitra" onChange={set('sumber_program')} /></div>
              <div className="form-group"><label>Tanggal Mulai</label><input type="date" className="form-control" required onChange={set('tanggal_mulai')} /></div>
              <div className="form-group"><label>Tanggal Selesai</label><input type="date" className="form-control" required onChange={set('tanggal_selesai')} /></div>
              <div className="form-group"><label>Kapasitas Peserta</label><input type="number" className="form-control" required onChange={set('kapasitas_peserta')} /></div>
              <div className="form-group" style={{gridColumn:'1/-1'}}><label>Deskripsi</label><textarea className="form-control" rows={3} onChange={set('deskripsi')} /></div>
            </div>
            <button className="btn btn-primary" type="submit">Simpan</button>
          </form>
        </div>
      )}

      <div className="grid grid-2">
        {list.map(p => (
          <div key={p.id_pelatihan} className="card">
            <h3 style={{color:'var(--primary)'}}>{p.nama_pelatihan}</h3>
            <span className="badge badge-active">{p.program_vokasional}</span>
            <p style={{margin:'8px 0',fontSize:'.9rem'}}>{p.deskripsi}</p>
            <div style={{fontSize:'.85rem',color:'var(--gray)'}}>
              <i className="ri-calendar-line"></i> {p.tanggal_mulai} → {p.tanggal_selesai} | Kapasitas: {p.kapasitas_peserta}
            </div>
          </div>
        ))}
        {list.length === 0 && <div className="card"><p style={{color:'var(--gray)'}}>Belum ada pelatihan.</p></div>}
      </div>
    </div>
  )
}
