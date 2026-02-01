# Technical Research: Personal Expense Tracker

**Feature**: 001-expense-tracker
**Date**: 2026-02-01
**Status**: Phase 0 Research Complete

## Overview

This document captures technical research and decisions for implementing a personal expense tracker using Next.js 16.1.6 with App Router, localStorage persistence, and no authentication.

---

## Research Items

### 1. Testing Framework for Next.js 16 + React 19

**Decision**: Use Vitest with React Testing Library

**Rationale**:
- **Vitest** is faster than Jest, has native ESM support, and works seamlessly with TypeScript
- Next.js 16 officially supports Vitest through their testing documentation
- **React Testing Library** is the standard for testing React components with user-centric queries
- Combination provides excellent DX with hot module reloading for tests
- Supports both component tests and integration tests

**Alternatives Considered**:
1. **Jest + React Testing Library**
   - More mature ecosystem
   - Slower test execution
   - Requires additional configuration for ESM modules in Next.js 16
   - Rejected: Performance and configuration overhead

2. **Playwright/Cypress for E2E only**
   - Excellent for full browser testing
   - Overkill for component-level tests
   - Slower feedback loop during development
   - Rejected: Need fast unit/component tests, not just E2E

**Implementation Notes**:
- Install: `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `@vitejs/plugin-react`
- Configure `vitest.config.ts` with React plugin
- Use `happy-dom` or `jsdom` for DOM environment
- Test files: `*.test.ts(x)` or `*.spec.ts(x)` in `__tests__/` directory

---

### 2. localStorage with Next.js Server-Side Rendering

**Decision**: Client-side only storage with SSR hydration pattern

**Rationale**:
- localStorage is browser-only API - not available during SSR
- Next.js App Router uses React Server Components by default
- Need "use client" directive for components that access localStorage
- Prevent hydration mismatches with useEffect hook pattern

**Pattern**:
```typescript
'use client'
import { useEffect, useState } from 'react'

export function ExpenseList() {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    // Only run on client after mount
    const stored = localStorage.getItem('expenses')
    if (stored) {
      setExpenses(JSON.parse(stored))
    }
    setIsLoaded(true)
  }, [])

  if (!isLoaded) {
    return <div>Loading...</div>
  }

  return <div>{/* render expenses */}</div>
}
```

**Alternatives Considered**:
1. **IndexedDB**
   - More robust for large datasets
   - Async API adds complexity
   - Rejected: localStorage sufficient for 1000 expense limit, simpler API

2. **Server-side storage with API routes**
   - Would enable cross-device sync
   - User explicitly requested no authentication
   - Rejected: Not needed for personal single-device tracker

**Implementation Notes**:
- Create `src/lib/storage.ts` wrapper for localStorage operations
- Wrap all localStorage calls in try-catch (private browsing mode can throw)
- Store data as JSON string
- Key: `expense-tracker:expenses`
- Handle quota exceeded errors (5-10MB limit)

---

### 3. Server Actions vs Route Handlers

**Decision**: Use Server Actions for form submissions, avoid Route Handlers

**Rationale**:
- Server Actions are the recommended Next.js 16 pattern for mutations
- Progressive enhancement: forms work without JavaScript
- Automatic revalidation of page data after mutations
- Type-safe between client and server
- Since storage is client-side localStorage, Server Actions can return serialized data

**Pattern**:
```typescript
// app/actions/expenses.ts
'use server'

export async function addExpense(formData: FormData) {
  // Validate input
  const amount = parseFloat(formData.get('amount') as string)
  const date = formData.get('date') as string
  const category = formData.get('category') as string
  const description = formData.get('description') as string

  // Return validated expense for client to store
  return {
    id: crypto.randomUUID(),
    amount,
    date,
    category,
    description,
    createdAt: new Date().toISOString()
  }
}
```

**Alternatives Considered**:
1. **Route Handlers (API Routes)**
   - More explicit REST API pattern
   - Requires separate fetch() calls from client
   - JSON serialization/deserialization overhead
   - Rejected: Server Actions are simpler and recommended by Next.js

2. **Pure Client-Side with React State**
   - No server interaction at all
   - Loses progressive enhancement
   - No server-side validation
   - Rejected: Server Actions provide validation + type safety

**Implementation Notes**:
- Server Actions in `app/actions/expenses.ts`
- Client components use `useFormState` or `useActionState` hooks
- Validation happens on server, storage happens on client after receiving validated data
- Return serializable data (no Date objects, use ISO strings)

---

### 4. Category Management Strategy

**Decision**: Fixed predefined categories (no custom categories in MVP)

**Rationale**:
- Spec defines fixed categories: Food, Transportation, Entertainment, Shopping, Bills, Other
- Simpler UX: dropdown instead of text input + autocomplete
- No need for category CRUD operations
- Can add custom categories in future enhancement

**Categories**:
```typescript
export const EXPENSE_CATEGORIES = [
  'Food',
  'Transportation',
  'Entertainment',
  'Shopping',
  'Bills',
  'Other'
] as const

