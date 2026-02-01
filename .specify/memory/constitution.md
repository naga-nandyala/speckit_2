<!--
  SYNC IMPACT REPORT
  ==================
  Version Change: Template → 1.0.0 (Initial ratification)

  Modified Principles: N/A (initial creation)

  Added Sections:
  - I. Specification-First Development
  - II. Technology Agnostic Specifications
  - III. Test-Driven Development (NON-NEGOTIABLE)
  - IV. Independent User Stories
  - V. Constitution-Driven Planning
  - Development Workflow
  - Quality Standards

  Removed Sections: N/A (initial creation)

  Templates Requiring Updates:
  ✅ .specify/templates/plan-template.md - Constitution Check section validated
  ✅ .specify/templates/spec-template.md - User story independence requirements aligned
  ✅ .specify/templates/tasks-template.md - Phase structure matches TDD and user story principles
  ✅ .claude/commands/*.md - Generic workflow language verified (no agent-specific references)

  Follow-up TODOs:
  - RATIFICATION_DATE marked as placeholder - needs date when constitution is formally adopted
-->

# SpecKit Project Constitution

## Core Principles

### I. Specification-First Development

Every feature MUST follow the complete SpecKit workflow phases in order:

1. **Specify** (`/speckit.specify`): Create structured specification from natural language
2. **Clarify** (`/speckit.clarify`): Resolve ambiguities (maximum 3 questions per iteration)
3. **Plan** (`/speckit.plan`): Generate technical implementation plan
4. **Tasks** (`/speckit.tasks`): Break down into dependency-ordered tasks
5. **Implement** (`/speckit.implement`): Execute task list with validation

**Rationale**: Structured workflow ensures all stakeholders understand requirements before
implementation begins, reducing rework and ensuring testable deliverables. Each phase
builds context for the next, creating a complete audit trail from concept to code.

### II. Technology-Agnostic Specifications

Specifications (`spec.md`) MUST contain ONLY:

- User scenarios and acceptance criteria
- Functional requirements (what the system must do)
- Success metrics (measurable outcomes)
- Key entities and relationships (conceptual, not technical)

Specifications MUST NOT contain:

- Programming languages, frameworks, or libraries
- API endpoints, database schemas, or technical architectures
- File paths, class names, or implementation details
- Performance benchmarks tied to specific technology choices

**Rationale**: Technology-agnostic specs allow implementation flexibility, technology
evolution, and cross-platform reuse. The same spec can drive web, mobile, and API
implementations. Technical decisions belong in `plan.md`, not `spec.md`.

### III. Test-Driven Development (NON-NEGOTIABLE)

TDD MUST be followed for all implementations:

1. Write tests FIRST (contract tests, integration tests, unit tests as specified)
2. Verify tests FAIL (red)
3. Get user/stakeholder approval on test scenarios
4. Implement minimum code to pass tests (green)
5. Refactor for quality (refactor)
6. Repeat for next requirement

Tests MUST be created in this order:

1. Contract tests (API/interface boundaries)
2. Integration tests (user journeys end-to-end)
3. Unit tests (internal logic, if needed)

**Rationale**: TDD ensures every requirement is testable and prevents implementation drift
from specifications. Writing tests first clarifies requirements and catches ambiguities
before they become technical debt. The red-green-refactor cycle is non-negotiable because
it proves tests actually validate the requirement rather than just passing by accident.

### IV. Independent User Stories

Every user story in `spec.md` MUST be:

- **Prioritized**: Assigned P1 (critical), P2 (important), or P3 (enhancement)
- **Independently Testable**: Can be validated without other stories being complete
- **Independently Implementable**: Can be built as a standalone MVP slice
- **Independently Deployable**: Can ship to production alone if P1 priority
- **Value-Delivering**: Provides measurable user or business value on its own

Tasks in `tasks.md` MUST be organized by user story (US1, US2, US3, etc.) with clear
phase boundaries:

- Phase 1: Setup (project initialization)
- Phase 2: Foundational (blocking prerequisites for ALL stories)
- Phase 3+: One phase per user story in priority order
- Final Phase: Polish & cross-cutting concerns

**Rationale**: Independent user stories enable incremental delivery, parallel development,
and risk mitigation. Teams can ship P1 as MVP, then add P2/P3 incrementally without
reworking earlier code. Story independence maps naturally to agile sprints and
feature flags.

### V. Constitution-Driven Planning

When a constitution file exists at `.specify/memory/constitution.md`:

- `/speckit.plan` MUST execute the "Constitution Check" gate before Phase 0 research
- Plans MUST document any principle violations in the Complexity Tracking table
- Violations MUST be justified with: (a) why needed, (b) why simpler alternative rejected
- Violations without justification MUST block implementation until resolved

If constitution principles conflict with user requirements:

- Propose constitution amendment via `/speckit.constitution`
- Document the amendment in version history with rationale
- Update dependent templates and commands to reflect new principle

**Rationale**: Constitution provides guardrails against complexity creep, technical debt,
and architectural drift. Forcing explicit justification for violations surfaces hidden
costs and ensures intentional complexity rather than accidental accumulation.

## Development Workflow

### Workflow Entry Points

Features MUST start with `/speckit.specify` using natural language descriptions.
The workflow creates:

- Feature branch: `###-short-name` format (e.g., `001-user-auth`)
- Spec directory: `specs/###-short-name/` with all artifacts

### Branch and Spec Conventions

- Branch naming: Zero-padded 3-digit number + short name (e.g., `004-fix-auth`)
- Multiple branches MAY share the same numeric prefix (e.g., `004-fix-bug`, `004-add-feature`)
- Specs matched to branches by numeric prefix, not exact name match
- Each feature gets isolated directory with complete context (spec, plan, tasks, contracts, etc.)

### Artifact Ownership

- `.specify/memory/constitution.md`: This file - project governance rules
- `.specify/templates/*.md`: Structural templates for specs, plans, tasks, checklists
- `.specify/scripts/bash/*.sh`: Automation for branch/spec management, validation
- `.claude/commands/*.md`: Skill implementations (workflow orchestration prompts)
- `specs/###-feature-name/`: Per-feature artifacts (spec.md, plan.md, tasks.md, contracts/, etc.)

### Resumable Workflow

Workflow phases are resumable at any checkpoint:

- Can pause after Specify, resume at Clarify
- Can pause after Plan, resume at Tasks
- Can pause during Implement, resume from last completed task in `tasks.md`

## Quality Standards

### Specification Quality

Every `spec.md` MUST include:

- Prioritized user stories (P1, P2, P3) with independent test descriptions
- Given-When-Then acceptance scenarios for each story
- Functional requirements with FR-### identifiers
- Edge cases and boundary conditions
- Measurable success criteria with SC-### identifiers

Underspecified areas MUST be marked with `[NEEDS CLARIFICATION: question]` and resolved
via `/speckit.clarify` before planning.

### Planning Quality

Every `plan.md` MUST include:

- Technical context (language, dependencies, testing, platform, performance goals)
- Constitution Check results (with violation justifications if applicable)
- Project structure (concrete file paths, not placeholder options)
- Phase 0: Research (technical decisions, alternatives evaluated)
- Phase 1: Design (data models, contracts, quickstart scenarios)

Plans MUST update agent context files (`.github/agents/*`, `.github/prompts/*`) with
new technology stack using `update-agent-context.sh`.

### Task Quality

Every `tasks.md` MUST include:

- Tasks organized by user story (US1, US2, US3) for traceability
- Parallel execution markers `[P]` for tasks without dependencies
- Exact file paths in task descriptions (no vague "implement feature X")
- Dependency phases clearly marked (Setup → Foundational → User Stories → Polish)
- Tests before implementation for each user story (if tests requested)

### Checklist Quality

Domain-specific checklists (`/speckit.checklist`) MUST be completed before implementation
OR explicitly waived by user approval. Common domains:

- UX (accessibility, responsive design, error states)
- Security (auth, input validation, secrets management)
- Performance (load testing, caching, optimization)
- Testing (coverage, edge cases, integration scenarios)

### Cross-Artifact Consistency

`/speckit.analyze` MUST be run after task generation to verify:

- Spec requirements map to plan components
- Plan components map to tasks
- Task file paths exist in project structure
- User story priorities reflected in task phases
- Constitution principles satisfied (or violations justified)

## Governance

### Amendment Process

Constitution amendments MUST:

1. Be initiated via `/speckit.constitution` with clear rationale
2. Increment version semantically (MAJOR.MINOR.PATCH):
   - MAJOR: Principle removal or incompatible governance changes
   - MINOR: New principle added or materially expanded guidance
   - PATCH: Clarification, wording, typo fixes
3. Update LAST_AMENDED_DATE to amendment date
4. Propagate changes to dependent templates (plan, spec, tasks, commands)
5. Include Sync Impact Report documenting all updates

### Compliance Review

All implementations MUST:

- Follow TDD (tests before code) - enforced by peer review
- Organize tasks by user story - validated by `/speckit.analyze`
- Keep specs technology-agnostic - blocked by `/speckit.plan` if violated
- Complete workflow phases in order - enforced by prerequisite checks

Complexity violations MUST be documented in plan.md Complexity Tracking table with
explicit justification before implementation proceeds.

### Versioning Policy

This constitution uses semantic versioning:

- Current version increments tracked in version line below
- Amendment history preserved in Sync Impact Report comments
- Breaking changes require MAJOR version bump and migration plan

**Version**: 1.0.0 | **Ratified**: TODO(RATIFICATION_DATE): Set formal adoption date | **Last Amended**: 2026-02-01
