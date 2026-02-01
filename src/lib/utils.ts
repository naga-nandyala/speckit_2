/**
 * Utility functions for formatting and display
 */

/**
 * Formats a number as USD currency.
 * @param amount - The amount to format
 * @returns Formatted currency string (e.g., "$45.50")
 */
export function formatCurrency(amount: number): string {
  const formatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })

  return formatter.format(amount)
}

/**
 * Formats an ISO 8601 date string for display.
 * @param isoString - ISO date string (YYYY-MM-DD or full ISO timestamp)
 * @returns Formatted date string (e.g., "Feb 1, 2026")
 */
export function formatDate(isoString: string): string {
  const formatter = new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })

  return formatter.format(new Date(isoString))
}
