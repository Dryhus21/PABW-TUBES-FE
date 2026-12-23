import { useEffect, useState } from 'react'
import api from '../../services/api'

export default function OrangtuaAnak() {
  const [list, setList] = useState([])
  const [detail, setDetail] = useState(null)

  useEffect(() => { api.get('/api/orangtua/anak').then(r => setList(r.data.data)) }, [])

  const lihat = async (id) => {
    const res = await api.get(`/api/orangtua/perkembangan/${id}`)
    setDetail(res.data.data)
  }

  return (
    <div>
      <h1 className="page-title">Data Anak</h1>
      <p className="page-subtitle">Lihat profil dan perkembangan anak</p>

      <div className="grid grid-2" style={{marginBottom:16}}>
        {list.map(a => (
          <div key={a.id_peserta} className="card">
            <h3>{a.nama_depan} {a.nama_belakang}</h3>
            <p style={{color:'var(--gray)',fontSize:'.9rem'}}>Lahir: {a.tanggal_lahir} | {a.jenis_kelamin}</p>
            <div style={{marginTop:8,display:'flex',gap:8,fontSize:'.85rem'}}>
              <span className="badge badge-active">Kemandirian: {a.kemandirian_awal}</span>
              <span className="badge badge-active">Emosi: {a.emosi_awal}</span>
              <span className="badge badge-active">Komunikasi: {a.komunikasi_awal}</span>
            </div>
            <button className="btn btn-outline btn-sm" style={{marginTop:12}} onClick={() => lihat(a.id_peserta)}>
              Lihat Perkembangan
            </button>
          </div>
        ))}
        {list.length === 0 && <div className="card"><p style={{color:'var(--gray)'}}>Belum ada data anak. Hubungi sekolah untuk pendaftaran.</p></div>}
      </div>

      {detail && (
        <div className="card">
          <h3 style={{marginBottom:12}}>Riwayat Pelatihan & Penilaian — {detail.peserta.nama_depan} {detail.peserta.nama_belakang}</h3>
          {detail.progress.length === 0 ? (
            <p style={{color:'var(--gray)'}}>Belum ada penilaian.</p>
          ) : (
            <table>
              <thead><tr><th>Pelatihan</th><th>Teknis</th><th>Soft Skill</th><th>Kemandirian</th><th>Lulus</th></tr></thead>
              <tbody>
                {detail.progress.map((p,i) => (
                  <tr key={i}>
                    <td>{p.nama_pelatihan}</td>
                    <td>{p.nilai_teknis ?? '-'}</td>
                    <td>{p.nilai_softskill ?? '-'}</td>
                    <td>{p.nilai_kemandirian ?? '-'}</td>
                    <td>{p.status_kelulusan ? '✅' : '⏳'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  )
}
