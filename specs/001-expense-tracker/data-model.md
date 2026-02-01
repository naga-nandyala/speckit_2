# Data Model: Personal Expense Tracker

**Feature**: 001-expense-tracker
**Date**: 2026-02-01
**Status**: Phase 1 Design Complete

## Overview

This document defines the data entities, their relationships, validation rules, and state transitions for the Personal Expense Tracker feature. Since this is a client-side application using localStorage, there is no database schema, but the data structure is formally defined for consistency.

---

## Core Entities

### Expense

Represents a single spending transaction recorded by the user.

#### Fields

| Field | Type | Required | Constraints | Default | Description |
|-------|------|----------|-------------|---------|-------------|
| `id` | string (UUID) | Yes | Unique, immutable | Generated | Primary identifier |
| `amount` | number | Yes | > 0, max 2 decimal places | None | Expense amount in USD |
| `date` | string (ISO 8601) | Yes | Valid date, not in far future | Today | Date of expense |
| `category` | ExpenseCategory | No | Must be from predefined list | null | Expense category |
| `description` | string | No | Max 500 characters | Empty string | User notes |
| `createdAt` | string (ISO 8601) | Yes | Auto-generated | Now | Timestamp of creation |

#### TypeScript Definition

```typescript
// src/types/expense.ts

/**
 * Predefined expense categories.
 * User cannot create custom categories in MVP.
 */
export const EXPENSE_CATEGORIES = [
  'Food',
  'Transportation',
  'Entertainment',
  'Shopping',
  'Bills',
  'Other'
] as const

export type ExpenseCategory = typeof EXPENSE_CATEGORIES[number]

/**
 * Core Expense entity representing a single spending transaction.
 */
export interface Expense {
  /** Unique identifier (UUID v4) */
  id: string

  /** Amount in USD, positive number with max 2 decimal places */
  amount: number

  /** Date of expense in ISO 8601 format (YYYY-MM-DD) */
  date: string

  /** Optional category from predefined list */
  category: ExpenseCategory | null

  /** Optional user description, max 500 characters */
  description: string

  /** Timestamp when expense was created (ISO 8601) */
  createdAt: string
}

/**
 * Input data for creating a new expense (before validation).
 */
export interface CreateExpenseInput {
  amount: string | number
  date: string
  category?: ExpenseCategory | null
  description?: string
}

/**
 * Validated expense data ready for storage.
 */
export interface ValidatedExpense {
  id: string
  amount: number
  date: string
  category: ExpenseCategory | null
  description: string
  createdAt: string
}
```

---

## Validation Rules

### Expense Validation

#### Amount (`amount`)
- **Required**: Yes
- **Type**: Positive number
- **Constraints**:
  - Must be > 0
  - Must be ≤ 999,999,999 (prevent overflow)
  - Max 2 decimal places
  - No negative values
  - No zero values
- **Error Messages**:
  - Empty: "Amount is required"
  - Invalid format: "Amount must be a valid number"
  - Negative/zero: "Amount must be greater than zero"
  - Too many decimals: "Amount must have at most 2 decimal places"
  - Too large: "Amount cannot exceed $999,999,999"

#### Date (`date`)
- **Required**: Yes (defaults to today)
- **Type**: ISO 8601 date string (YYYY-MM-DD)
- **Constraints**:
  - Must be valid date
  - Cannot be more than 10 years in the past
  - Cannot be more than 1 year in the future
- **Error Messages**:
  - Empty: "Date is required"
  - Invalid format: "Date must be in YYYY-MM-DD format"
  - Too old: "Date cannot be more than 10 years in the past"
  - Too far future: "Date cannot be more than 1 year in the future"

#### Category (`category`)
- **Required**: No
- **Type**: One of predefined ExpenseCategory values
- **Constraints**:
  - Must be from EXPENSE_CATEGORIES list if provided
  - Can be null/empty (defaults to null)
- **Error Messages**:
  - Invalid: "Category must be one of: Food, Transportation, Entertainment, Shopping, Bills, Other"

