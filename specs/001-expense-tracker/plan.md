# Implementation Plan: Personal Expense Tracker

**Branch**: `001-expense-tracker` | **Date**: 2026-02-01 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-expense-tracker/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Build a personal expense tracking application using Next.js with App Router, route handlers, and server actions for backend logic. Use browser localStorage for client-side persistence (no authentication required). User can add expenses with amount, date, category, and description; view expense history; see dashboard with totals and recent expenses; and delete expenses.

## Technical Context

**Language/Version**: TypeScript 5.x with Next.js 16.1.6 and React 19.2.3
**Primary Dependencies**: Next.js (App Router, Route Handlers, Server Actions), Tailwind CSS v4
**Storage**: Browser localStorage (client-side persistence, no backend database)
**Testing**: NEEDS CLARIFICATION (React Testing Library, Vitest, or Jest)
**Target Platform**: Modern web browsers (Chrome, Firefox, Safari, Edge - ES2020+ support)
**Project Type**: Web application (frontend-focused with Next.js server features)
**Performance Goals**: Dashboard load <2s for 1000 expenses, add expense form response <500ms
**Constraints**: Single-user only, no authentication, localStorage size limit ~5-10MB, no cross-device sync
**Scale/Scope**: Support up to 1000 expense records before performance degradation, 5-10 UI screens/views

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Principle I: Specification-First Development
**Status**: ✅ PASS
**Evidence**: Feature created via `/speckit.specify`, proceeding through complete workflow (Specify → Plan → Tasks → Implement)

### Principle II: Technology-Agnostic Specifications
**Status**: ✅ PASS
**Evidence**: spec.md contains only user scenarios, functional requirements, and success criteria. No mention of Next.js, React, or localStorage in spec.md - all technical decisions made here in plan.md

### Principle III: Test-Driven Development
**Status**: ⚠️ NEEDS CLARIFICATION
**Evidence**: Testing framework not specified by user. Will need to clarify test approach in Phase 0 research (component tests for UI, integration tests for expense CRUD operations)

### Principle IV: Independent User Stories
**Status**: ✅ PASS
**Evidence**: All user stories in spec.md are prioritized (P1-P3) with independent test scenarios:
- US1 (P1): Add expense - can test standalone
- US2 (P1): View expenses - can test standalone
- US3 (P2): Dashboard - can test standalone
- US4 (P3): Delete expense - can test standalone

### Principle V: Constitution-Driven Planning
**Status**: ✅ PASS
**Evidence**: This Constitution Check executed before Phase 0 research as required

**Gate Decision (Pre-Research)**: ⚠️ CONDITIONAL PASS - Proceed to Phase 0 research to resolve testing framework clarification

---

### Post-Phase 1 Re-Evaluation

#### Principle III: Test-Driven Development
**Status**: ✅ RESOLVED
**Evidence**: Research determined testing framework: Vitest + React Testing Library (see research.md). Test strategy defined in data-model.md (unit tests → integration tests → component tests).

#### Overall Status
**Status**: ✅ FULL PASS
**Evidence**: All constitution principles satisfied after research phase. Plan ready for task generation and implementation.

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
app/                          # Next.js App Router
├── layout.tsx                # Root layout (existing)
├── page.tsx                  # Dashboard page (modify existing)
├── expenses/
│   ├── page.tsx              # Expense list view
│   └── add/
│       └── page.tsx          # Add expense form
├── api/
│   └── expenses/
│       └── route.ts          # API route handler for expenses (if needed)
└── actions/
    └── expenses.ts           # Server actions for expense operations

