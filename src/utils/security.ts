/**
 * Pure-TS deterministic password hashing helper for browser-local storage
 * so account passwords are never persisted in plaintext inside localStorage.
 */
export function hashPassword(password: string, salt = 'routing-diag-smkn1p'): string {
  const input = `${salt}::${password}::${salt.split('').reverse().join('')}`;
  // 256-bit mixing digest using multiple independent 32-bit FNV-1a/Murmur-style lanes
  const lanes = [0x811c9dc5, 0x9e3779b9, 0x85ebca6b, 0xc2b2ae35, 0x27d4eb2f, 0x165667b1, 0xd3a2646c, 0xfd7046c5];
  for (let round = 0; round < 3; round++) {
    for (let i = 0; i < input.length; i++) {
      const code = input.charCodeAt(i);
      for (let l = 0; l < lanes.length; l++) {
        let h = lanes[l] ^ ((code + i * 31 + round * 17 + l * 13) & 0xff);
        h = Math.imul(h, 0x01000193);
        lanes[l] = (h ^ (h >>> 15)) >>> 0;
      }
    }
  }
  return 'rd$' + lanes.map((n) => n.toString(16).padStart(8, '0')).join('');
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (!password || !storedHash) return false;
  return hashPassword(password) === storedHash;
}

/**
 * Safe image URL validation allowing only local relative paths, https:, http:,
 * or safe base64 image data URIs (for teacher-uploaded topology illustrations).
 */
export function isSafeImageSrc(url?: string | null): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) return true;
  if (trimmed.startsWith('data:image/png;base64,')) return true;
  if (trimmed.startsWith('data:image/jpeg;base64,')) return true;
  if (trimmed.startsWith('data:image/webp;base64,')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Neutralize spreadsheet formula injection characters before exporting CSV cells.
 */
export function safeCsvCell(value: string | number | boolean | null | undefined): string {
  const raw = value === null || value === undefined ? '' : String(value);
  const needsPrefix = /^[=+\-@\t\r]/.test(raw);
  const neutralized = needsPrefix ? `'${raw}` : raw;
  const escaped = neutralized.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 9);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

export function formatIndonesianDate(iso: string | null | undefined): string {
  if (!iso) return '-';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatIndonesianDateTime(iso: string | null | undefined): string {
  if (!iso) return '-';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function isAssessmentInActivePeriod(startAt: string, endAt: string, now = Date.now()): boolean {
  const start = new Date(startAt).getTime();
  const end = new Date(endAt).getTime();
  if (Number.isNaN(start) || Number.isNaN(end)) return true;
  return now >= start && now <= end;
}
