import {
  formatCardNumber,
  formatExpiry,
  isValidCardNumber,
  isValidCvc,
  isValidEmail,
  isValidExpiry,
} from '@/features/checkout/utils/validation';

describe('isValidEmail', () => {
  it.each(['ada@example.com', 'a.b+tag@sub.domain.co'])('accepts %s', (email) => {
    expect(isValidEmail(email)).toBe(true);
  });

  it.each(['', 'plainaddress', 'missing@tld', 'spaces in@mail.com'])('rejects %s', (email) => {
    expect(isValidEmail(email)).toBe(false);
  });
});

describe('isValidCardNumber (Luhn)', () => {
  it.each([
    '4242 4242 4242 4242', // Visa test card
    '4000 0000 0000 0002', // declined test card — still Luhn-valid
    '5555 5555 5555 4444', // Mastercard test card
  ])('accepts %s', (card) => {
    expect(isValidCardNumber(card)).toBe(true);
  });

  it.each([
    '4242 4242 4242 4241', // checksum off by one
    '1234',
    'not a card',
    '',
  ])('rejects %s', (card) => {
    expect(isValidCardNumber(card)).toBe(false);
  });
});

describe('isValidExpiry', () => {
  const now = new Date(2026, 6, 13); // 2026-07-13

  it('accepts a future date', () => {
    expect(isValidExpiry('12/27', now)).toBe(true);
  });

  it('accepts the current month (valid through month end)', () => {
    expect(isValidExpiry('07/26', now)).toBe(true);
  });

  it('rejects a past month', () => {
    expect(isValidExpiry('06/26', now)).toBe(false);
  });

  it.each(['13/27', '00/27', '1227', '12-27', ''])('rejects malformed %s', (value) => {
    expect(isValidExpiry(value, now)).toBe(false);
  });
});

describe('isValidCvc', () => {
  it.each(['123', '1234'])('accepts %s', (cvc) => expect(isValidCvc(cvc)).toBe(true));
  it.each(['12', '12345', 'abc', ''])('rejects %s', (cvc) => expect(isValidCvc(cvc)).toBe(false));
});

describe('input formatters', () => {
  it('groups card digits in blocks of four', () => {
    expect(formatCardNumber('4242424242424242')).toBe('4242 4242 4242 4242');
    expect(formatCardNumber('4242 42')).toBe('4242 42');
    expect(formatCardNumber('4a2b4c2d')).toBe('4242');
  });

  it('inserts the expiry slash and pads obvious months', () => {
    expect(formatExpiry('1226')).toBe('12/26');
    expect(formatExpiry('12')).toBe('12');
    expect(formatExpiry('9')).toBe('09/');
    expect(formatExpiry('1')).toBe('1');
    expect(formatExpiry('')).toBe('');
  });
});
