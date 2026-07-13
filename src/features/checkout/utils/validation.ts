/**
 * Pure, dependency-free validators — unit-testable without any form machinery.
 * React Hook Form rules call into these (ADR-012).
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(value: string): boolean {
  return EMAIL_PATTERN.test(value.trim());
}

/** Luhn checksum — catches typos in card numbers without any network call. */
export function isValidCardNumber(value: string): boolean {
  const digits = value.replace(/\s/g, '');
  if (!/^\d{13,19}$/.test(digits)) {
    return false;
  }

  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = Number(digits[i]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

/** Valid MM/YY, current month or later. `now` injectable for deterministic tests. */
export function isValidExpiry(value: string, now: Date = new Date()): boolean {
  const match = value.match(/^(0[1-9]|1[0-2])\/(\d{2})$/);
  if (!match) {
    return false;
  }
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  // a card expires at the END of its printed month
  const expiryEnd = new Date(year, month, 0, 23, 59, 59);
  return expiryEnd >= now;
}

export function isValidCvc(value: string): boolean {
  return /^\d{3,4}$/.test(value);
}

/** "4242424242424242" → "4242 4242 4242 4242" while typing. */
export function formatCardNumber(value: string): string {
  return value
    .replace(/\D/g, '')
    .slice(0, 19)
    .replace(/(\d{4})(?=\d)/g, '$1 ');
}

/** "1226" → "12/26" while typing; lone "9" month becomes "09/". */
export function formatExpiry(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length === 0) return '';
  if (digits.length === 1) {
    return Number(digits) > 1 ? `0${digits}/` : digits;
  }
  return `${digits.slice(0, 2)}${digits.length > 2 ? '/' : ''}${digits.slice(2)}`;
}
