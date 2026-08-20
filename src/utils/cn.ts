/**
 * Merge class names (simple replacement for clsx/twMerge for our use).
 * Filters falsy values and joins with space.
 */
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}
