// Utilities for sanitizing and validating image URLs

/**
 * Sanitize an image URL or data URI.
 * - Trims, removes control characters and BOM
 * - Extracts a data URI if it appears inside the string
 * - Removes accidental trailing ":<digits>" tokens
 * - For local storage paths, removes leading slashes
 * Returns a cleaned string or null when nothing usable remains.
 */
export const sanitizeImageUrl = (raw?: string | null): string | null => {
  if (!raw) return null;

  let s = String(raw || '').trim();

  // Remove BOM and control characters
  s = s.replace(/\uFEFF/g, '');
  s = s.replace(/[\u0000-\u001F\u007F]+/g, '');

  // Remove directory traversal patterns
  s = s.replace(/\.\./g, '');

  // If a data URI appears anywhere, extract it and clean it
  const dataIndex = s.indexOf('data:image/');
  if (dataIndex >= 0) {
    let data = s.slice(dataIndex).split(/\s+/)[0]; // take first token
    data = data.replace(/:\d+$/, ''); // remove trailing ":<digits>"
    data = data.replace(/[\u0000-\u001F\u007F]+/g, '');
    return data || null;
  }

  // Otherwise take first token (strip inline garbage)
  s = s.split(/\s+/)[0] || '';

  // Remove trailing :digits (ex: ":1") which sometimes get appended by platforms
  s = s.replace(/:\d+$/, '');

  // If this looks like an absolute or protocol-relative URL, keep it
  if (/^https?:\/\//i.test(s) || /^\/\//.test(s)) return s || null;

  // Otherwise strip leading slashes for storage paths
  s = s.replace(/^\/+/, '');

  s = s.trim();
  return s || null;
};

/**
 * Validate that a value is a usable image source:
 * - Accepts data:image/...;base64,... when base64 payload appears valid
 * - Accepts http(s) absolute URLs
 * - Accepts protocol-relative URLs and root-relative paths
 */
export function isValidImageUrl(raw?: string | null): boolean {
  const s = sanitizeImageUrl(raw);
  if (!s) return false;

  // Data URI validation
  if (/^data:image\/[a-zA-Z0-9.+-]+;base64,/.test(s)) {
    const m = s.match(/^data:image\/[a-zA-Z0-9.+-]+;base64,(.*)$/);
    if (!m || !m[1]) return false;
    const body = m[1].replace(/\s+/g, '');
    return body.length >= 20 && /^[A-Za-z0-9+/=]+$/.test(body);
  }

  // Absolute http(s)
  if (/^https?:\/\//i.test(s)) return true;

  // Protocol-relative
  if (/^\/\//.test(s)) return true;

  // Root-relative path (allow /path/to/image.png or relative storage paths)
  if (/^[\w\-\.\/~][\w\-\.\/~]*\.(png|jpg|jpeg|gif|webp|svg)(\?.*)?$/i.test(s) || s.startsWith('/')) return true;

  return false;
}

// Default export as a convenience for import styles that expect a default
export default { sanitizeImageUrl, isValidImageUrl };