#### Description (`description`)
- **Required**: No
- **Type**: String
- **Constraints**:
  - Max 500 characters
  - Can be empty string
  - Unicode characters allowed (emoji supported)
- **Error Messages**:
  - Too long: "Description cannot exceed 500 characters"

---

## Validation Schema (Zod)

```typescript
// src/server/models/expense.ts
import { z } from 'zod'
import { EXPENSE_CATEGORIES } from '@/types/expense'

/**
 * Zod schema for validating expense creation input.
 */
export const CreateExpenseSchema = z.object({
  amount: z
    .number()
    .or(z.string().transform((val) => parseFloat(val)))
    .pipe(
      z.number()
        .positive('Amount must be greater than zero')
        .max(999_999_999, 'Amount cannot exceed $999,999,999')
        .refine(
          (val) => Number.isFinite(val) && /^\d+(\.\d{1,2})?$/.test(val.toString()),
          'Amount must have at most 2 decimal places'
        )
    ),

  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
    .refine((val) => {
      const date = new Date(val)
      const now = new Date()
      const tenYearsAgo = new Date(now.getFullYear() - 10, now.getMonth(), now.getDate())
      const oneYearFuture = new Date(now.getFullYear() + 1, now.getMonth(), now.getDate())

      return date >= tenYearsAgo && date <= oneYearFuture
    }, 'Date must be within last 10 years and not more than 1 year in future'),

  category: z
    .enum(EXPENSE_CATEGORIES as unknown as [string, ...string[]])
    .nullable()
    .optional()
    .default(null),

  description: z
    .string()
    .max(500, 'Description cannot exceed 500 characters')
    .optional()
    .default('')
})

export type CreateExpenseData = z.infer<typeof CreateExpenseSchema>
```

---

## Derived Entities

### ExpenseSummary

Aggregated statistics calculated from expense list, used for dashboard display.

#### Fields

| Field | Type | Description |
|-------|------|-------------|
| `totalAmount` | number | Sum of all expense amounts |
| `expenseCount` | number | Total number of expenses |
| `categoryBreakdown` | Map<ExpenseCategory, number> | Total amount per category |
| `recentExpenses` | Expense[] | Last 10 expenses by date |
| `averageExpense` | number | Mean expense amount |
| `dateRange` | { start: string, end: string } | Earliest and latest expense dates |

#### TypeScript Definition

```typescript
// src/types/expense.ts

export interface CategoryBreakdown {
  category: ExpenseCategory
  total: number
  count: number
  percentage: number // Percentage of total spending
}

export interface ExpenseSummary {
  /** Total amount across all expenses */
  totalAmount: number

  /** Total number of expenses */
  expenseCount: number

  /** Breakdown by category (sorted by total descending) */
  categoryBreakdown: CategoryBreakdown[]

  /** Most recent 10 expenses (sorted by date descending) */
  recentExpenses: Expense[]

  /** Average expense amount */
  averageExpense: number

  /** Date range of all expenses */
  dateRange: {
    start: string | null // ISO 8601 date
    end: string | null   // ISO 8601 date
  }
}
```

#### Calculation Logic

```typescript
// src/server/services/expenseService.ts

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
```

---

## Entity Relationships

```text
┌─────────────────┐
│     Expense     │ (Core entity, stored in localStorage)
├─────────────────┤
│ id: UUID        │
│ amount: number  │
│ date: ISO string│
│ category: enum  │
│ description: str│
│ createdAt: ISO  │
└─────────────────┘
         │
         │ (aggregated by)
         ▼
┌─────────────────┐
│ ExpenseSummary  │ (Derived, computed on-demand)
├─────────────────┤
│ totalAmount     │
│ expenseCount    │
│ categoryBreakdn │
│ recentExpenses  │
│ averageExpense  │
│ dateRange       │
└─────────────────┘
```

**Notes**:
- No foreign keys (single entity model)
- No relationships between expenses
- ExpenseSummary is calculated, not stored
- Categories are enum values, not separate entity

---

## State Transitions

### Expense Lifecycle

