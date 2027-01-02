import { Button } from '../../../components/ui'

export default function PaginationFooter({ meta, satuan = 'data', onPageChange }) {
  const current = meta?.current_page ?? 1
  const last = meta?.last_page ?? 1
  const total = meta?.total ?? 0

  return (
    <>
      <span>
        {total} {satuan} · Halaman {current} dari {last}
      </span>
      {last > 1 && (
        <div className="ik-row">
          <Button
            variant="secondary"
            size="sm"
            icon="ri-arrow-left-s-line"
            disabled={current <= 1}
            onClick={() => onPageChange(current - 1)}
          >
            Sebelumnya
          </Button>
          <Button
            variant="secondary"
            size="sm"
            iconRight="ri-arrow-right-s-line"
            disabled={current >= last}
            onClick={() => onPageChange(current + 1)}
          >
            Berikutnya
          </Button>
        </div>
      )}
    </>
  )
}
