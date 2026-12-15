const BDT_FORMATTER = new Intl.NumberFormat("en-BD", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/**
 * Formats an amount in Bangladesh Taka (BDT) for UI display.
 */
export function formatBdt(amount: number): string {
  return `৳ ${BDT_FORMATTER.format(amount)}`;
}

/**
 * Returns the current calendar date (YYYY-MM-DD) in Asia/Dhaka (UTC+6).
 */
export function getDhakaTodayDateString(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}
