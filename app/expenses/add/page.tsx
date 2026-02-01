/**
 * Add Expense page
 */
import { ExpenseForm } from '@/components/ExpenseForm'
import Link from 'next/link'

export default function AddExpensePage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="mb-6">
        <Link
          href="/"
          className="text-blue-600 hover:text-blue-800 text-sm mb-2 inline-block"
        >
          ← Back to Dashboard
        </Link>
        <h1 className="text-3xl font-bold">Add Expense</h1>
      </div>

      <ExpenseForm />
    </div>
  )
}
