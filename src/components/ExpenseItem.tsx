/**
 * Single expense item display component
 */
import type { Expense } from '@/types/expense'
import { formatCurrency, formatDate } from '@/lib/utils'
import { CategoryBadge } from './CategoryBadge'

interface ExpenseItemProps {
  expense: Expense
  onDelete?: (id: string) => void
}

export function ExpenseItem({ expense, onDelete }: ExpenseItemProps) {
  return (
    <div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow bg-white">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <CategoryBadge category={expense.category} />
            <span className="text-sm text-gray-600">{formatDate(expense.date)}</span>
          </div>

          <p className="text-gray-800 mb-1">
            {expense.description || <span className="text-gray-400 italic">No description</span>}
          </p>

          <p className="text-2xl font-bold text-gray-900">
            {formatCurrency(expense.amount)}
          </p>
        </div>

        {onDelete && (
          <button
            onClick={() => onDelete(expense.id)}
            className="ml-4 px-3 py-1 text-sm text-red-600 hover:bg-red-50 rounded border border-red-300 hover:border-red-400 transition-colors"
            aria-label="Delete expense"
          >
            Delete
          </button>
        )}
      </div>
    </div>
  )
}
