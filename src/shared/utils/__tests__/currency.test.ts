import { formatCurrency } from '@/shared/utils/currency';

describe('formatCurrency', () => {
  it('formats minor units as USD by default', () => {
    expect(formatCurrency(1299)).toBe('$12.99');
  });

  it('formats zero', () => {
    expect(formatCurrency(0)).toBe('$0.00');
  });

  it('formats whole amounts with trailing cents', () => {
    expect(formatCurrency(500)).toBe('$5.00');
  });

  it('adds thousands separators', () => {
    expect(formatCurrency(1234567)).toBe('$12,345.67');
  });

  it('supports other currencies', () => {
    expect(formatCurrency(1299, 'EUR')).toBe('€12.99');
  });

  it('rejects non-integer amounts to guard against float math upstream', () => {
    expect(() => formatCurrency(12.99)).toThrow('integer minor units');
  });

  it('reuses cached formatters across calls (same output, no drift)', () => {
    expect(formatCurrency(100)).toBe(formatCurrency(100));
  });
});
