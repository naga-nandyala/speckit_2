# Quickstart Guide: Personal Expense Tracker

**Feature**: 001-expense-tracker
**Date**: 2026-02-01
**Audience**: Developers integrating with or extending this feature

## Overview

This guide provides practical integration scenarios, code examples, and user journeys for the Personal Expense Tracker feature. Use this as a reference for understanding how components interact and how users experience the application.

---

## User Journeys

### Journey 1: First-Time User (Empty State)

**Goal**: Add first expense and see it on dashboard

**Steps**:
1. User opens app at `/`
2. Dashboard shows empty state: "$0.00 total, no expenses yet"
3. User clicks "Add Expense" button
4. Navigates to `/expenses/add`
5. Fills form:
   - Amount: 45.50
   - Date: (defaults to today)
   - Category: Food
   - Description: "Lunch at cafe"
6. Clicks "Save Expense"
7. Form submits to Server Action
8. Server Action validates and returns validated expense
9. Client saves to localStorage
10. Redirects to dashboard `/`
11. Dashboard shows:
    - Total: $45.50
    - Category breakdown: Food 100% ($45.50)
    - Recent expenses: 1 entry visible

**Key Components**:
- `app/page.tsx` (Dashboard)
- `app/expenses/add/page.tsx` (Add form)
- `src/components/Dashboard.tsx`
- `src/components/ExpenseForm.tsx`
- `app/actions/expenses.ts` (Server Action)
- `src/lib/storage.ts` (localStorage wrapper)

---

### Journey 2: Regular User (Adding Multiple Expenses)

**Goal**: Track daily spending across categories

**Steps**:
1. User opens app, sees previous expenses
2. Adds expense: $12.50, Coffee, Food
3. Dashboard updates: Total $58.00 (previous + new)
4. Adds expense: $50.00, Gas, Transportation
5. Dashboard updates: Total $108.00
6. Category breakdown shows:
   - Food: 54.6% ($59.00)
   - Transportation: 45.4% ($49.00)
7. User clicks "View All Expenses"
8. Navigates to `/expenses`
9. Sees list sorted by date (newest first)

**Performance Check**:
- Form submission: <500ms
- Dashboard calculation: <100ms (for <1000 expenses)
- List rendering: <2s (per success criteria)

---

### Journey 3: Correcting a Mistake (Delete Expense)

**Goal**: Remove incorrectly entered expense

**Steps**:
1. User views expense list at `/expenses`
2. Spots duplicate entry: "Lunch at cafe" $45.50
3. Clicks "Delete" button on duplicate
4. Confirmation dialog appears: "Delete this expense? This cannot be undone."
5. User confirms
6. Client removes expense from state
7. Updates localStorage
8. List re-renders without deleted expense
9. Dashboard totals recalculate automatically

**Edge Case**: User accidentally deletes correct expense
- Solution (future): Add "Undo" functionality with 5-second timeout
- MVP: User must manually re-add expense

---

### Journey 4: Viewing Spending Patterns

**Goal**: Understand spending breakdown by category

**Steps**:
1. User opens dashboard after 2 weeks of tracking
2. Sees total: $1,245.60
3. Category breakdown displayed as horizontal bar chart:
   - Food: $485.20 (39%)
   - Bills: $400.00 (32%)
   - Transportation: $180.40 (14%)
   - Entertainment: $120.00 (10%)
   - Shopping: $60.00 (5%)
4. Recent expenses section shows last 10 entries
5. User notes high Food spending, decides to cut back

**Insights Provided**:
- Total spending
- Category distribution (visual)
- Recent activity (chronological)
- Average per expense (displayed below total)

---

## Integration Scenarios

### Scenario 1: Adding a New Component That Reads Expenses

**Use Case**: Create a monthly report component

**Implementation**:

```tsx
// src/components/MonthlyReport.tsx
'use client'

import { useEffect, useState } from 'react'
import { getAllExpenses } from '@/lib/storage'
import type { Expense } from '@/types/expense'

export function MonthlyReport({ month, year }: { month: number, year: number }) {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [total, setTotal] = useState(0)

  useEffect(() => {
    const allExpenses = getAllExpenses()

    // Filter by month/year
    const filtered = allExpenses.filter(exp => {
      const date = new Date(exp.date)
      return date.getMonth() === month && date.getFullYear() === year
    })

    const monthTotal = filtered.reduce((sum, exp) => sum + exp.amount, 0)

    setExpenses(filtered)
    setTotal(monthTotal)
  }, [month, year])

  return (
    <div>
      <h2>{new Date(year, month).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</h2>
      <p>Total: ${total.toFixed(2)}</p>
      <p>Expenses: {expenses.length}</p>
    </div>
  )
}
```

