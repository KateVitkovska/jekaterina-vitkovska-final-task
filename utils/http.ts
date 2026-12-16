/**
 * HTTP statuses that mean "temporary server problem, try again":
 * 429 Too Many Requests and every 5xx server error.
 */
export function isTemporaryServerError(status: number): boolean {
  return status === 429 || status >= 500;
}