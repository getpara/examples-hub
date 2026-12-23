type SystemPath = { path: string; initial: boolean };

export function redirectSystemPath({ path, initial }: SystemPath): string | null {
  return initial ? path : null;
}