**Key Points**:
- Mark component `'use client'` (localStorage access)
- Use `useEffect` to read after mount (SSR compatibility)
- Call `getAllExpenses()` from storage wrapper
- Filter/transform data as needed

---

### Scenario 2: Creating a Custom Server Action

**Use Case**: Validate bulk expense import from CSV

**Implementation**:

```typescript
// app/actions/bulk-import.ts
'use server'

import { CreateExpenseSchema } from '@/server/models/expense'
import { z } from 'zod'

export async function validateBulkExpenses(csvData: string) {
  const lines = csvData.split('\n').slice(1) // Skip header
  const results = []

  for (const line of lines) {
    const [amount, date, category, description] = line.split(',')

    try {
      const validated = CreateExpenseSchema.parse({
        amount: parseFloat(amount),
        date,
        category: category || null,
        description: description || ''
      })

      results.push({ success: true, data: validated })
    } catch (error) {
      if (error instanceof z.ZodError) {
        results.push({ success: false, error: error.errors })
      }
    }
  }

  return results
}
```

**Key Points**:
- Reuse existing `CreateExpenseSchema` for validation
- Return structured results (success + data or error)
- Client handles storage after validation

---

### Scenario 3: Extending with Backend API (Future)

**Use Case**: Replace localStorage with REST API

**Migration Steps**:

1. **Add API routes**:
```typescript
// app/api/expenses/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getAllExpenses, addExpense } from '@/server/services/expenseService'

export async function GET() {
  const expenses = await getAllExpenses() // Now reads from DB
  return NextResponse.json(expenses)
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const expense = await addExpense(body)
  return NextResponse.json(expense)
}
```

2. **Update service layer**:
```typescript
// src/server/services/expenseService.ts
import { db } from '@/server/db'

export async function getAllExpenses() {
  return db.expense.findMany({ orderBy: { date: 'desc' } })
}

export async function addExpense(data: CreateExpenseData) {
  return db.expense.create({ data })
}
```

3. **Update client components**:
```typescript
// src/lib/storage.ts
export async function getAllExpenses(): Promise<Expense[]> {
  if (typeof window === 'undefined') return []

  // Check if API is available
  if (process.env.NEXT_PUBLIC_USE_API === 'true') {
    const response = await fetch('/api/expenses')
    return response.json()
  }

  // Fallback to localStorage
  const data = localStorage.getItem(STORAGE_KEY)
  return data ? JSON.parse(data) : []
}
```

**Key Points**:
- Service layer abstracts storage mechanism
- Client code unchanged (same function signatures)
- Feature flag for gradual rollout
- localStorage remains fallback

---

## Code Examples

### Example 1: Using ExpenseForm Component

```tsx
// app/expenses/add/page.tsx
import { ExpenseForm } from '@/components/ExpenseForm'
import { addExpense } from '@/app/actions/expenses'

export default function AddExpensePage() {
  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Add Expense</h1>
      <ExpenseForm action={addExpense} />
    </div>
  )
}
```

```tsx
// src/components/ExpenseForm.tsx
'use client'

import { useFormState } from 'react-dom'
import { EXPENSE_CATEGORIES } from '@/types/expense'

export function ExpenseForm({ action }: { action: any }) {
  const [state, formAction] = useFormState(action, null)

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label htmlFor="amount">Amount *</label>
        <input
          type="number"
          id="amount"
          name="amount"
          step="0.01"
          min="0.01"
          required
          className="w-full border p-2 rounded"
        />
        {state?.fieldErrors?.amount && (
          <p className="text-red-600 text-sm">{state.fieldErrors.amount}</p>
        )}
      </div>

      <div>
        <label htmlFor="date">Date *</label>
        <input
          type="date"
          id="date"
          name="date"
          defaultValue={new Date().toISOString().split('T')[0]}
          required
          className="w-full border p-2 rounded"
        />
      </div>

      <div>
        <label htmlFor="category">Category</label>
        <select id="category" name="category" className="w-full border p-2 rounded">
          <option value="">None</option>
          {EXPENSE_CATEGORIES.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          name="description"
          maxLength={500}
          className="w-full border p-2 rounded"
        />
      </div>

      <button
        type="submit"
        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
      >
        Save Expense
      </button>
    </form>
  )
}
```

