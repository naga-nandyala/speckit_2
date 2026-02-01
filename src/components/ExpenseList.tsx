/**
 * Expense list component with sorting and delete functionality
 */
'use client'

import { useEffect, useState } from 'react'
import { getAllExpenses, deleteExpense } from '@/lib/storage'
import type { Expense } from '@/types/expense'
import { ExpenseItem } from './ExpenseItem'

export function ExpenseList() {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    // Load expenses from localStorage (SSR-safe)
    const data = getAllExpenses()
    // Sort by date descending (most recent first)
    const sorted = data.sort((a, b) =>
      new Date(b.date).getTime() - new Date(a.date).getTime()
    )
    setExpenses(sorted)
    setIsLoaded(true)
  }, [])

  const handleDelete = (id: string) => {
    if (confirm('Delete this expense? This cannot be undone.')) {
      try {
        deleteExpense(id)
        setExpenses(expenses.filter(e => e.id !== id))
      } catch (error) {
        alert('Failed to delete expense: ' + (error instanceof Error ? error.message : 'Unknown error'))
      }
    }
  }

  if (!isLoaded) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent"></div>
        <p className="mt-4 text-gray-600">Loading expenses...</p>
      </div>
    )
  }

  if (expenses.length === 0) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
        <p className="text-xl text-gray-600 mb-4">No expenses yet</p>
        <p className="text-gray-500 mb-6">Start tracking your spending by adding your first expense!</p>
        <a
          href="/expenses/add"
          className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
        >
          Add Your First Expense
        </a>
      </div>
    )
  }

  return (
    <div>
      <p className="text-gray-600 mb-4">
        Showing {expenses.length} {expenses.length === 1 ? 'expense' : 'expenses'} (sorted by date, newest first)
      </p>
      <div className="space-y-3">
        {expenses.map(expense => (
          <ExpenseItem
            key={expense.id}
            expense={expense}
            onDelete={handleDelete}
          />
        ))}
      </div>
    </div>
  )
}
