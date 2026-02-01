/**
 * Expense history page - displays all expenses
 */
import { ExpenseList } from '@/components/ExpenseList'
import Link from 'next/link'

export default function ExpensesPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold">Expense History</h1>
        <Link
          href="/expenses/add"
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors font-medium"
        >
          Add Expense
        </Link>
      </div>

      <ExpenseList />
    </div>
  )
}
