const gaya = { maxWidth: '100%', maxHeight: 420, borderRadius: 'var(--ik-radius-xl)' }

export default function PratinjauBukti({ url, tipe }) {
  if (!url) return <p>Berkas tidak tersedia.</p>
  if (tipe?.startsWith('image/')) return <img src={url} alt="Bukti kompetensi" style={gaya} />
  if (tipe?.startsWith('video/')) return <video src={url} controls style={gaya} />
  return <a href={url} target="_blank" rel="noreferrer">Buka berkas</a>
}
