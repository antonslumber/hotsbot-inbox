/**
 * Converts any time representation (Date, ISO string, 12-hour AM/PM string, or 24-hour string)
 * to a standardized 24-hour time format (HH:mm).
 *
 * Examples:
 * - "03:05 PM" -> "15:05"
 * - "3:05pm"   -> "15:05"
 * - "11:30 AM" -> "11:30"
 * - "12:15 AM" -> "00:15"
 * - "12:45 PM" -> "12:45"
 * - "14:28:10" -> "14:28"
 * - Date obj   -> "14:28" (local 24h time)
 * - ISO string -> "14:28" (local 24h time)
 */
export function formatTo24HourTime(
  timeInput?: string | Date | null,
  fallbackDate?: string | null,
): string {
  if (!timeInput && !fallbackDate) return '';

  if (timeInput instanceof Date) {
    if (isNaN(timeInput.getTime())) return '';
    return `${String(timeInput.getHours()).padStart(2, '0')}:${String(timeInput.getMinutes()).padStart(2, '0')}`;
  }

  const raw = String(timeInput || '').trim();
  if (!raw && fallbackDate) {
    return formatTo24HourTime(fallbackDate);
  }

  // 1. Check if string matches 12-hour AM/PM format (e.g. "03:05 PM", "3:05pm", "11:30 AM")
  const ampmMatch = raw.match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM|am|pm)$/i);
  if (ampmMatch) {
    let h = parseInt(ampmMatch[1], 10);
    const m = ampmMatch[2];
    const modifier = ampmMatch[3].toUpperCase();
    if (modifier === 'PM' && h < 12) h += 12;
    if (modifier === 'AM' && h === 12) h = 0;
    return `${String(h).padStart(2, '0')}:${m}`;
  }

  // 2. Check if already simple HH:mm or HH:mm:ss
  const hourMatch = raw.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (hourMatch) {
    const h = parseInt(hourMatch[1], 10);
    const m = hourMatch[2];
    return `${String(h).padStart(2, '0')}:${m}`;
  }

  // 3. Try parsing as a Date (ISO string or standard date representation)
  const d = new Date(raw);
  if (!isNaN(d.getTime())) {
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  // 4. Try fallbackDate if provided
  if (fallbackDate) {
    const fb = new Date(fallbackDate);
    if (!isNaN(fb.getTime())) {
      return `${String(fb.getHours()).padStart(2, '0')}:${String(fb.getMinutes()).padStart(2, '0')}`;
    }
  }

  return raw;
}
