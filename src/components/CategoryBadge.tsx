/**
 * Category badge component with color-coded styling
 */
import type { ExpenseCategory } from '@/types/expense'

interface CategoryBadgeProps {
  category: ExpenseCategory | null
}

const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  Food: 'bg-green-100 text-green-800 border-green-300',
  Transportation: 'bg-blue-100 text-blue-800 border-blue-300',
  Entertainment: 'bg-purple-100 text-purple-800 border-purple-300',
  Shopping: 'bg-orange-100 text-orange-800 border-orange-300',
  Bills: 'bg-red-100 text-red-800 border-red-300',
  Other: 'bg-gray-100 text-gray-800 border-gray-300'
}

export function CategoryBadge({ category }: CategoryBadgeProps) {
  if (!category) {
    return (
      <span className="inline-block px-2 py-1 text-xs font-medium rounded border bg-gray-50 text-gray-500 border-gray-200">
        Uncategorized
      </span>
    )
  }

  const colorClass = CATEGORY_COLORS[category]

  return (
    <span className={`inline-block px-2 py-1 text-xs font-medium rounded border ${colorClass}`}>
      {category}
    </span>
  )
}
