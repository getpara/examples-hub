const ADDRESS_PREFIXES = ['0x', 'cosmos1'];

function splitPrefix(address: string): { prefix: string; body: string } {
  const prefix = ADDRESS_PREFIXES.find((candidate) => address.startsWith(candidate)) ?? '';
  return { prefix, body: address.slice(prefix.length) };
}

export function shortAddress(address: string): string {
  const { prefix, body } = splitPrefix(address);
  if (body.length <= 8) {
    return address;
  }
  return `${prefix}${body.slice(0, 4)}…${body.slice(-4)}`;
}

export function groupAddress(address: string): string[] {
  const { prefix, body } = splitPrefix(address);
  const groups: string[] = [];
  for (let index = 0; index < body.length; index += 4) {
    groups.push(body.slice(index, index + 4));
  }
  if (prefix && groups.length > 0) {
    groups[0] = `${prefix}${groups[0]}`;
  }
  return groups;
}

function startsWithLetter(word: string): boolean {
  const first = word.charAt(0);
  return first.toUpperCase() !== first.toLowerCase();
}

export function initials(text: string): string {
  const words = text
    .split(/[\s@._+-]+/)
    .map((word) => word.trim())
    .filter(startsWithLetter);
  return words
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('');
}

const usdFormatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function formatUsd(value: number): string {
  return usdFormatter.format(value);
}

export function formatPhone(e164: string): string {
  const match = /^\+1(\d{3})(\d{3})(\d{4})$/.exec(e164);
  return match ? `+1 ${match[1]}-${match[2]}-${match[3]}` : e164;
}
