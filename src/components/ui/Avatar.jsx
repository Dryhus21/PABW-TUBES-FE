import { cx } from './cx'

/** Foto profil, atau inisial bila tidak ada foto. size: sm | md | lg. */
export function Avatar({ name = '', src, size = 'md', className }) {
  const initials = name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase()
  return (
    <span className={cx('ik-avatar', size !== 'md' && `ik-avatar--${size}`, className)} aria-hidden={!src}>
      {src ? <img src={src} alt={name} /> : initials || '?'}
    </span>
  )
}
