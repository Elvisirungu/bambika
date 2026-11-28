import { sanitizeInput, sanitizeMpesaCode } from './sanitize.util';

describe('sanitizeInput', () => {
  it('strips HTML, angle brackets, control characters, and excessive newlines', () => {
    expect(sanitizeInput('<b>Ready</b><script>alert(1)</script>\u0001\n\n\nNow'))
      .toBe('Readyalert(1)\n\nNow');
  });

  describe('sanitizeMpesaCode', () => {
    it('uppercases and removes whitespace and non-alphanumeric characters', () => {
      expect(sanitizeMpesaCode(' sjk-829 10pl ')).toBe('SJK82910PL');
    });

    it('does not truncate values that exceed the receipt-code length', () => {
      expect(sanitizeMpesaCode('SJK82910PLX')).toBe('SJK82910PLX');
    });
  });
});
