import { Button } from '../ui'

export default function PaginationFooter({ page, lastPage, total, onChange, label = 'data' }) {
  const halamanTerakhir = Math.max(1, Number(lastPage) || 1)

  return (
    <>
      <span>{total} {label}</span>
      <span className="ik-row" style={{ gap: 'var(--ik-space-2)' }}>
        <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>
          Sebelumnya
        </Button>
        <span>Halaman {page} dari {halamanTerakhir}</span>
        <Button variant="secondary" size="sm" disabled={page >= halamanTerakhir} onClick={() => onChange(page + 1)}>
          Berikutnya
        </Button>
      </span>
    </>
  )
}
