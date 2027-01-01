import { cx } from './cx'
import { statusInfo } from './status'

/** Badge bebas. tone: success | warning | danger | info | neutral | primary. */
export function Badge({ tone = 'neutral', plain = false, className, children }) {
  return <span className={cx('ik-badge', `ik-tone-${tone}`, plain && 'ik-badge--plain', className)}>{children}</span>
}

/** Badge untuk nilai status dari database. Label dan warnanya diambil dari status.js. */
export function StatusBadge({ status }) {
  const s = statusInfo(status)
  return <Badge tone={s.tone}>{s.label}</Badge>
}

const DOT = { success: 'var(--ik-success)', warning: '#d99a00', danger: 'var(--ik-danger)', info: 'var(--ik-info)', neutral: 'var(--ik-gray-400)', primary: 'var(--ik-primary-600)' }

/** Titik status kecil dengan teks, cocok di dalam tabel padat. */
export function StatusDot({ status, tone, children }) {
  const s = status ? statusInfo(status) : { tone: tone || 'neutral', label: children }
  return <span className="ik-dot" style={{ '--ik-dot': DOT[s.tone] }}>{children || s.label}</span>
}
