import { formatPhoneInput } from '../lib/phone.js'
import { useId } from 'react'

// Labeled input with an error message wired up for screen readers.
export function Field({ label, error, hint, as = 'input', children, className = '', ...props }) {
  const id = useId()
  const Tag = as
  const describedBy = [hint && `${id}-hint`, error && `${id}-err`].filter(Boolean).join(' ') || undefined
  return (
    <div className={`field ${error ? 'has-error' : ''} ${className}`}>
      <label htmlFor={id}>{label}</label>
      {hint && <p className="hint" id={`${id}-hint`}>{hint}</p>}
      {children
        ? <Tag id={id} aria-invalid={!!error} aria-describedby={describedBy} {...props}>{children}</Tag>
        : <Tag id={id} aria-invalid={!!error} aria-describedby={describedBy} {...props} />}
      {error && <p className="error-text" id={`${id}-err`}>{error}</p>}
    </div>
  )
}

export function FormError({ error }) {
  if (!error) return null
  return <div className="alert alert-error" role="alert">{error}</div>
}

// Phone input that formats as the user types: +1 (407) 555-1234
export function PhoneField({ value, onChange, ...props }) {
  return (
    <Field type="tel" inputMode="tel" autoComplete="tel" placeholder="+1 (555) 555-5555" maxLength={17}
      value={value} onChange={(e) => onChange(formatPhoneInput(e.target.value))} {...props} />
  )
}
