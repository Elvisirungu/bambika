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
    // Remove angle brackets
    .replace(/[<>]/g, '')
    // Remove curly braces
    .replace(/[{}]/g, '')
    // Remove control characters (except newline, tab, carriage return)
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    // Remove script tags (case insensitive)
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    // Remove javascript: protocol
    .replace(/javascript:/gi, '')
    // Remove on* event handlers
    .replace(/\bon\w+\s*=/gi, '')
    // Trim whitespace
    .trim();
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