```text
[User Input]
    │
    ▼
[Form Validation]
    │
    ├─ Invalid ──> [Show Errors] ──> [User Corrects]
    │                                       │
    │                                       ▼
    │                               [Revalidate]
    │
    ▼
[Server Action Validation]
    │
    ├─ Invalid ──> [Return Errors] ──> [Display Errors]
    │
    ▼
[Generate UUID + Timestamp]
    │
    ▼
[Return Validated Expense]
    │
    ▼
[Client Receives Data]
    │
    ▼
[Save to localStorage]
    │
    ├─ Success ──> [Update UI] ──> [STORED]
    │
    └─ Error ──> [Show Error Toast]

[STORED]
    │
    ├─ View ──> [Read from localStorage] ──> [Display List]
    │
    └─ Delete ──> [Confirm?]
                      │
                      ├─ No ──> [Cancel]
                      │
                      └─ Yes ──> [Remove from localStorage] ──> [Update UI] ──> [DELETED]
```

### States

| State | Description | User Actions Available |
|-------|-------------|------------------------|
| **Draft** | User is filling form | Edit fields, Submit, Cancel |
| **Validating** | Client/server validation in progress | None (loading) |
| **Invalid** | Validation failed | Edit fields, Resubmit |
| **Stored** | Persisted in localStorage | View, Delete |
| **Deleted** | Removed from localStorage | None (permanent deletion) |

**Notes**:
- No "Pending" state (no async operations)
- No "Editing" state (delete + re-add for MVP)
- No "Archived" state (all expenses visible)

---

## Storage Format

### localStorage Key

```typescript
const STORAGE_KEY = 'expense-tracker:expenses'
```

### Storage Value (JSON Array)

```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "amount": 45.50,
    "date": "2026-02-01",
    "category": "Food",
    "description": "Lunch at cafe",
    "createdAt": "2026-02-01T10:30:00.000Z"
  },
  {
    "id": "7c9e6679-7425-40de-944b-e07fc1f90ae7",
    "amount": 120.00,
    "date": "2026-01-31",
    "category": "Transportation",
    "description": "Gas station",
    "createdAt": "2026-01-31T18:45:00.000Z"
  }
]
```

### Storage Operations

```typescript
// src/lib/storage.ts

const STORAGE_KEY = 'expense-tracker:expenses'

export function getAllExpenses(): Expense[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    if (!data) return []

    const parsed = JSON.parse(data)
    return Array.isArray(parsed) ? parsed : []
  } catch (error) {
    console.error('Failed to read expenses from localStorage:', error)
    return []
  }
}

export function saveExpenses(expenses: Expense[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses))
  } catch (error) {
    if (error instanceof DOMException && error.name === 'QuotaExceededError') {
      throw new Error('Storage quota exceeded. Please delete old expenses.')
    }
    throw new Error('Failed to save expenses')
  }
}

export function addExpense(expense: Expense): void {
  const expenses = getAllExpenses()
  expenses.push(expense)
  saveExpenses(expenses)
}

export function deleteExpense(id: string): void {
  const expenses = getAllExpenses()
  const filtered = expenses.filter(e => e.id !== id)
  saveExpenses(filtered)
}
```

---

## Data Integrity

### Validation Strategy

1. **Client-Side Validation** (Immediate feedback)
   - HTML5 input validation (`required`, `type="number"`, `min`, `max`)
   - JavaScript validation before submission
   - Display inline errors

2. **Server-Side Validation** (Server Action)
   - Zod schema validation
   - Type coercion (string → number)
   - Return typed errors

3. **Storage Validation** (Before localStorage write)
   - Check quota before write
   - Validate JSON serialization
   - Handle storage errors gracefully

### Error Recovery

| Error Type | Detection | Recovery Strategy |
|------------|-----------|-------------------|
| Corrupted localStorage | JSON.parse failure | Clear and start fresh, log error |
| Quota exceeded | DOMException | Show error, suggest deleting old expenses |
| Invalid date format | Zod validation | Reject with error message |
| Negative amount | Zod validation | Reject with error message |
| Private browsing mode | localStorage unavailable | Show warning, use in-memory fallback |

