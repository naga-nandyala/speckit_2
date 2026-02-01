# API Contracts

**Feature**: 001-expense-tracker
**Date**: 2026-02-01

## Overview

This directory contains API contract specifications for the Personal Expense Tracker feature.

Since this is a client-side application using localStorage for persistence, there are **no external HTTP APIs** in the MVP. All data operations happen in the browser through localStorage.

## Server Actions

While Next.js Server Actions are used for form handling and validation, they are not REST/GraphQL APIs with external contracts. They are internal functions called directly from client components.

### Available Server Actions

Located in `app/actions/expenses.ts`:

#### `addExpense(formData: FormData): Promise<ValidatedExpense | { error: string }>`

**Purpose**: Validate expense input and return validated data for client storage.

**Input**: FormData from expense form
- `amount`: string (e.g., "45.50")
- `date`: string (YYYY-MM-DD format)
- `category`: ExpenseCategory | undefined
- `description`: string | undefined

**Output**:
```typescript
// Success
{
  id: string          // UUID v4
  amount: number      // Validated positive number
  date: string        // ISO 8601 date
  category: ExpenseCategory | null
  description: string
  createdAt: string   // ISO 8601 timestamp
}

// Error
{
  error: string       // Human-readable error message
  fieldErrors?: {     // Optional field-specific errors
    amount?: string
    date?: string
    category?: string
    description?: string
  }
}
```

**Validation Rules**: See [data-model.md](../data-model.md) for complete validation rules.

---

## Future API Considerations

If backend persistence is added in future iterations, API contracts will be defined here using:

- **REST APIs**: OpenAPI 3.0 specification
- **GraphQL APIs**: Schema definition files (.graphql)
- **WebSocket**: Message format definitions

### Potential Future Endpoints

If moving to backend storage:

```text
GET    /api/expenses         - List all expenses
POST   /api/expenses         - Create new expense
GET    /api/expenses/:id     - Get single expense
DELETE /api/expenses/:id     - Delete expense
PATCH  /api/expenses/:id     - Update expense (future)
GET    /api/expenses/summary - Get aggregated summary
```

---

## Contract Testing

Since there are no external APIs:
- ✅ No contract tests needed for MVP
- ✅ Server Action behavior tested via component integration tests
- ✅ Validation logic tested via unit tests

When APIs are added:
- Add OpenAPI spec files to this directory
- Generate contract tests from specs
- Validate request/response schemas
