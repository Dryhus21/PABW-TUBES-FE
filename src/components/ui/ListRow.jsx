import { cx } from './cx'

/**
 * Satu baris daftar (notifikasi, jadwal, anak, dan sebagainya).
 * Kalau diberi onClick atau href, baris bisa diklik.
 */
export function ListRow({ icon, lead, title, meta, trail, onClick, href, className }) {
  const Tag = href ? 'a' : onClick ? 'button' : 'div'
  return (
    <Tag className={cx('ik-list-row', className)} href={href} onClick={onClick} type={Tag === 'button' ? 'button' : undefined}>
      {lead || (icon && <span className="ik-list-row__lead"><i className={icon} aria-hidden="true" /></span>)}
      <span className="ik-list-row__main">
        <span className="ik-list-row__title" style={{ display: 'block' }}>{title}</span>
        {meta && <span className="ik-list-row__meta" style={{ display: 'block' }}>{meta}</span>}
      </span>
      {(trail || onClick || href) && (
        <span className="ik-list-row__trail">{trail}{(onClick || href) && <i className="ri-arrow-right-s-line ik-muted" aria-hidden="true" />}</span>
      )}
    </Tag>
  )
}
