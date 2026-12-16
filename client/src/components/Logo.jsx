export default function Logo({ small = false }) {
  return (
    <span className={small ? 'logo logo-small' : 'logo'}>
      <svg viewBox="0 0 40 32" aria-hidden="true" className="logo-mark">
        <path d="M2 12h26v18H2z" fill="var(--kraft)" />
        <path d="M2 12l5-8h16l5 8z" fill="var(--kraft-light)" />
        <path d="M12 12h6v8h-6z" fill="var(--spruce)" />
        <path d="M30 16h5l4 6v8h-9z" fill="var(--spruce)" />
      </svg>
      <span className="logo-word">Quintero<span className="logo-sub">Moving Co.</span></span>
    </span>
  )
}
