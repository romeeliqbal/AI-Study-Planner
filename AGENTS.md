# AGENTS.md — StudyFlow Engineering & Enhancement Guide

This document defines how **StudyFlow** operates, the architectural and UI/UX standards all changes must follow, and how features should produce outputs for reliable future enhancements.

---

## 1. System Overview & How It Works

StudyFlow is a client-first academic workspace and AI-assisted study planner with a lightweight Express backend for structured Gemini plan generation.

### Core Runtime Flow
1. **State Ownership (`src/App.tsx`)**:
   - `App.tsx` is the single source of truth for `subjects`, `topics`, `settings`, `plan`, and `analysisReport`.
   - Every state mutation immediately persists to browser `localStorage` via `src/services/storage.ts` using keys `studyflow_subjects`, `studyflow_topics`, `studyflow_settings`, and `studyflow_plan`.
   - Initial seed data is loaded from `src/services/initialData.ts` when `localStorage` is empty.
2. **Client-Side Workload Diagnostics (`src/services/aiService.ts`)**:
   - `aiService.analyzeWorkload(topics, subjects, settings)` runs automatically via `useEffect` whenever `topics`, `subjects`, or `settings` change.
   - It computes `overallWorkloadHours`, `availableCapacityHours` (`dailyStudyHours * 7`), `overdueCount`, `urgentCount` (due within 3 days), `subjectDistribution`, `insights`, and `studyStrategy`.
3. **AI Study Plan Generation (`src/services/aiService.ts` → `server.js`)**:
   - `aiService.generateStudyPlan()` validates that subjects, topics, and at least one incomplete topic exist, then sends `POST /api/generate-plan`.
   - Vite (`vite.config.ts`) proxies `/api/*` from port `3000` to the Express server (`server.js`) on port `3001`.
   - `server.js` validates the payload, calls `@google/genai` (`gemini-3.6-flash`) with a strict `studyPlanSchema` (`responseMimeType: 'application/json'`), applies a 60-second timeout guard, normalizes each session into `PlanSession` format, and returns `{ success: true, plan }`.
4. **Cross-Entity Synchronization**:
   - Toggling a topic's completion status in `SubjectsView` updates both the `Topic` and any matching `PlanSession` items (`session.topicId === topicId`) in the active `StudyPlan`.
   - Deleting a subject cascades to its topics and scheduled sessions; deleting a topic removes its scheduled sessions.

---

## 2. Directory & Responsibility Boundaries

- `src/types/index.ts`: Canonical TypeScript contracts (`Subject`, `Topic`, `UserSettings`, `PlanSession`, `StudyPlan`, `AIAnalysisReport`, `ActiveTab`). Update types here first when extending data models.
- `src/services/`: All persistence (`storage.ts`), seed data (`initialData.ts`), and API/diagnostic logic (`aiService.ts`). Keep business logic out of UI components.
- `src/components/common/`: Shared UI primitives (`Button`, `Badge`, `Modal`, `ConfirmModal`, `EmptyState`, `LoadingSpinner`, `Toast`, `BrandLogo`). Reuse these instead of creating ad-hoc buttons, modals, or alerts.
- `src/components/layout/`: Application shell (`Sidebar`, `Header`).
- `src/components/dashboard/`, `planner/`, `subjects/`, `analytics/`, `settings/`: Feature views and feature-specific modals.
- `server.js`: Express API server. Never expose `GEMINI_API_KEY` in client code, responses, or logs.

---

## 3. Design System & UI/UX Rules

StudyFlow follows a **Premium Workspace + Modern Swiss Design** aesthetic.

- **Color Tokens (`src/index.css` & `tailwind.config.js`)**:
  - Always use semantic CSS-variable-backed Tailwind classes (`bg-canvas`, `bg-surface`, `bg-subtle`, `text-ink-primary`, `text-ink-secondary`, `text-ink-muted`, `border-line`, `bg-accent`, `hover:bg-accent-hover`, `text-status-success`, `text-status-warning`, `text-status-danger`).
  - Do not hardcode random hex colors for UI chrome; reserve custom hex colors strictly for user-selected `Subject.color` tags.
  - Light mode is the default; dark mode is supported via the `.dark` class on `<html>`.
- **Typography**:
  - `Inter` (`font-sans`) for interface text; `Manrope` (`font-display`) for headings and key metrics.
  - Always apply `tabular-nums` to counts, hours, durations, dates, and percentages.
- **Branding**:
  - Use `BrandLogo` (`src/components/common/BrandLogo.tsx`). Avoid generic graduation-cap icons or AI sparkle branding.
- **Motion (`motion/react`)**:
  - Keep transitions subtle and fast (`150ms–220ms`), using opacity and small translations (`4px–8px`).
  - Always respect `MotionConfig reducedMotion="user"` (configured in `src/App.tsx`). Avoid continuous decorative animations.
- **Feedback & Dialogs**:
  - Never use browser `alert()` or `confirm()`. Use `notify(...)` (`ToastContainer`) for status feedback and `ConfirmModal` for destructive actions.

---

## 4. Rules for Producing Results & Future Enhancements

1. **Preserve Working Behavior & Contracts**:
   - Do not break existing `localStorage` keys, `StudyPlan` / `PlanSession` shapes, or `/api/generate-plan` request/response contracts.
   - If extending `UserSettings` or `StudyPlan`, provide safe defaults so existing stored JSON in `localStorage` remains backwards-compatible.
2. **No Fabricated or Hardcoded Data**:
   - Every metric, insight, and Recharts visualization in `DashboardView` and `AnalyticsView` must be computed strictly from real `subjects`, `topics`, `settings`, and `plan` state.
   - If a feature requires data that does not exist yet (e.g., an empty plan), render a clear `EmptyState` with an action to generate or create it.
3. **Structured AI Output**:
   - Any enhancements to `server.js` prompts or schemas must continue returning valid JSON matching `studyPlanSchema` (`summary`, `priorities`, `recommendations`, `sessions`), with non-empty `id`, `date` (`YYYY-MM-DD`), `subjectId`, `topicId`, `durationMinutes`, and `focusType`.
   - Keep `topicsNeedingAttention` and `highestPrioritySubjects` deduplicated in the UI.
4. **Calendar & Scheduling Enhancements**:
   - `PlannerView` supports `week`, `day`, `month`, and `agenda` views, `@dnd-kit/core` drag-and-drop date rescheduling, and `SessionModal` CRUD. Any new planner features must work across both desktop and mobile viewports without horizontal page overflow.
5. **Verification Before Finishing Any Change**:
   - Run `npm run build` (`tsc && vite build`) and ensure it exits with code `0` and zero TypeScript or bundling errors.
   - Verify affected routes, modals, filters, and persistence flows when making functional changes.
