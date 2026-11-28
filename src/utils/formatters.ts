/**
 * Formats a number with comma grouping and fixed decimals.
 */
export function fmt(val: number | string | null | undefined, decimals = 0): string {
  const n = Number(val);
  if (isNaN(n)) return '0';
  return n.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
}

/**
 * Formats a currency value with Baht sign (e.g. ฿1,250.00 or ฿1,250)
 */
export function fmtB(amount: number | string | null | undefined, forceDecimals = false): string {
  const n = Number(amount);
  if (isNaN(n)) return '฿0';
  const hasFraction = n % 1 !== 0;
  const dec = forceDecimals || hasFraction ? 2 : 0;
  return '฿' + n.toLocaleString('en-US', {
    minimumFractionDigits: dec,
    maximumFractionDigits: dec
  });
}

/**
 * Formats ISO date string to Thai readable format (DD/MM/BBBB HH:mm)
 */
export function formatDateThai(isoStr: string | null | undefined): string {
  if (!isoStr) return '-';
  const d = new Date(isoStr);
  if (isNaN(d.getTime())) return '-';
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear() + 543;
  const hours = String(d.getHours()).padStart(2, '0');
  const mins = String(d.getMinutes()).padStart(2, '0');
  return `${day}/${month}/${year} ${hours}:${mins}`;
}

/**
 * Sanitizes and escapes user input strings to prevent XSS injection in HTML views.
 */
export function escapeHTML(str: unknown): string {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Safely extracts a readable error message from any Error, PostgREST error, or exception object.
 */
export function formatErrorMessage(err: unknown): string {
  if (!err) return 'Unknown error';
  if (err instanceof Error) return err.message;
  if (typeof err === 'object') {
    const record = err as Record<string, unknown>;
    if (typeof record.message === 'string' && record.message.trim()) return record.message;
    if (typeof record.error_description === 'string') return record.error_description;
    if (typeof record.details === 'string' && record.details.trim()) return record.details;
    try {
      return JSON.stringify(err);
    } catch {
      return String(err);
    }
  }
  return String(err);
}