---

### Example 2: Displaying Expense List

```tsx
// src/components/ExpenseList.tsx
'use client'

import { useEffect, useState } from 'react'
import { getAllExpenses, deleteExpense } from '@/lib/storage'
import type { Expense } from '@/types/expense'
import { ExpenseItem } from './ExpenseItem'

export function ExpenseList() {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    const data = getAllExpenses()
    setExpenses(data.sort((a, b) =>
      new Date(b.date).getTime() - new Date(a.date).getTime()
    ))
    setIsLoaded(true)
  }, [])

  const handleDelete = (id: string) => {
    if (confirm('Delete this expense? This cannot be undone.')) {
      deleteExpense(id)
      setExpenses(expenses.filter(e => e.id !== id))
    }
  }

  if (!isLoaded) {
    return <div>Loading...</div>
  }

  if (expenses.length === 0) {
    return <div>No expenses yet. Add your first expense!</div>
  }

  return (
    <div className="space-y-2">
      {expenses.map(expense => (
        <ExpenseItem
          key={expense.id}
          expense={expense}
          onDelete={() => handleDelete(expense.id)}
        />
      ))}
    </div>
  )
}
```

---

### Example 3: Dashboard with Summary

```tsx
// src/components/Dashboard.tsx
'use client'

import { useEffect, useState } from 'react'
import { getAllExpenses } from '@/lib/storage'
import { calculateSummary } from '@/server/services/expenseService'
import type { ExpenseSummary } from '@/types/expense'
import { formatCurrency } from '@/lib/utils'

export function Dashboard() {
  const [summary, setSummary] = useState<ExpenseSummary | null>(null)

  useEffect(() => {
    const expenses = getAllExpenses()
    const calculated = calculateSummary(expenses)
    setSummary(calculated)
  }, [])

  if (!summary) {
    return <div>Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="bg-blue-100 p-6 rounded">
        <h2 className="text-3xl font-bold">
          {formatCurrency(summary.totalAmount)}
        </h2>
        <p className="text-gray-600">Total Spending</p>
        <p className="text-sm">
          {summary.expenseCount} expenses • Avg {formatCurrency(summary.averageExpense)}
        </p>
      </div>

      {summary.categoryBreakdown.length > 0 && (
        <div>
          <h3 className="text-xl font-semibold mb-2">By Category</h3>
          {summary.categoryBreakdown.map(cat => (
            <div key={cat.category} className="mb-2">
              <div className="flex justify-between text-sm mb-1">
                <span>{cat.category}</span>
                <span>{formatCurrency(cat.total)} ({cat.percentage.toFixed(1)}%)</span>
              </div>
              <div className="bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full"
                  style={{ width: `${cat.percentage}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      <div>
        <h3 className="text-xl font-semibold mb-2">Recent Expenses</h3>
        {summary.recentExpenses.map(exp => (
          <div key={exp.id} className="border-b py-2 flex justify-between">
            <div>
              <p className="font-medium">{exp.description || 'No description'}</p>
              <p className="text-sm text-gray-600">
                {exp.category} • {new Date(exp.date).toLocaleDateString()}
              </p>
            </div>
            <p className="font-bold">{formatCurrency(exp.amount)}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
```

---

## Testing Scenarios

### Unit Test: Expense Validation

```typescript
// __tests__/server/models/expense.test.ts
import { describe, it, expect } from 'vitest'
import { CreateExpenseSchema } from '@/server/models/expense'

describe('CreateExpenseSchema', () => {
  it('accepts valid expense', () => {
    const valid = {
      amount: 45.50,
      date: '2026-02-01',
      category: 'Food',
      description: 'Lunch'
    }

    const result = CreateExpenseSchema.parse(valid)
    expect(result.amount).toBe(45.50)
  })

  it('rejects negative amount', () => {
    const invalid = {
      amount: -10,
      date: '2026-02-01'
    }

    expect(() => CreateExpenseSchema.parse(invalid)).toThrow()
  })

  it('rejects invalid date format', () => {
    const invalid = {
      amount: 45.50,
      date: '02/01/2026' // Wrong format
    }

    expect(() => CreateExpenseSchema.parse(invalid)).toThrow('Date must be in YYYY-MM-DD format')
  })
})
```

---

### Integration Test: Add and Retrieve Expense

```typescript
// __tests__/integration/expense-flow.test.ts
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { getAllExpenses, addExpense } from '@/lib/storage'

describe('Expense Flow', () => {
  beforeEach(() => {
    // Mock localStorage
    const store: Record<string, string> = {}
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store[key] || null,
      setItem: (key: string, value: string) => { store[key] = value },
      removeItem: (key: string) => { delete store[key] },
      clear: () => { Object.keys(store).forEach(k => delete store[k]) }
    })
  })

  it('adds and retrieves expense', () => {
    const expense = {
      id: '123',
      amount: 45.50,
      date: '2026-02-01',
      category: 'Food' as const,
      description: 'Lunch',
      createdAt: new Date().toISOString()
    }

    addExpense(expense)
    const expenses = getAllExpenses()

    expect(expenses).toHaveLength(1)
    expect(expenses[0].amount).toBe(45.50)
  })
})
```

---

## Performance Guidelines

### Optimization Checklist

✅ Use `useEffect` with empty dependency array for initial data load
✅ Memoize expensive calculations with `useMemo`:
```tsx
const summary = useMemo(() => calculateSummary(expenses), [expenses])
```
✅ Debounce search/filter inputs (if added)
✅ Lazy load expense list (show first 100, load more on scroll)
✅ Avoid unnecessary re-renders with `React.memo`:
```tsx
export const ExpenseItem = React.memo(({ expense, onDelete }) => { ... })
```

### Monitoring Points

- Dashboard load time: Target <2s for 1000 expenses
- Form submission: Target <500ms
- localStorage operations: Target <100ms
- Category calculation: Target <50ms

---

## Troubleshooting

### Issue: "localStorage is not defined"

**Cause**: Accessing localStorage in Server Component or during SSR

**Solution**: Mark component with `'use client'` and use `useEffect`:
```tsx
'use client'
import { useEffect, useState } from 'react'

export function MyComponent() {
  const [data, setData] = useState([])

  useEffect(() => {
    const stored = localStorage.getItem('key')
    setData(stored ? JSON.parse(stored) : [])
  }, [])

  return <div>{/* render */}</div>
}
```

---

### Issue: "QuotaExceededError"

**Cause**: localStorage full (5-10MB limit exceeded)

**Solution**: Implement data archival:
```typescript
export function checkStorageQuota() {
  const data = localStorage.getItem(STORAGE_KEY)
  if (!data) return { usage: 0, limit: 5_000_000 }

  const usage = new Blob([data]).size
  const limit = 5_000_000 // 5MB estimate

  return { usage, limit, percentage: (usage / limit) * 100 }
}

// In UI, show warning at 80%:
const { percentage } = checkStorageQuota()
if (percentage > 80) {
  alert('Storage almost full. Consider deleting old expenses.')
}
```

---

### Issue: Hydration mismatch warning

**Cause**: Server renders different content than client (SSR vs localStorage)

**Solution**: Use loading state:
```tsx
const [isLoaded, setIsLoaded] = useState(false)

useEffect(() => {
  // Load data
  setIsLoaded(true)
}, [])

if (!isLoaded) return <div>Loading...</div>
// Now safe to render data-dependent content
```

---

## Next Steps

After reading this guide, you should:

1. ✅ Understand the user journeys and expected behavior
2. ✅ Know how to integrate new components with existing storage layer
3. ✅ Be able to extend with custom Server Actions
4. ✅ Have patterns for testing and performance optimization
5. ✅ Understand migration path to backend APIs (future)

For implementation details, see:
- [plan.md](./plan.md) - Technical architecture
- [data-model.md](./data-model.md) - Data structures and validation
- [tasks.md](./tasks.md) - Implementation task list (generated by `/speckit.tasks`)
