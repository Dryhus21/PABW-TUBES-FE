import { cx } from './cx'

/** Kartu putih. padded=true memberi jarak dalam langsung. */
export function Card({ padded = false, className, children, as: Tag = 'section', ...rest }) {
  return <Tag className={cx('ik-card', padded && 'ik-card--pad', className)} {...rest}>{children}</Tag>
}

/** Kepala kartu dengan judul, subjudul, dan aksi di kanan. */
export function CardHeader({ title, subtitle, actions }) {
  return (
    <div className="ik-card__header">
      <div>
        <h2 className="ik-card__title">{title}</h2>
        {subtitle && <p className="ik-card__subtitle">{subtitle}</p>}
      </div>
      {actions && <div className="ik-row">{actions}</div>}
    </div>
  )
}

export function CardBody({ className, children }) {
  return <div className={cx('ik-card__body', className)}>{children}</div>
}

/** Kartu angka untuk dashboard. */
export function StatCard({ icon, label, value, note }) {
  return (
    <Card className="ik-stat">
      {icon && <div className="ik-stat__icon"><i className={icon} aria-hidden="true" /></div>}
      <div>
        <div className="ik-stat__label">{label}</div>
        <div className="ik-stat__value">{value}</div>
        {note && <div className="ik-stat__note">{note}</div>}
      </div>
    </Card>
  )
}
