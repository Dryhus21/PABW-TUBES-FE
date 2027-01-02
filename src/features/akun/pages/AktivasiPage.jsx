import { useSearchParams } from 'react-router-dom'
import { Alert } from '../../../components/ui'
import { aktivasiAkun } from '../api'
import FormKataSandiBaru from '../components/FormKataSandiBaru'
import HalamanPublik from '../components/HalamanPublik'

export default function AktivasiPage() {
  const [params] = useSearchParams()
  const token = params.get('token')

  return (
    <HalamanPublik judul="Aktifkan akun" keterangan="Buat kata sandi untuk akun Anda.">
      {token ? (
        <FormKataSandiBaru
          tombol="Aktifkan akun"
          pesanBerhasil="Akun berhasil diaktifkan. Anda akan diarahkan ke halaman masuk."
          kirim={(form) => aktivasiAkun({ token_aktivasi: token, ...form })}
        />
      ) : (
        <Alert tone="danger">Tautan undangan tidak lengkap. Buka lagi tautan dari sekolah.</Alert>
      )}
    </HalamanPublik>
  )
}
