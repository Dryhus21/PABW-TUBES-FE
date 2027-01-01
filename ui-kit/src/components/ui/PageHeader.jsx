import { Link } from 'react-router-dom'

/**
 * Judul halaman. Setiap halaman modul dibuka dengan komponen ini.
 * breadcrumbs: [{ label, to? }]
 */
export function PageHeader({ title, description, breadcrumbs, actions }) {
  return (
    <div className="ik-page-header">
      <div>
        {breadcrumbs?.length > 0 && (
          <nav aria-label="Lokasi halaman">
            <ol className="ik-crumbs">
              {breadcrumbs.map((b, i) => (
                <li key={i}>{b.to ? <Link to={b.to}>{b.label}</Link> : <span aria-current="page">{b.label}</span>}</li>
              ))}
            </ol>
          </nav>
        )}
        <h1 className="ik-page-header__title">{title}</h1>
        {description && <p className="ik-page-header__desc">{description}</p>}
      </div>
      {actions && <div className="ik-page-header__actions">{actions}</div>}
    </div>
  )
}

/** Daftar label dan nilai untuk halaman detail. items: [{ label, value }] */
export function DetailList({ items }) {
  return (
    <dl className="ik-dl">
      {items.map(it => (
        <div key={it.label} style={{ display: 'contents' }}>
          <dt>{it.label}</dt>
          <dd>{it.value ?? '-'}</dd>
        </div>
      ))}
    </dl>
  )
}
