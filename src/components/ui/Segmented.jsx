import { cx } from './cx'

/**
 * Pilihan berbentuk tab pill. options: [{ value, label }].
 * <Segmented label="Masuk sebagai" options={peran} value={role} onChange={setRole} block />
 */
export function Segmented({ options, value, onChange, label, block = false, className }) {
  const onKey = (e, i) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    const next = options[(i + (e.key === 'ArrowRight' ? 1 : -1) + options.length) % options.length]
    onChange(next.value)
    e.currentTarget.parentElement.querySelectorAll('button')[options.indexOf(next)]?.focus()
  }
  return (
    <div className={cx('ik-seg', block && 'ik-seg--block', className)} role="radiogroup" aria-label={label}>
      {options.map((o, i) => (
        <button key={o.value} type="button" role="radio" aria-checked={value === o.value}
          tabIndex={value === o.value ? 0 : -1} className="ik-seg__item"
          onClick={() => onChange(o.value)} onKeyDown={e => onKey(e, i)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}
