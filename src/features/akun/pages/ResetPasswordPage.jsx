import { useSearchParams } from 'react-router-dom'
import { Alert } from '../../../components/ui'
import { resetPassword } from '../api'
import FormKataSandiBaru from '../components/FormKataSandiBaru'
import HalamanPublik from '../components/HalamanPublik'

export default function ResetPasswordPage() {
  const [params] = useSearchParams()
  const token = params.get('token')
  const email = params.get('email')

  return (
    <HalamanPublik judul="Atur ulang kata sandi" keterangan="Buat kata sandi baru.">
      {token && email ? (
        <FormKataSandiBaru
          tombol="Simpan kata sandi"
          pesanBerhasil="Kata sandi berhasil diganti. Anda akan diarahkan ke halaman masuk."
          kirim={(form) => resetPassword({ token, email, ...form })}
        />
      ) : (
        <Alert tone="danger">Tautan tidak lengkap. Minta tautan baru di halaman lupa kata sandi.</Alert>
      )}
    </HalamanPublik>
  )
}
