/**
 * Dashboard component showing spending summary and insights
 */
'use client'

import { useEffect, useState } from 'react'
import { getAllExpenses } from '@/lib/storage'
import { calculateSummary } from '@/server/services/expenseService'
import type { ExpenseSummary } from '@/types/expense'
import { formatCurrency, formatDate } from '@/lib/utils'
import { CategoryBadge } from './CategoryBadge'
import Link from 'next/link'

export function Dashboard() {
  const [summary, setSummary] = useState<ExpenseSummary | null>(null)
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    // Load expenses and calculate summary (SSR-safe)
    const expenses = getAllExpenses()
    const calculated = calculateSummary(expenses)
    setSummary(calculated)
    setIsLoaded(true)
  }, [])

  if (!isLoaded) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent"></div>
        <p className="mt-4 text-gray-600">Loading dashboard...</p>
      </div>
    )
  }

  if (!summary || summary.expenseCount === 0) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Welcome to Expense Tracker!</h2>
        <p className="text-gray-600 mb-6">You haven't tracked any expenses yet. Start now to see your spending patterns.</p>
        <Link
          href="/expenses/add"
          className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
        >
          Add Your First Expense
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Total Spending Section */}
      <div className="bg-gradient-to-br from-blue-500 to-blue-700 text-white rounded-lg p-8 shadow-lg">
        <h2 className="text-lg opacity-90 mb-2">Total Spending</h2>
        <p className="text-5xl font-bold mb-2">{formatCurrency(summary.totalAmount)}</p>
        <div className="flex items-center gap-4 text-sm opacity-90">
          <span>{summary.expenseCount} {summary.expenseCount === 1 ? 'expense' : 'expenses'}</span>
          <span>•</span>
          <span>Avg {formatCurrency(summary.averageExpense)}</span>
          {summary.dateRange.start && summary.dateRange.end && (
            <>
              <span>•</span>
              <span>
                {formatDate(summary.dateRange.start)} to {formatDate(summary.dateRange.end)}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Category Breakdown Section */}
      {summary.categoryBreakdown.length > 0 && (
        <div className="bg-white rounded-lg p-6 shadow">
          <h3 className="text-xl font-semibold mb-4">Spending by Category</h3>
          <div className="space-y-4">
            {summary.categoryBreakdown.map(cat => (
              <div key={cat.category}>
                <div className="flex justify-between items-center text-sm mb-2">
                  <div className="flex items-center gap-2">
                    <CategoryBadge category={cat.category} />
                    <span className="text-gray-600">
                      {cat.count} {cat.count === 1 ? 'expense' : 'expenses'}
                    </span>
                  </div>
                  <span className="font-semibold text-gray-900">
                    {formatCurrency(cat.total)} ({cat.percentage.toFixed(1)}%)
                  </span>
                </div>
                <div className="bg-gray-200 rounded-full h-3 overflow-hidden">
                  <div
                    className="bg-blue-600 h-3 rounded-full transition-all duration-500"
                    style={{ width: `${cat.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Expenses Section */}
      {summary.recentExpenses.length > 0 && (
        <div className="bg-white rounded-lg p-6 shadow">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold">Recent Expenses</h3>
            {summary.expenseCount > 10 && (
              <Link
                href="/expenses"
                className="text-sm text-blue-600 hover:text-blue-800 font-medium"
              >
                View All →
              </Link>
            )}
          </div>
          <div className="space-y-3">
            {summary.recentExpenses.map(expense => (
              <div
                key={expense.id}
                className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <CategoryBadge category={expense.category} />
                    <span className="text-xs text-gray-500">{formatDate(expense.date)}</span>
                  </div>
                  <p className="text-gray-800">
                    {expense.description || <span className="text-gray-400 italic">No description</span>}
                  </p>
                </div>
                <p className="text-lg font-bold text-gray-900 ml-4">
                  {formatCurrency(expense.amount)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
