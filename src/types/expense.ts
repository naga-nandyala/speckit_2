/**
 * Core types and interfaces for the Personal Expense Tracker
 */

/**
 * Predefined expense categories.
 * User cannot create custom categories in MVP.
 */
export const EXPENSE_CATEGORIES = [
  'Food',
  'Transportation',
  'Entertainment',
  'Shopping',
  'Bills',
  'Other'
] as const

export type ExpenseCategory = typeof EXPENSE_CATEGORIES[number]

/**
 * Core Expense entity representing a single spending transaction.
 */
export interface Expense {
  /** Unique identifier (UUID v4) */
  id: string

  /** Amount in USD, positive number with max 2 decimal places */
  amount: number

  /** Date of expense in ISO 8601 format (YYYY-MM-DD) */
  date: string

  /** Optional category from predefined list */
  category: ExpenseCategory | null

  /** Optional user description, max 500 characters */
  description: string

  /** Timestamp when expense was created (ISO 8601) */
  createdAt: string
}

/**
 * Input data for creating a new expense (before validation).
 */
export interface CreateExpenseInput {
  amount: string | number
  date: string
  category?: ExpenseCategory | null
  description?: string
}

/**
 * Validated expense data ready for storage.
 */
export interface ValidatedExpense {
  id: string
  amount: number
  date: string
  category: ExpenseCategory | null
  description: string
  createdAt: string
}

/**
 * Breakdown by category for dashboard display.
 */
export interface CategoryBreakdown {
  category: ExpenseCategory
  total: number
  count: number
  percentage: number // Percentage of total spending
}

/**
 * Aggregated statistics calculated from expense list, used for dashboard display.
 */
export interface ExpenseSummary {
  /** Total amount across all expenses */
  totalAmount: number

  /** Total number of expenses */
  expenseCount: number

  /** Breakdown by category (sorted by total descending) */
  categoryBreakdown: CategoryBreakdown[]

  /** Most recent 10 expenses (sorted by date descending) */
  recentExpenses: Expense[]

  /** Average expense amount */
  averageExpense: number

  /** Date range of all expenses */
  dateRange: {
    start: string | null // ISO 8601 date
    end: string | null   // ISO 8601 date
  }
}
