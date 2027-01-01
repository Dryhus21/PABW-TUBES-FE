import { cx } from './cx'
import { Button } from './Button'

/** Tampilan saat data kosong. */
export function EmptyState({ icon = 'ri-inbox-line', title, text, action }) {
  return (
    <div className="ik-state">
      <div className="ik-state__icon"><i className={icon} aria-hidden="true" /></div>
      <h3 className="ik-state__title">{title}</h3>
      {text && <p className="ik-state__text">{text}</p>}
      {action && <div className="ik-state__action">{action}</div>}
    </div>
  )
}

/** Tampilan saat gagal memuat data. */
export function ErrorState({ title = 'Data gagal dimuat', text = 'Periksa koneksi lalu coba lagi.', onRetry }) {
  return (
    <div className="ik-state ik-state--error" role="alert">
      <div className="ik-state__icon"><i className="ri-wifi-off-line" aria-hidden="true" /></div>
      <h3 className="ik-state__title">{title}</h3>
      <p className="ik-state__text">{text}</p>
      {onRetry && <div className="ik-state__action"><Button variant="secondary" icon="ri-refresh-line" onClick={onRetry}>Coba lagi</Button></div>}
    </div>
  )
}

/** Kotak abu-abu berkilau selagi data dimuat. */
export function Skeleton({ width = '100%', height = 16, radius, className }) {
  return <span className={cx('ik-skeleton', className)} style={{ width, height, borderRadius: radius }} aria-hidden="true" />
}
