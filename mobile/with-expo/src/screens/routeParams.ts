export type RawParam = string | string[] | undefined;

export type RawRouteParams = Record<string, RawParam>;

export function firstParam(raw: RawParam): string {
  return Array.isArray(raw) ? (raw[0] ?? '') : (raw ?? '');
}
