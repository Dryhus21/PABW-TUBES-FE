import { EmptyState, ErrorState, Skeleton } from './States'

/**
 * Tabel data. Di layar HP otomatis berubah jadi daftar kartu.
 * columns: [{ key, header, render?: (row) => node, align?: 'right', mobile?: 'title' | 'meta' | 'trail' | false }]
 * <DataTable columns={kolom} rows={data} rowKey="id_lowongan" loading={loading} error={error} onRetry={muat} onRowClick={buka} />
 */
export function DataTable({ columns, rows = [], rowKey, loading = false, error, onRetry, onRowClick, empty, footer, caption }) {
  const keyOf = (r, i) => (typeof rowKey === 'function' ? rowKey(r) : r[rowKey]) ?? i
  const cell = (c, r) => (c.render ? c.render(r) : r[c.key] ?? '-')

  if (error) return <ErrorState onRetry={onRetry} />
  if (!loading && rows.length === 0) return empty || <EmptyState title="Belum ada data" text="Data akan muncul di sini setelah ditambahkan." />

  const title = columns.find(c => c.mobile === 'title') || columns[0]
  const metas = columns.filter(c => c.mobile === 'meta')
  const trail = columns.find(c => c.mobile === 'trail')

  return (
    <>
      <div className="ik-table-wrap ik-table-wrap--responsive">
        <table className="ik-table">
          {caption && <caption className="ik-sr-only">{caption}</caption>}
          <thead>
            <tr>{columns.map(c => <th key={c.key} scope="col" className={c.align === 'right' ? 'ik-num' : undefined}>{c.header}</th>)}</tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: 5 }, (_, i) => (
                <tr key={i}>{columns.map(c => <td key={c.key}><Skeleton width={c.align === 'right' ? 60 : '80%'} /></td>)}</tr>
              ))
              : rows.map((r, i) => (
                <tr key={keyOf(r, i)} className={onRowClick ? 'is-clickable' : undefined}
                  onClick={onRowClick ? () => onRowClick(r) : undefined}
                  tabIndex={onRowClick ? 0 : undefined}
                  onKeyDown={onRowClick ? e => { if (e.key === 'Enter') onRowClick(r) } : undefined}>
                  {columns.map(c => <td key={c.key} className={c.align === 'right' ? 'ik-num' : undefined}>{cell(c, r)}</td>)}
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      <div className="ik-cards">
        {loading
          ? Array.from({ length: 4 }, (_, i) => <div key={i} className="ik-list-row"><Skeleton height={40} /></div>)
          : rows.map((r, i) => {
            const Tag = onRowClick ? 'button' : 'div'
            return (
              <Tag key={keyOf(r, i)} type={onRowClick ? 'button' : undefined} className="ik-list-row" onClick={onRowClick ? () => onRowClick(r) : undefined}>
                <div className="ik-list-row__main">
                  <div className="ik-list-row__title">{cell(title, r)}</div>
                  {metas.map(m => <div key={m.key} className="ik-list-row__meta">{m.header}: {cell(m, r)}</div>)}
                </div>
                {trail && <div className="ik-list-row__trail">{cell(trail, r)}</div>}
              </Tag>
            )
          })}
      </div>
      {footer && <div className="ik-pager">{footer}</div>}
    </>
  )
}
