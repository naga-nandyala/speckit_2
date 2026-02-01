# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Next.js 16.1.6 project with React 19.2.3, TypeScript, and Tailwind CSS v4, bootstrapped with `create-next-app`. The project integrates **SpecKit**, a feature specification and implementation workflow system that uses Claude Code skills to manage the full development lifecycle from specification to implementation.

## Common Commands

### Development
```bash
npm run dev          # Start development server at http://localhost:3000
npm run build        # Create production build
npm start            # Start production server
npm run lint         # Run ESLint
```

### SpecKit Workflow
The project uses custom Claude Code skills (slash commands) for managing features:

```bash
/speckit.specify <description>     # Create feature spec from description
/speckit.clarify                   # Ask targeted clarification questions
/speckit.plan                      # Generate implementation plan
/speckit.tasks                     # Generate task breakdown
/speckit.implement                 # Execute implementation tasks
/speckit.checklist <domain>        # Generate domain-specific checklist
/speckit.analyze                   # Cross-artifact consistency check
/speckit.constitution              # Create/update project constitution
/speckit.taskstoissues             # Convert tasks to GitHub issues
```

## Architecture

### Next.js App Router Structure
- **`app/`**: App Router directory with file-based routing
  - `layout.tsx`: Root layout with Geist font configuration
  - `page.tsx`: Homepage component
  - `globals.css`: Tailwind CSS global styles
- **`public/`**: Static assets served from root
- **TypeScript paths**: `@/*` alias maps to project root (configured in `tsconfig.json`)

### SpecKit Workflow System

SpecKit implements a structured feature development workflow stored in `.specify/` and `.claude/`:

#### Directory Structure
- **`.specify/`**: Core workflow configuration
  - `memory/constitution.md`: Project principles and constraints template
  - `scripts/bash/`: Shell scripts for branch/spec management
    - `create-new-feature.sh`: Initialize feature branch and spec directory
    - `setup-plan.sh`: Set up planning phase artifacts
    - `check-prerequisites.sh`: Validate workflow prerequisites
    - `update-agent-context.sh`: Sync tech stack to agent files
    - `common.sh`: Shared functions (paths, branch detection, git checks)
  - `templates/`: Markdown templates for artifacts
    - `spec-template.md`: Feature specification structure
    - `plan-template.md`: Implementation plan structure
    - `tasks-template.md`: Task breakdown structure
    - `checklist-template.md`: Quality checklist structure
    - `agent-file-template.md`: Agent context file structure

- **`.claude/commands/`**: Skill implementations (`.md` files with YAML frontmatter)
  - Each skill contains prompt instructions and handoff configurations
  - Skills orchestrate the workflow phases: specify → clarify → plan → tasks → implement

- **`.github/agents/` & `.github/prompts/`**: GitHub Copilot agent definitions and prompts (mirror Claude skills)

- **`specs/###-feature-name/`**: Feature-specific artifacts (created per feature)
  - `spec.md`: Feature specification (what/why, no implementation details)
  - `plan.md`: Technical implementation plan (how)
  - `tasks.md`: Dependency-ordered task list for execution
  - `data-model.md`: Entity definitions and relationships
  - `research.md`: Technical decisions and alternatives
  - `quickstart.md`: Integration scenarios
  - `contracts/`: API specifications (OpenAPI/GraphQL schemas)
  - `checklists/`: Domain-specific quality checklists

#### Workflow Phases

1. **Specification** (`/speckit.specify`): Convert natural language description into structured spec
   - Creates feature branch: `###-short-name` (e.g., `001-user-auth`)
   - Generates `specs/###-short-name/spec.md` from template
   - Focuses on **what** and **why** (business requirements, user scenarios)
   - Validates specification quality with checklist

2. **Clarification** (`/speckit.clarify`): Identify underspecified areas (max 3 questions)
   - Analyzes spec for ambiguities
   - Presents options to user
   - Updates spec with clarifications

3. **Planning** (`/speckit.plan`): Create technical implementation plan
   - Generates `plan.md`, `data-model.md`, `contracts/`, `quickstart.md`
   - Defines **how** (tech stack, architecture, file structure)
   - Checks against project constitution if present
   - Updates agent context files with new tech stack

