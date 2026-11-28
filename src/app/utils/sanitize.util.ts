/**
 * Custom sanitizer utility for form inputs
 * Strips dangerous characters to prevent XSS attacks
 */

/**
 * Sanitizes text input by removing potentially dangerous characters
 * Removes: <, >, {, }, control characters, and script-related patterns
 */
export function sanitizeInput(input: string): string {
  if (!input || typeof input !== 'string') {
    return '';
  }

  return input
    // Keep at most one blank line while preserving intentional note formatting.
    .replace(/\r\n?/g, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/[<>]/g, '')
    .replace(/[{}]/g, '')
    .replace(/[\x00-\x09\x0B-\x1F\x7F-\x9F]/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/javascript:/gi, '')
    .replace(/\bon\w+\s*=/gi, '')
    .trim();
}

export function sanitizeMpesaCode(input: string): string {
  if (typeof input !== 'string') {
    return '';
  }

  return input.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
}

/**
 * Validates Kenyan phone number format
 * Accepts: +254XXXXXXXXX or 0XXXXXXXXX (where X is digit, starts with 1 or 7)
 */
export function validateKenyanPhone(phone: string): boolean {
  if (!phone || typeof phone !== 'string') {
    return false;
  }
  const kenyanPhoneRegex = /^(?:\+254|0)[17]\d{8}$/;
  return kenyanPhoneRegex.test(phone.trim());
}

/**
 * Sanitizes and validates email input
 */
export function sanitizeEmail(email: string): string {
  if (!email || typeof email !== 'string') {
    return '';
  }
  // Basic email sanitization - remove dangerous chars, keep email-safe chars
  return email
    .replace(/[<>]/g, '')
    .replace(/[{}]/g, '')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .trim()
    .toLowerCase();
}

/**
 * Validates email format
 */
export function validateEmail(email: string): boolean {
  if (!email || typeof email !== 'string') {
    return false;
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
}