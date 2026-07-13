/**
 * Money is represented as integer minor units (cents) everywhere in the app.
 * Floating-point arithmetic never touches prices; division by 100 happens only
 * here, at the display boundary.
 */

/** Intl.NumberFormat construction is expensive — cache one formatter per currency. */
const formatters = new Map<string, Intl.NumberFormat>();

export function formatCurrency(amountMinor: number, currency = 'USD'): string {
  if (!Number.isInteger(amountMinor)) {
    throw new Error(`formatCurrency expects integer minor units, received ${amountMinor}`);
  }

  let formatter = formatters.get(currency);
  if (!formatter) {
    formatter = new Intl.NumberFormat('en-US', { style: 'currency', currency });
    formatters.set(currency, formatter);
  }

  return formatter.format(amountMinor / 100);
}
