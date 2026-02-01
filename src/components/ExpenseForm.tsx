/**
 * Form component for adding a new expense
 */
'use client'

import { useActionState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { addExpense as addExpenseAction } from '@/app/actions/expenses'
import { addExpense as addExpenseToStorage } from '@/lib/storage'
import { EXPENSE_CATEGORIES } from '@/types/expense'

export function ExpenseForm() {
  const router = useRouter()
  const [state, formAction, isPending] = useActionState(addExpenseAction, null)

  // Handle successful submission
  useEffect(() => {
    if (state && 'success' in state && state.success) {
      // Save to localStorage
      try {
        addExpenseToStorage(state.expense)
        // Redirect to dashboard
        router.push('/')
      } catch (error) {
        alert('Failed to save expense: ' + (error instanceof Error ? error.message : 'Unknown error'))
      }
    }
  }, [state, router])

  // Get today's date for default value
  const today = new Date().toISOString().split('T')[0]

  return (
    <form action={formAction} className="space-y-4 max-w-md">
      {/* Amount */}
      <div>
        <label htmlFor="amount" className="block text-sm font-medium mb-1">
          Amount *
        </label>
        <input
          type="number"
          id="amount"
          name="amount"
          step="0.01"
          min="0.01"
          max="999999999"
          required
          disabled={isPending}
          className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="45.50"
        />
        {state && !state.success && state.fieldErrors?.amount && (
          <p className="text-red-600 text-sm mt-1">{state.fieldErrors.amount}</p>
        )}
      </div>

      {/* Date */}
      <div>
        <label htmlFor="date" className="block text-sm font-medium mb-1">
          Date *
        </label>
        <input
          type="date"
          id="date"
          name="date"
          defaultValue={today}
          required
          disabled={isPending}
          className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {state && !state.success && state.fieldErrors?.date && (
          <p className="text-red-600 text-sm mt-1">{state.fieldErrors.date}</p>
        )}
      </div>

      {/* Category */}
      <div>
        <label htmlFor="category" className="block text-sm font-medium mb-1">
          Category
        </label>
        <select
          id="category"
          name="category"
          disabled={isPending}
          className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">None</option>
          {EXPENSE_CATEGORIES.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
        {state && !state.success && state.fieldErrors?.category && (
          <p className="text-red-600 text-sm mt-1">{state.fieldErrors.category}</p>
        )}
      </div>

      {/* Description */}
      <div>
        <label htmlFor="description" className="block text-sm font-medium mb-1">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          maxLength={500}
          rows={3}
          disabled={isPending}
          className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Lunch at cafe"
        />
        {state && !state.success && state.fieldErrors?.description && (
          <p className="text-red-600 text-sm mt-1">{state.fieldErrors.description}</p>
        )}
      </div>

      {/* Form-level errors */}
      {state && !state.success && state.fieldErrors?._form && (
        <div className="p-3 bg-red-50 border border-red-200 rounded text-red-800 text-sm">
          {state.fieldErrors._form}
        </div>
      )}

      {/* Submit button */}
      <button
        type="submit"
        disabled={isPending}
        className="w-full bg-blue-600 text-white px-4 py-2 rounded font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
      >
        {isPending ? 'Saving...' : 'Save Expense'}
      </button>
    </form>
  )
}
