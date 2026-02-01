/**
 * Client-side localStorage wrapper for expense persistence
 */
import type { Expense } from '@/types/expense'

const STORAGE_KEY = 'expense-tracker:expenses'

/**
 * Retrieves all expenses from localStorage.
 * @returns Array of expenses, or empty array if none exist or on error
 */
export function getAllExpenses(): Expense[] {
  try {
    if (typeof window === 'undefined') {
      return [] // SSR safety
    }

    const data = localStorage.getItem(STORAGE_KEY)
    if (!data) return []

    const parsed = JSON.parse(data)
    return Array.isArray(parsed) ? parsed : []
  } catch (error) {
    console.error('Failed to read expenses from localStorage:', error)
    return []
  }
}

/**
 * Saves all expenses to localStorage.
 * @param expenses - Array of expenses to save
 * @throws Error if storage quota exceeded or localStorage unavailable
 */
export function saveExpenses(expenses: Expense[]): void {
  try {
    if (typeof window === 'undefined') {
      throw new Error('localStorage is not available in server environment')
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses))
  } catch (error) {
    if (error instanceof DOMException && error.name === 'QuotaExceededError') {
      throw new Error('Storage quota exceeded. Please delete old expenses.')
    }
    throw new Error('Failed to save expenses')
  }
}

/**
 * Adds a new expense to localStorage.
 * @param expense - The expense to add
 */
export function addExpense(expense: Expense): void {
  const expenses = getAllExpenses()
  expenses.push(expense)
  saveExpenses(expenses)
}

/**
 * Deletes an expense from localStorage by ID.
 * @param id - The ID of the expense to delete
 */
export function deleteExpense(id: string): void {
  const expenses = getAllExpenses()
  const filtered = expenses.filter(e => e.id !== id)
  saveExpenses(filtered)
}
