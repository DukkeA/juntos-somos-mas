export function safeNextPath(value: string | null | undefined, fallback = '/') {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) {
    return fallback;
  }
  return /[\u0000-\u001f\u007f]/.test(value) ? fallback : value;
}
