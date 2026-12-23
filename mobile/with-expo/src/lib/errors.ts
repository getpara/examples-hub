export function errorMessage(error: {} | null | undefined): string {
  if (error instanceof Error) {
    return error.message;
  }
  return String(error);
}
