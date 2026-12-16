// Formats US phone numbers as +1 (XXX) XXX-XXXX, progressively while typing.
export function formatPhoneInput(value) {
  let d = String(value ?? '').replace(/\D/g, '')
  if (d.startsWith('1')) d = d.slice(1)
  d = d.slice(0, 10)
  if (!d) return ''
  let out = `+1 (${d.slice(0, 3)}`
  // Closing parenthesis only once more digits follow, so backspace is never stuck.
  if (d.length > 3) out += `) ${d.slice(3, 6)}`
  if (d.length > 6) out += `-${d.slice(6)}`
  return out
}

// For display: formats a stored number, or returns it unchanged if it is not a US number.
export function displayPhone(value) {
  if (!value) return ''
  let d = String(value).replace(/\D/g, '')
  if (d.length === 11 && d.startsWith('1')) d = d.slice(1)
  return d.length === 10 ? `+1 (${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : value
}

export const telHref = (value) => `tel:+1${String(value).replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '')}`