---

## Performance Considerations

### Read Operations

- **List all expenses**: O(n) - read entire array from localStorage
- **Filter by category**: O(n) - filter in memory after reading
- **Sort by date**: O(n log n) - sort in memory after reading
- **Calculate summary**: O(n) - single pass aggregation

### Write Operations

- **Add expense**: O(n) - read all, append, write all
- **Delete expense**: O(n) - read all, filter, write all

### Optimization Strategies

1. **Lazy Loading**: Only read from localStorage when needed (useEffect)
2. **Memoization**: Cache ExpenseSummary calculation results
3. **Pagination**: Show first 100 expenses, lazy load rest
4. **Indexing**: None needed (small dataset < 1000 items)

### Storage Limits

- localStorage max: ~5-10 MB per origin (browser-dependent)
- Single expense size: ~200 bytes
- Max expenses: ~25,000-50,000 (theoretical)
- Practical limit: 1,000 expenses (as per success criteria)

---

## Edge Cases

### Empty State

- No expenses in localStorage
- Display: "No expenses yet. Add your first expense!"
- Dashboard shows: $0.00 total, empty category breakdown

### Single Expense

- Only one expense exists
- Category breakdown shows single category at 100%
- Average equals total

### Very Large Amount

- User enters $999,999,999
- Validation passes (within constraint)
- Display formatted with commas: "$999,999,999.00"

### Future Date

- User enters date 1 year in future
- Validation passes (within constraint)
- Allowed for planning expenses

### Very Old Date

- User enters date 10 years ago
- Validation passes (within constraint)
- Allowed for retroactive tracking

### Special Characters in Description

- User enters emoji or unicode: "Coffee ☕ with team 🎉"
- Validation passes (unicode allowed)
- Stored and displayed correctly

### localStorage Unavailable

- Private browsing mode
- Detect: `typeof localStorage === 'undefined'` or access throws
- Fallback: In-memory state only, show warning banner

---

## Testing Requirements

### Unit Tests (Data Model)

1. **Expense validation**:
   - Valid expense passes schema
   - Invalid amount rejected
   - Invalid date rejected
   - Invalid category rejected
   - Description too long rejected

2. **Summary calculation**:
   - Empty array returns zero values
   - Single expense calculates correctly
   - Multiple expenses aggregate correctly
   - Category breakdown sums to total
   - Recent expenses limited to 10

### Integration Tests

1. **localStorage operations**:
   - Add expense persists data
   - Get expenses retrieves data
   - Delete expense removes data
   - Corrupted data handled gracefully
   - Quota exceeded error caught

### Component Tests

1. **ExpenseForm**:
   - Required fields enforced
   - Validation errors displayed
   - Successful submission updates list

2. **ExpenseList**:
   - Empty state shown when no expenses
   - Expenses sorted by date descending
   - Delete confirmation works

3. **Dashboard**:
   - Total calculates correctly
   - Category breakdown displays
   - Recent expenses limited to 10

---

## Migration & Versioning

### Schema Version

```typescript
interface StorageSchema {
  version: number
  expenses: Expense[]
}
```

**Current Version**: 1.0 (initial schema)

### Future Migrations

If data model changes in future:

1. Add `version` field to stored data
2. Detect old version on read
3. Transform old data to new schema
4. Write migrated data with new version

**Example**:
```typescript
function migrateExpenses(data: any): Expense[] {
  const version = data.version || 1

  if (version === 1) {
    // Current version, no migration needed
    return data.expenses || data // Handle legacy format
  }

  // Future: if (version === 2) { ... }

  return []
}
```

---

## Summary

This data model defines:

- ✅ Core `Expense` entity with validation rules
- ✅ Derived `ExpenseSummary` for dashboard display
- ✅ TypeScript types and Zod schemas
- ✅ State transitions from input to storage
- ✅ localStorage storage format and operations
- ✅ Error handling and data integrity strategies
- ✅ Performance considerations and limits
- ✅ Edge cases and testing requirements

**Next**: Define API contracts (if any) and quickstart scenarios in Phase 1 deliverables.
