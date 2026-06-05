/**
 * Converts a free-text feature name into a filesystem-safe slug.
 * "Semantic Search for Support Tickets" → "semantic-search-for-support-tickets"
 */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')   // drop punctuation
    .replace(/\s+/g, '-')           // spaces → hyphens
    .replace(/-+/g, '-')            // collapse repeats
    .replace(/^-|-$/g, '');         // trim edge hyphens
}

/**
 * Title-cases a slug for use in headings.
 * "semantic-search" → "Semantic Search"
 */
export function titleize(input: string): string {
  return input
    .split(/[-\s]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}
