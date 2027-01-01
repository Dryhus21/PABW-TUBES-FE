import { TextField, SelectField } from './Field'

/**
 * Bilah cari dan filter di atas tabel.
 * filters: [{ name, placeholder, options, value, onChange }]
 */
export function SearchFilterBar({ search, onSearch, placeholder = 'Cari...', filters = [], actions }) {
  return (
    <div className="ik-filterbar">
      <TextField className="ik-filterbar__search" icon="ri-search-line" type="search" aria-label={placeholder}
        placeholder={placeholder} value={search} onChange={e => onSearch(e.target.value)} />
      {filters.map(f => (
        <SelectField key={f.name} aria-label={f.placeholder} placeholder={f.placeholder} options={f.options}
          value={f.value} onChange={e => f.onChange(e.target.value)} />
      ))}
      {actions}
    </div>
  )
}
