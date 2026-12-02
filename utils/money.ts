/**
 * Reads the first dollar amount in a text, for example "Tax: $2.40", and returns it in cents.
 * Cents are whole numbers, so sums and comparisons have no floating-point errors.
 */
export function toCents(text: string | null): number {
  const match = (text ?? '').match(/\$(\d+(?:\.\d{1,2})?)/);
  if (!match) {
    throw new Error(`No dollar amount found in "${text}"`);
  }
  return Math.round(parseFloat(match[1]) * 100);
}

export function sumCents(values: number[]): number {
  return values.reduce((total, value) => total + value, 0);
}
