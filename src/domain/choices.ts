/**
 * True only when `value` is one of the exact string options.
 * Unlike `options.includes(String(value))`, values that merely coerce to an option
 * (such as `['walking']` or an object with a matching `toString`) are rejected.
 */
export function isOneOf<T extends string>(options: readonly T[], value: unknown): value is T {
  return typeof value === 'string' && (options as readonly string[]).includes(value);
}
