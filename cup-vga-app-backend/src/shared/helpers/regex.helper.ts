/**
 * Escapes regex special characters in user input before using it to build a
 * MongoDB `$regex` query — prevents ReDoS / invalid-pattern errors.
 */
export const escapeRegex = (value: string): string =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
