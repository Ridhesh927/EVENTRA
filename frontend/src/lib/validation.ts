export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function validatePasswordStrength(password: string): string | null {
  if (password.length < 8) {
    return 'Password must be at least 8 characters.';
  }
  if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password)) {
    return 'Password must include uppercase, lowercase, and a number.';
  }
  return null;
}

export function isValidPhone(countryCode: string, phone: string): boolean {
  const digits = phone.trim();
  if (countryCode === '+91') {
    return /^\d{10}$/.test(digits);
  }
  return /^\d{7,12}$/.test(digits);
}

export function isValidOtp(otp: string): boolean {
  return /^\d{6}$/.test(otp.trim());
}