src/
├── server/                   # Server-side logic (as requested)
│   ├── models/
│   │   └── expense.ts        # Expense type definitions & validation
│   ├── services/
│   │   └── expenseService.ts # Business logic for expense operations
│   └── storage/
│       └── localStorage.ts   # localStorage adapter/mock for server rendering
├── components/               # React components
│   ├── ExpenseForm.tsx       # Add/edit expense form
│   ├── ExpenseList.tsx       # Expense list display
│   ├── ExpenseItem.tsx       # Single expense card/row
│   ├── Dashboard.tsx         # Dashboard summary view
│   └── CategoryBadge.tsx     # Category display component
├── lib/
│   ├── utils.ts              # Utility functions (date formatting, currency)
│   └── storage.ts            # Client-side localStorage wrapper
└── types/
    └── expense.ts            # Shared TypeScript types

public/                       # Static assets (existing)

__tests__/                    # Test files
├── components/               # Component tests
├── integration/              # Integration tests
└── utils/                    # Utility function tests
```

**Structure Decision**: Web application using Next.js App Router. Since user requested server-side logic in `src/server/` folder, business logic and models live there. Client components for UI in `src/components/`. Server actions in `app/actions/` for form submissions. localStorage operations happen client-side but are abstracted through service layer for testability.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

No constitution violations requiring justification.

---

## Phase 0: Research & Technical Decisions

See [research.md](./research.md) for detailed research findings.

### Key Technical Decisions

1. **Testing Framework**: NEEDS CLARIFICATION - Research required
2. **localStorage Strategy**: Client-side only with SSR hydration handling
3. **Server Actions vs Route Handlers**: Use server actions for form submissions, route handlers only if needed for JSON APIs
4. **Category Management**: Fixed set of categories (no custom categories in MVP)

---

## Phase 1: Design & Contracts

See artifacts:
- [data-model.md](./data-model.md) - Entity definitions
- [contracts/](./contracts/) - API specifications (if any)
- [quickstart.md](./quickstart.md) - Integration scenarios

---

## Summary & Next Steps

### Phase 0 Deliverables ✅
- [x] Research completed: [research.md](./research.md)
- [x] Testing framework selected: Vitest + React Testing Library
- [x] localStorage SSR strategy defined
- [x] Server Actions pattern established
- [x] All "NEEDS CLARIFICATION" items resolved

### Phase 1 Deliverables ✅
- [x] Data model defined: [data-model.md](./data-model.md)
  - Expense entity with validation rules
  - ExpenseSummary derived entity
  - Zod schemas for validation
  - Storage format and operations
- [x] Contracts documented: [contracts/README.md](./contracts/README.md)
  - No external APIs in MVP (localStorage only)
  - Server Action signatures defined
- [x] Integration guide created: [quickstart.md](./quickstart.md)
  - User journeys with component mapping
  - Code examples for common scenarios
  - Testing patterns and troubleshooting
- [x] Agent context updated: CLAUDE.md
  - Tech stack synced with plan

### Phase 2: Next Action

Run `/speckit.tasks` to generate dependency-ordered task list for implementation.

### Architecture Summary

**Stack**:
- Next.js 16.1.6 (App Router + Server Actions)
- React 19.2.3
- TypeScript 5.x
- Tailwind CSS v4
- Vitest + React Testing Library
- Browser localStorage (no backend)

**Key Patterns**:
- Client Components for localStorage access
- Server Actions for form validation
- useEffect for SSR-safe data loading
- Zod schemas for type-safe validation
- Utility layer for formatting (date, currency)

**File Structure**:
```text
app/                 # Next.js App Router (pages, layouts, actions)
src/
  server/           # Server-side logic (models, services)
  components/       # React UI components
  lib/              # Client utilities (storage, formatting)
  types/            # Shared TypeScript types
__tests__/          # Test files
```

**Constitution Compliance**: ✅ All principles satisfied
- Specification-first workflow followed
- Technology-agnostic spec.md
- TDD strategy defined (tests before implementation)
- Independent user stories (P1-P3 prioritized)
- Constitution check passed pre/post design

### Implementation Readiness

✅ Technical decisions finalized
✅ Data model validated
✅ File structure defined
✅ Testing strategy established
✅ Integration patterns documented
✅ Constitution gates passed

**Status**: Ready for task generation (`/speckit.tasks`)
