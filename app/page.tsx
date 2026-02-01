/**
 * Homepage - Dashboard view
 */
import { Dashboard } from '@/components/Dashboard'

export default function Home() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-gray-600 mt-1">Track your spending and financial patterns</p>
      </div>

      <Dashboard />
    </div>
  )
}
