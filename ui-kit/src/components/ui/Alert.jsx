import { cx } from './cx'

const ICON = { info: 'ri-information-line', success: 'ri-checkbox-circle-line', warning: 'ri-error-warning-line', danger: 'ri-close-circle-line' }

/** Pesan di dalam halaman. tone: info | success | warning | danger. */
export function Alert({ tone = 'info', title, children, className }) {
  return (
    <div className={cx('ik-alert', `ik-tone-${tone}`, className)} role={tone === 'danger' ? 'alert' : 'status'}>
      <i className={ICON[tone]} aria-hidden="true" />
      <div>
        {title && <div className="ik-alert__title">{title}</div>}
        {children}
      </div>
    </div>
  )
}
