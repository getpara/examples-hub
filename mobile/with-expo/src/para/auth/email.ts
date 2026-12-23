const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function toEmailIdentifier(input: string): string | null {
  const email = input.trim();
  return EMAIL_PATTERN.test(email) ? email : null;
}
