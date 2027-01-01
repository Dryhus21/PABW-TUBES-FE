import { cx } from './cx'

/**
 * Tombol. variant: primary | secondary | ghost | danger. size: sm | md | lg.
 * <Button icon="ri-add-line" onClick={...}>Tambah</Button>
 */
export function Button({ variant = 'primary', size = 'md', icon, iconRight, loading = false, block = false, className, children, disabled, type = 'button', ...rest }) {
  return (
    <button
      type={type}
      className={cx('ik-btn', `ik-btn--${variant}`, size !== 'md' && `ik-btn--${size}`, block && 'ik-btn--block', className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <span className="ik-spinner" aria-hidden="true" /> : icon && <i className={icon} aria-hidden="true" />}
      {children}
      {iconRight && !loading && <i className={iconRight} aria-hidden="true" />}
    </button>
  )
}

/** Tombol ikon. label wajib diisi supaya terbaca pembaca layar. */
export function IconButton({ icon, label, outline = false, className, type = 'button', ...rest }) {
  return (
    <button type={type} className={cx('ik-icon-btn', outline && 'ik-icon-btn--outline', className)} aria-label={label} title={label} {...rest}>
      <i className={icon} aria-hidden="true" />
    </button>
  )
}
