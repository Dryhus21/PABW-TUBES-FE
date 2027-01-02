import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { cx } from './cx'
import { IconButton } from './Button'

function useOverlay(open, onClose) {
  const ref = useRef(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement
    const onKey = e => { if (e.key === 'Escape') closeRef.current?.() }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    setTimeout(() => ref.current?.querySelector('input, select, textarea, button:not([data-close])')?.focus(), 30)
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; prev?.focus?.() }
  }, [open])
  return ref
}

/**
 * Dialog di tengah layar, untuk konfirmasi atau form pendek.
 * <Modal open={buka} onClose={() => setBuka(false)} title="Nonaktifkan mitra?" footer={<>...tombol...</>}>isi</Modal>
 */
export function Modal({ open, onClose, title, subtitle, children, footer, size = 'md' }) {
  const ref = useOverlay(open, onClose)
  if (!open) return null
  return createPortal(
    <div className="ik-overlay ik-root" onMouseDown={e => { if (e.target === e.currentTarget) onClose?.() }}>
      <div ref={ref} className={cx('ik-dialog', size === 'lg' && 'ik-dialog--lg')} role="dialog" aria-modal="true" aria-labelledby="ik-dialog-title">
        <div className="ik-dialog__header">
          <div>
            <h2 id="ik-dialog-title" className="ik-dialog__title">{title}</h2>
            {subtitle && <p className="ik-card__subtitle">{subtitle}</p>}
          </div>
          <IconButton icon="ri-close-line" label="Tutup" onClick={onClose} data-close />
        </div>
        <div className="ik-dialog__body">{children}</div>
        {footer && <div className="ik-dialog__footer">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}

/**
 * Panel dari kanan (desktop) atau dari bawah (HP), untuk detail atau form panjang.
 */
export function Sheet({ open, onClose, title, subtitle, children, footer }) {
  const ref = useOverlay(open, onClose)
  if (!open) return null
  return createPortal(
    <div className="ik-overlay ik-overlay--sheet ik-root" onMouseDown={e => { if (e.target === e.currentTarget) onClose?.() }}>
      <div ref={ref} className="ik-sheet" role="dialog" aria-modal="true" aria-labelledby="ik-sheet-title">
        <div className="ik-dialog__header" style={{ paddingBottom: 'var(--ik-space-2)' }}>
          <div>
            <h2 id="ik-sheet-title" className="ik-dialog__title">{title}</h2>
            {subtitle && <p className="ik-card__subtitle">{subtitle}</p>}
          </div>
          <IconButton icon="ri-close-line" label="Tutup" onClick={onClose} data-close />
        </div>
        <div className="ik-sheet__body">{children}</div>
        {footer && <div className="ik-sheet__footer">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}
