// localStorage throws when the browser blocks it, e.g. in a third-party iframe, or when it is full
export function readLocalItem(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeLocalItem(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {}
}
