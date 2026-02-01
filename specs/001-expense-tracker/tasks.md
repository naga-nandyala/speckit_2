# Tasks: Personal Expense Tracker

**Input**: Design documents from `/specs/001-expense-tracker/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: Not explicitly requested in specification - focusing on implementation tasks

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

This is a Next.js web application with App Router:
- **App Router**: `app/` - pages, layouts, routes
- **Server Logic**: `src/server/` - models, services, storage
- **Components**: `src/components/` - React UI components
- **Utilities**: `src/lib/` - client utilities
- **Types**: `src/types/` - shared TypeScript types
- **Tests**: `__tests__/` - unit, integration, and component tests

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 Install Vitest and React Testing Library with dependencies (@testing-library/react, @testing-library/jest-dom, @vitejs/plugin-react, happy-dom)
- [x] T002 [P] Create vitest.config.ts with React plugin configuration and test environment setup
- [x] T003 [P] Install Zod validation library for form and data validation
- [x] T004 [P] Create project folder structure: src/server/models/, src/server/services/, src/server/storage/, src/components/, src/lib/, src/types/, __tests__/components/, __tests__/integration/, __tests__/utils/
- [x] T005 [P] Create app/actions/ directory for Next.js Server Actions
- [x] T006 [P] Create app/expenses/ directory structure for expense-related pages

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core types, models, and utilities that ALL user stories depend on

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T007 [P] Define EXPENSE_CATEGORIES constant and ExpenseCategory type in src/types/expense.ts
- [x] T008 [P] Define Expense interface in src/types/expense.ts with id, amount, date, category, description, createdAt fields
- [x] T009 [P] Define CreateExpenseInput and ValidatedExpense interfaces in src/types/expense.ts
- [x] T010 [P] Define ExpenseSummary and CategoryBreakdown interfaces in src/types/expense.ts
- [x] T011 Create Zod validation schema CreateExpenseSchema in src/server/models/expense.ts with amount, date, category, description validation per data-model.md
- [x] T012 Create localStorage wrapper functions in src/lib/storage.ts: getAllExpenses(), saveExpenses(), addExpense(), deleteExpense() with error handling for quota exceeded and JSON parsing
- [x] T013 Create formatCurrency() utility in src/lib/utils.ts using Intl.NumberFormat for USD currency formatting
- [x] T014 [P] Create formatDate() utility in src/lib/utils.ts using Intl.DateTimeFormat for localized date display
- [x] T015 Create calculateSummary() function in src/server/services/expenseService.ts implementing the logic from data-model.md (total, category breakdown, recent 10, average, date range)

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Track New Expense (Priority: P1) 🎯 MVP

**Goal**: Allow users to record a new expense with amount, date, category, and description

**Independent Test**: Add a new expense with amount $45.50, date 2026-02-01, category "Food", description "Lunch at cafe", then verify it appears in localStorage and can be retrieved

### Implementation for User Story 1

- [x] T016 [US1] Create addExpense Server Action in app/actions/expenses.ts that accepts FormData, validates with CreateExpenseSchema, generates UUID and timestamp, returns ValidatedExpense or error object
- [x] T017 [US1] Create ExpenseForm client component in src/components/ExpenseForm.tsx with form fields (amount, date with default today, category dropdown, description textarea), client-side validation, and useFormState hook to call Server Action
- [x] T018 [US1] Create app/expenses/add/page.tsx with ExpenseForm component and page title "Add Expense"
- [x] T019 [US1] Add form submission handler in ExpenseForm that receives validated expense from Server Action and calls addExpense() from storage.ts to persist to localStorage
- [x] T020 [US1] Add success redirect to dashboard (/) after successful expense creation in ExpenseForm
- [x] T021 [US1] Add inline error display for validation errors in ExpenseForm (field-specific errors from Server Action)
- [x] T022 [US1] Add "Add Expense" navigation button/link in app/layout.tsx or create navigation component

**Checkpoint**: At this point, User Story 1 should be fully functional - users can add expenses and they persist in localStorage

---

## Phase 4: User Story 2 - View Expense History (Priority: P1)

**Goal**: Display a list of all recorded expenses sorted by date (most recent first) with all details visible

**Independent Test**: Create several test expenses (3-5 with different dates) and verify they appear in the expense list sorted chronologically with amount, date, category, and description visible

### Implementation for User Story 2

- [x] T023 [P] [US2] Create ExpenseItem component in src/components/ExpenseItem.tsx to display single expense as card/row with formatted amount (formatCurrency), formatted date (formatDate), category badge, and description
- [x] T024 [P] [US2] Create CategoryBadge component in src/components/CategoryBadge.tsx to display category with color-coded styling for each category type
- [x] T025 [US2] Create ExpenseList client component in src/components/ExpenseList.tsx with useEffect to load expenses from localStorage, sort by date descending, handle empty state with "No expenses yet" message, and render ExpenseItem components
- [x] T026 [US2] Create app/expenses/page.tsx with ExpenseList component and page title "Expense History"
- [x] T027 [US2] Add loading state to ExpenseList with isLoaded flag to prevent hydration mismatch (SSR compatibility)
- [x] T028 [US2] Add "View All Expenses" navigation link in app/layout.tsx or navigation component

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently - users can add expenses and view their complete history

---

## Phase 5: User Story 3 - See Spending Summary Dashboard (Priority: P2)

**Goal**: Display a dashboard with total spending, category breakdown, and recent expenses for quick financial overview

**Independent Test**: Add various expenses across different categories (e.g., $45 Food, $100 Transportation, $30 Entertainment) and verify dashboard shows accurate total, correct category percentages, and displays most recent 5-10 expenses

### Implementation for User Story 3

- [x] T029 [US3] Create Dashboard client component in src/components/Dashboard.tsx with useEffect to load expenses from localStorage and calculate summary using calculateSummary()
- [x] T030 [US3] Add total spending display section in Dashboard component with large formatted currency amount and expense count
- [x] T031 [US3] Add category breakdown section in Dashboard component displaying CategoryBreakdown array with category name, total amount, percentage, and horizontal bar visualization
- [x] T032 [US3] Add recent expenses section in Dashboard component showing last 10 expenses from ExpenseSummary.recentExpenses with formatted details
- [x] T033 [US3] Add average expense display in Dashboard component below total spending
- [x] T034 [US3] Add empty state handling in Dashboard component when no expenses exist (show $0.00 total and prompt to add first expense)
- [x] T035 [US3] Modify app/page.tsx to use Dashboard component as homepage
- [x] T036 [US3] Add loading state to Dashboard with SSR-safe data loading pattern

**Checkpoint**: All core user stories (US1, US2, US3) should now be independently functional - users can add, view, and analyze their expenses

---

## Phase 6: User Story 4 - Delete Unwanted Expenses (Priority: P3)

**Goal**: Allow users to remove incorrectly recorded or duplicate expenses to maintain data accuracy

**Independent Test**: Create an expense, locate it in the expense list, delete it with confirmation, and verify it no longer appears in the list or affects dashboard totals

### Implementation for User Story 4

- [x] T037 [US4] Add delete button to ExpenseItem component with trash icon or "Delete" text
- [x] T038 [US4] Add delete handler in ExpenseItem that accepts onDelete callback prop from parent
- [x] T039 [US4] Implement onDelete handler in ExpenseList component that shows browser confirm() dialog with message "Delete this expense? This cannot be undone."
- [x] T040 [US4] Call deleteExpense() from storage.ts in delete handler to remove from localStorage
- [x] T041 [US4] Update local state in ExpenseList to remove deleted expense and trigger re-render
- [x] T042 [US4] Test that Dashboard totals and category breakdown automatically update after deletion (verify calculateSummary() is called with updated data)

**Checkpoint**: All user stories should now be independently functional - complete CRUD operations for expenses

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories and enhance overall UX

- [ ] T043 [P] Add Tailwind CSS styling to ExpenseForm with proper spacing, input borders, focus states, and responsive layout
- [ ] T044 [P] Add Tailwind CSS styling to ExpenseList and ExpenseItem with card layout, hover effects, and responsive grid/list view
- [ ] T045 [P] Add Tailwind CSS styling to Dashboard with stat cards, color-coded category bars, and responsive layout
- [ ] T046 [P] Add Tailwind CSS styling to CategoryBadge with distinct colors for each category (Food: green, Transportation: blue, Entertainment: purple, Shopping: orange, Bills: red, Other: gray)
- [ ] T047 Add error boundary component in app/error.tsx to handle client-side errors gracefully
- [ ] T048 Add localStorage availability detection with fallback message for private browsing mode (show warning banner if localStorage is unavailable)
- [ ] T049 Add storage quota check utility function in src/lib/storage.ts to detect when approaching 80% capacity
- [ ] T050 [P] Create unit tests for formatCurrency() and formatDate() utilities in __tests__/utils/format.test.ts
- [ ] T051 [P] Create unit tests for CreateExpenseSchema validation in __tests__/server/models/expense.test.ts (test valid expense, negative amount rejection, invalid date format, description too long)
- [ ] T052 [P] Create unit tests for calculateSummary() in __tests__/server/services/expenseService.test.ts (test empty array, single expense, multiple expenses, category breakdown)
- [ ] T053 [P] Create integration tests for localStorage operations in __tests__/integration/storage.test.ts (add, retrieve, delete, quota exceeded handling)
- [ ] T054 Add accessibility improvements: ARIA labels for form fields, keyboard navigation for delete buttons, screen reader announcements for success/error states
- [ ] T055 Test all user journeys from quickstart.md: first-time user, regular user adding multiple expenses, correcting mistakes, viewing patterns
- [ ] T056 Performance validation: verify dashboard loads in <2s for 1000 expenses, form submission <500ms
- [ ] T057 [P] Add README.md in project root with setup instructions, available scripts, and feature overview

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-6)**: All depend on Foundational phase completion
  - User Story 1 (US1): Can start after Foundational - No dependencies on other stories
  - User Story 2 (US2): Can start after Foundational - No dependencies on US1, but uses same storage functions
  - User Story 3 (US3): Can start after Foundational - Uses same storage and calculation functions
  - User Story 4 (US4): Depends on User Story 2 completion (needs ExpenseList component to add delete functionality)
- **Polish (Phase 7)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - Independently testable
- **User Story 2 (P1)**: Can start after Foundational (Phase 2) - Independently testable
- **User Story 3 (P2)**: Can start after Foundational (Phase 2) - Independently testable
- **User Story 4 (P3)**: Depends on User Story 2 (needs ExpenseList component) - Independently testable after US2

### Within Each User Story

- Server Actions before components that call them
- Utility functions before components that use them
- Child components (ExpenseItem, CategoryBadge) before parent components (ExpenseList, Dashboard)
- Core implementation before styling/polish

### Parallel Opportunities

- **Setup (Phase 1)**: T001-T006 can all run in parallel (different files)
- **Foundational (Phase 2)**: T007-T010, T013-T014 can run in parallel (different files)
- **User Story 2**: T023-T024 can run in parallel (ExpenseItem and CategoryBadge are independent)
- **After Foundational completes**: US1, US2, US3 can all be worked on in parallel by different team members
- **Polish**: Most styling tasks (T043-T046) and test tasks (T050-T053) can run in parallel

---

## Parallel Example: Foundational Phase

```bash
# Launch all type definitions together:
Task T007: "Define EXPENSE_CATEGORIES in src/types/expense.ts"
Task T008: "Define Expense interface in src/types/expense.ts"
Task T009: "Define CreateExpenseInput in src/types/expense.ts"
Task T010: "Define ExpenseSummary in src/types/expense.ts"

