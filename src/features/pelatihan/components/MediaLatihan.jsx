import { urlBerkas } from '../api'

export default function MediaLatihan({ path }) {
  const url = urlBerkas(path)
  const gaya = { maxWidth: '100%', maxHeight: 280, borderRadius: 'var(--ik-radius-xl)' }
  return path.toLowerCase().endsWith('.mp4')
    ? <video src={url} controls style={gaya} />
    : <img src={url} alt="Foto latihan di rumah" style={gaya} />
}
