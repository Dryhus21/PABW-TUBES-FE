import { useId, useState } from 'react'
import { cx } from './cx'

function Wrap({ id, label, required, hint, error, disabled, area, icon, children, trailing, className }) {
  return (
    <div className={cx('ik-field', error && 'ik-field--error', disabled && 'ik-field--disabled', className)}>
      {label && (
        <label htmlFor={id} className="ik-field__label">
          {label}{required && <span className="ik-req" aria-hidden="true">*</span>}
        </label>
      )}
      <div className={cx('ik-field__control', area && 'ik-field__control--area')}>
        {icon && <i className={icon} aria-hidden="true" />}
        {children}
        {trailing}
      </div>
      {(error || hint) && <div id={`${id}-hint`} className="ik-field__hint" role={error ? 'alert' : undefined}>{error || hint}</div>}
    </div>
  )
}

/**
 * Isian teks. Untuk type="password" otomatis ada tombol lihat/sembunyikan.
 * <TextField label="Email" icon="ri-mail-line" value={v} onChange={e => setV(e.target.value)} error={err} />
 */
export function TextField({ label, hint, error, icon, required, disabled, className, type = 'text', id: idProp, ...rest }) {
  const auto = useId()
  const id = idProp || auto
  const [show, setShow] = useState(false)
  const isPassword = type === 'password'
  return (
    <Wrap id={id} label={label} hint={hint} error={error} icon={icon} required={required} disabled={disabled} className={className}
      trailing={isPassword && (
        <button type="button" className="ik-icon-btn" style={{ width: 32, height: 32, fontSize: '1.05rem' }} onClick={() => setShow(s => !s)} aria-label={show ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}>
          <i className={show ? 'ri-eye-off-line' : 'ri-eye-line'} aria-hidden="true" />
        </button>
      )}>
      <input id={id} type={isPassword && show ? 'text' : type} required={required} disabled={disabled}
        aria-invalid={error ? true : undefined} aria-describedby={error || hint ? `${id}-hint` : undefined} {...rest} />
    </Wrap>
  )
}

/**
 * Pilihan. options: [{ value, label }].
 * <SelectField label="Status" options={opsi} value={v} onChange={e => setV(e.target.value)} placeholder="Semua status" />
 */
export function SelectField({ label, hint, error, icon, required, disabled, options = [], placeholder, className, id: idProp, ...rest }) {
  const auto = useId()
  const id = idProp || auto
  return (
    <Wrap id={id} label={label} hint={hint} error={error} icon={icon} required={required} disabled={disabled} className={className}
      trailing={<i className="ri-arrow-down-s-line" aria-hidden="true" style={{ pointerEvents: 'none' }} />}>
      <select id={id} required={required} disabled={disabled} aria-invalid={error ? true : undefined} {...rest}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </Wrap>
  )
}

/** Isian teks panjang. */
export function TextArea({ label, hint, error, required, disabled, className, id: idProp, rows = 4, ...rest }) {
  const auto = useId()
  const id = idProp || auto
  return (
    <Wrap id={id} label={label} hint={hint} error={error} required={required} disabled={disabled} area className={className}>
      <textarea id={id} rows={rows} required={required} disabled={disabled} aria-invalid={error ? true : undefined} {...rest} />
    </Wrap>
  )
}