export type ExpenseCategory = typeof EXPENSE_CATEGORIES[number]
```

**Alternatives Considered**:
1. **User-defined custom categories**
   - More flexible for users
   - Adds complexity: category CRUD, validation, storage
   - Risk of typos creating duplicate categories
   - Rejected: Not in MVP scope, fixed list sufficient

2. **No categories (free text tags)**
   - Maximum flexibility
   - No structure for dashboard breakdowns
   - Rejected: Spec explicitly requires category breakdown on dashboard

**Implementation Notes**:
- Define categories as const array in `src/types/expense.ts`
- Use TypeScript union type for type safety
- Render as `<select>` dropdown in form
- Dashboard groups by category for spending breakdown

---

### 5. Date Handling Best Practices

**Decision**: Use native Date + Intl.DateTimeFormat for display, store ISO strings

**Rationale**:
- No need for heavy date libraries (date-fns, moment.js) for basic date operations
- Intl.DateTimeFormat provides localized formatting
- ISO 8601 strings are timezone-aware and sortable
- Native JavaScript Date is sufficient for simple date operations

**Pattern**:
```typescript
// Storage: ISO string
const expense = {
  date: new Date().toISOString() // "2026-02-01T10:30:00.000Z"
}

// Display: Localized
const formatter = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric'
})
formatter.format(new Date(expense.date)) // "Feb 1, 2026"
```

**Alternatives Considered**:
1. **date-fns library**
   - 200+ KB bundle size
   - Tree-shakeable but adds dependency
   - Rejected: Native APIs sufficient for our needs

2. **Store as Unix timestamp (number)**
   - Simpler than ISO strings
   - Loses timezone information
   - Rejected: ISO strings are more human-readable in localStorage debugging

**Implementation Notes**:
- Create utility function `formatDate(isoString: string): string` in `src/lib/utils.ts`
- Use `<input type="date">` for date picker (native HTML5)
- Default to `new Date().toISOString().split('T')[0]` for today's date in form

---

### 6. Currency Formatting

**Decision**: Use Intl.NumberFormat for localized currency display

**Rationale**:
- Built-in browser API, no dependencies
- Automatically handles currency symbols, decimal places, thousands separators
- Respects user's locale preferences
- Lightweight and performant

**Pattern**:
```typescript
const formatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD'
})

formatter.format(45.50) // "$45.50"
```

**Alternatives Considered**:
1. **Manual string formatting**
   - Brittle and error-prone
   - Doesn't handle locales
   - Rejected: Native API is better

2. **Currency.js library**
   - Handles arithmetic with decimal precision
   - Rejected: We're not doing currency math, just display

**Implementation Notes**:
- Create utility function `formatCurrency(amount: number): string` in `src/lib/utils.ts`
- Store amounts as numbers (not strings) in localStorage
- Validate input to 2 decimal places max

---

## Technology Stack Summary

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| Framework | Next.js | 16.1.6 | App Router, Server Actions |
| UI Library | React | 19.2.3 | Component rendering |
| Language | TypeScript | 5.x | Type safety |
| Styling | Tailwind CSS | v4 | Utility-first styling |
| Testing | Vitest | Latest | Fast unit/component tests |
| Testing Utils | React Testing Library | Latest | Component testing |
| Storage | localStorage | Browser API | Client-side persistence |
| Validation | Zod | Latest (optional) | Schema validation |

---

## Architecture Decisions

### Server vs Client Components

- **Server Components** (default):
  - Page layouts
  - Static content
  - No state or browser APIs

- **Client Components** ("use client"):
  - ExpenseForm (form state, validation)
  - ExpenseList (localStorage access, state)
  - Dashboard (localStorage access, calculations)
  - Any component using useState, useEffect, or browser APIs

### Data Flow

1. **Add Expense**:
   - User fills form → Submit to Server Action
   - Server Action validates → Returns validated expense object
   - Client component receives result → Saves to localStorage
   - Revalidate/refresh to show new expense

2. **View Expenses**:
   - Client component mounts → useEffect reads localStorage
   - Parse JSON → Update state → Render list

3. **Delete Expense**:
   - User clicks delete → Confirm dialog
   - Client removes from state → Update localStorage
   - Re-render list

### Error Handling Strategy

1. **Validation Errors**: Show inline form errors (required fields, invalid amounts)
2. **Storage Errors**: Show toast notification if localStorage fails (quota exceeded, private mode)
3. **Parsing Errors**: Fallback to empty array if localStorage data is corrupted
4. **Network Errors**: N/A (no network requests in MVP)

---

## Open Questions & Future Considerations

### Addressed in This Plan
✅ Testing framework selection
✅ localStorage SSR handling
✅ Server Actions vs Route Handlers
✅ Category management approach

### Deferred to Future Iterations
- Edit expense functionality (user can delete + re-add for MVP)
- Export to CSV
- Custom categories
- Date range filtering
- Budget tracking
- Recurring expenses
- Multi-currency support
- Cross-device sync (would require backend + auth)

---

## Risk Assessment

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| localStorage quota exceeded | Low | Medium | Show warning at 80% capacity, archive old expenses |
| Private browsing mode blocks localStorage | Medium | High | Detect and show error message, suggest normal browsing |
| Browser compatibility issues | Low | Low | Target modern browsers only (ES2020+), polyfills if needed |
| Data loss (user clears browser data) | Medium | High | Add "Export" feature in future, show warning about data persistence |

---

## Next Steps (Phase 1)

1. Create `data-model.md` with Expense entity definition
2. Create `contracts/` directory (likely empty - no external APIs)
3. Create `quickstart.md` with user journey scenarios
4. Update agent context files with new tech stack
5. Re-run Constitution Check after design decisions
