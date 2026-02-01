/**
 * Business logic for expense operations
 */
import type { Expense, ExpenseSummary, CategoryBreakdown, ExpenseCategory } from '@/types/expense'

/**
 * Calculates summary statistics from an array of expenses.
 * Implements the logic from data-model.md:
 * - Total amount and count
 * - Category breakdown with percentages
 * - Recent 10 expenses
 * - Average expense
 * - Date range
 *
 * @param expenses - Array of expenses to analyze
 * @returns ExpenseSummary with calculated statistics
 */
export function calculateSummary(expenses: Expense[]): ExpenseSummary {
  if (expenses.length === 0) {
    return {
      totalAmount: 0,
      expenseCount: 0,
      categoryBreakdown: [],
      recentExpenses: [],
      averageExpense: 0,
      dateRange: { start: null, end: null }
    }
  }

  // Sort by date descending
  const sorted = [...expenses].sort((a, b) =>
    new Date(b.date).getTime() - new Date(a.date).getTime()
  )

  // Total amount
  const totalAmount = expenses.reduce((sum, exp) => sum + exp.amount, 0)

  // Category breakdown
  const categoryMap = new Map<ExpenseCategory, { total: number, count: number }>()

  expenses.forEach(exp => {
    if (exp.category) {
      const current = categoryMap.get(exp.category) || { total: 0, count: 0 }
      categoryMap.set(exp.category, {
        total: current.total + exp.amount,
        count: current.count + 1
      })
    }
  })

  const categoryBreakdown: CategoryBreakdown[] = Array.from(categoryMap.entries())
    .map(([category, data]) => ({
      category,
      total: data.total,
      count: data.count,
      percentage: (data.total / totalAmount) * 100
    }))
    .sort((a, b) => b.total - a.total)

  // Recent expenses (last 10)
  const recentExpenses = sorted.slice(0, 10)

  // Average
  const averageExpense = totalAmount / expenses.length

  // Date range
  const dates = expenses.map(e => new Date(e.date).getTime())
  const dateRange = {
    start: new Date(Math.min(...dates)).toISOString().split('T')[0],
    end: new Date(Math.max(...dates)).toISOString().split('T')[0]
  }

  return {
    totalAmount,
    expenseCount: expenses.length,
    categoryBreakdown,
    recentExpenses,
    averageExpense,
    dateRange
  }
}
