import { randomInt } from 'node:crypto';

// Unambiguous characters (no 0/O, 1/I/L) so codes are easy to read aloud.
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

export function referenceCode() {
  let code = '';
  for (let i = 0; i < 8; i += 1) code += ALPHABET[randomInt(ALPHABET.length)];
  return `QMC-${code}`;
}
