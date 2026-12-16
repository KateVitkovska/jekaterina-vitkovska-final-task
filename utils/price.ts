/** Converts a price label like "Rs. 1000" into the number 1000. */
export function parsePrice(text: string): number {
  const digits = text.replace(/\D/g, '');
  if (!digits) {
    throw new Error(`Cannot parse a price from "${text}"`);
  }
  return Number(digits);
}