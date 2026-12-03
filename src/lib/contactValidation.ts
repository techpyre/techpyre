const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_CHARS_REGEX = /^[0-9+\s\-()./]{7,25}$/;

export function classifyContactValue(raw: string): "email" | "phone" | null {
  const trimmed = (raw ?? "").trim();
  if (!trimmed || trimmed.length > 120) return null;

  if (EMAIL_REGEX.test(trimmed)) {
    return "email";
  }

  const digits = (trimmed.match(/\d/g) || []).length;
  if (digits >= 7 && digits <= 15 && PHONE_CHARS_REGEX.test(trimmed)) {
    return "phone";
  }

  return null;
}

export function isValidPhoneOrEmail(raw: string): boolean {
  return classifyContactValue(raw) !== null;
}
