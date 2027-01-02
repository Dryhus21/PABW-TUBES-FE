import { useNavigate } from 'react-router-dom'
import { Button, Modal } from './ui'
import { useAuth } from '../context/AuthContext'

export default function ModalKeluar({ open, onClose, tujuan = '/login' }) {
  const { logout } = useAuth()
  const navigate = useNavigate()

  const keluar = () => {
    onClose()
    logout()
    navigate(tujuan)
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Keluar dari akun?"
      footer={<>
        <Button variant="ghost" onClick={onClose}>Batal</Button>
        <Button variant="danger" icon="ri-logout-box-r-line" onClick={keluar}>Ya, keluar</Button>
      </>}
    >
      Apakah Anda yakin ingin keluar dari akun InkluSkill? Anda perlu masuk kembali untuk mengakses data.
    </Modal>
  )
}
