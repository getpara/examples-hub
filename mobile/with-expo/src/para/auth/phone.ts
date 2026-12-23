const US_COUNTRY_CODE = '1';
const US_NATIONAL_LENGTH = 10;

export function toE164UsPhone(digits: string): `+${number}` | null {
  const numeric = digits.replace(/\D/g, '');
  const national =
    numeric.length === US_NATIONAL_LENGTH + 1 && numeric.startsWith(US_COUNTRY_CODE)
      ? numeric.slice(1)
      : numeric;
  if (national.length !== US_NATIONAL_LENGTH) {
    return null;
  }
  return `+${Number(`${US_COUNTRY_CODE}${national}`)}`;
}