# Launch utility functions together:
Task T013: "Create formatCurrency() in src/lib/utils.ts"
Task T014: "Create formatDate() in src/lib/utils.ts"
```

## Parallel Example: User Story 2

```bash
# Launch component creation in parallel:
Task T023: "Create ExpenseItem component in src/components/ExpenseItem.tsx"
Task T024: "Create CategoryBadge component in src/components/CategoryBadge.tsx"
```

---

## Implementation Strategy

### MVP First (User Stories 1 + 2 Only)

1. Complete Phase 1: Setup → Project structure ready
2. Complete Phase 2: Foundational → Core types, validation, utilities ready (CRITICAL)
3. Complete Phase 3: User Story 1 → Users can add expenses ✅
4. Complete Phase 4: User Story 2 → Users can view expense history ✅
5. **STOP and VALIDATE**: Test adding and viewing expenses independently
6. Deploy/demo if ready → MVP delivered!

### Incremental Delivery

1. Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Can track expenses (core value) 🎯
3. Add User Story 2 → Test independently → Can review history (complete basic tracker)
4. Add User Story 3 → Test independently → Can analyze spending (added insights)
5. Add User Story 4 → Test independently → Can correct mistakes (full CRUD)
6. Polish Phase → Professional UX, testing, performance
7. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1 (Add Expense)
   - Developer B: User Story 2 (View History)
   - Developer C: User Story 3 (Dashboard)
3. User Story 4 starts after User Story 2 completes
4. Stories complete and integrate independently

---

## Notes

- [P] tasks = different files, no dependencies, can be parallelized
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Tests not explicitly requested in spec.md, so focusing on implementation first
- All localStorage operations wrapped in try-catch for error handling
- Use 'use client' directive for all components accessing localStorage or using React hooks
- Server Actions provide validation layer before client-side storage
- Avoid task conflicts by ensuring different files are modified in parallel tasks

---

## Summary

- **Total Tasks**: 57 tasks
- **User Story 1 (P1) - Track New Expense**: 7 tasks (T016-T022)
- **User Story 2 (P1) - View Expense History**: 6 tasks (T023-T028)
- **User Story 3 (P2) - Dashboard**: 8 tasks (T029-T036)
- **User Story 4 (P3) - Delete Expense**: 6 tasks (T037-T042)
- **Setup**: 6 tasks (T001-T006)
- **Foundational**: 9 tasks (T007-T015)
- **Polish**: 15 tasks (T043-T057)

**Parallel Opportunities**: 24 tasks marked [P] for parallel execution
**Independent Test Criteria**: Each user story has specific test scenario defined
**MVP Scope**: User Stories 1 + 2 (13 tasks after Setup and Foundational phases)