4. **Task Generation** (`/speckit.tasks`): Break plan into actionable tasks
   - Creates `tasks.md` with phased execution plan
   - Tasks organized by: Setup → Tests → Core → Integration → Polish
   - Marks parallel tasks with `[P]` for concurrent execution

5. **Implementation** (`/speckit.implement`): Execute task list
   - Validates all checklists are complete (or gets user approval)
   - Follows TDD: tests before implementation
   - Respects task dependencies and parallel execution markers
   - Marks completed tasks in `tasks.md`

6. **Quality Checks**:
   - **`/speckit.checklist`**: Generate domain checklists (UX, security, testing, etc.)
   - **`/speckit.analyze`**: Verify cross-artifact consistency

7. **Integration** (`/speckit.taskstoissues`): Export to GitHub Issues with dependencies

#### Key Workflow Principles

- **Branch Naming**: Feature branches use format `###-short-name` where `###` is zero-padded number
- **Multiple Branches Per Spec**: Multiple branches can share same numeric prefix (e.g., `004-fix-bug`, `004-add-feature`)
- **Spec Discovery**: Scripts match branches to specs by numeric prefix, not exact name
- **Technology-Agnostic Specs**: Specifications contain no implementation details (languages, frameworks, APIs)
- **Testable Requirements**: Every requirement must be measurable and unambiguous
- **Constitution-Driven**: Plans must comply with project constitution principles when present

#### Script Usage Patterns

All SpecKit scripts:
- Run from repository root
- Output JSON with `--json` flag for parsing
- Handle both git and non-git repositories
- Use absolute paths for all file references
- Quote arguments with single quotes, escape embedded quotes: `'I'\''m Groot'`

Example:
```bash
.specify/scripts/bash/create-new-feature.sh --json --number 5 --short-name "user-auth" "Add user authentication"
```

### Configuration Files

- **`next.config.ts`**: Next.js configuration (currently minimal)
- **`tsconfig.json`**: TypeScript configuration with path alias `@/*`
- **`eslint.config.mjs`**: ESLint configuration using flat config format with Next.js presets
- **`postcss.config.mjs`**: PostCSS configuration for Tailwind CSS
- **`.gitignore`**: Excludes `node_modules/`, `.next/`, build artifacts, env files

## Development Guidelines

### Next.js Specific
- Use App Router conventions (not Pages Router)
- Server Components are default; use `'use client'` directive only when needed for client interactivity
- Pages auto-update in dev mode via Fast Refresh

### SpecKit Workflow
- **Always start with `/speckit.specify`** when adding new features
- Keep specifications focused on business value, not technical implementation
- Use `/speckit.clarify` sparingly (max 3 questions per spec)
- Follow TDD: `/speckit.plan` generates contracts → `/speckit.implement` writes tests first
- Check constitution compliance during planning phase if constitution exists
- Update agent context files (`update-agent-context.sh`) after planning to sync tech stack

### Code Organization
- Place React components in `app/` following Next.js App Router conventions
- Use TypeScript for all new files
- Leverage `@/*` path alias for cleaner imports

## SpecKit Integration Notes

This project is configured for the SpecKit workflow system, which provides structured feature development:

- **Non-destructive**: Workflow artifacts live in `specs/###-feature-name/` directories
- **Version controlled**: All specs, plans, and tasks are tracked in git
- **Resumable**: Can pause/resume workflow at any phase
- **Multi-feature**: Each feature gets isolated directory with full context
- **Constitution-aware**: Plans validate against project principles when constitution exists

The workflow enforces separation between:
- **What/Why** (spec.md) ← business stakeholders
- **How** (plan.md, data-model.md, contracts/) ← technical design
- **Execution** (tasks.md) ← implementation tracking

## Active Technologies
- TypeScript 5.x with Next.js 16.1.6 and React 19.2.3 + Next.js (App Router, Route Handlers, Server Actions), Tailwind CSS v4 (001-expense-tracker)
- Browser localStorage (client-side persistence, no backend database) (001-expense-tracker)

## Recent Changes
- 001-expense-tracker: Added TypeScript 5.x with Next.js 16.1.6 and React 19.2.3 + Next.js (App Router, Route Handlers, Server Actions), Tailwind CSS v4
