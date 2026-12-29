# Contributing to VetNAI Frontend

These standards apply to every change in this repository, whether written by a
human or an AI agent. Read them before creating a branch.

## 1. Branching Model

```
main            Stable, production-ready. Receives merges from develop only.
  │
  └── develop   Integration branch. Every task starts here.
        │
        └── ft-* / fx-*   One task per branch. Pull request back into develop.
```

- Never commit directly to `main`.
- Every task starts from an up-to-date `develop`:

```bash
git checkout develop
git pull origin develop
git checkout -b ft-audi-queue
```

- When the task is done, open a pull request from the task branch **into `develop`**.
- When the tasks integrated in `develop` are ready for release, open a pull
  request from **`develop` into `main`** and merge it.
- Delete the task branch after its pull request is merged.

### Branch naming

Task branches use **kebab-case** and start with `ft` (feature / enhancement) or
`fx` (bug fix):

| Prefix | Use for | Example |
| ------ | ------- | ------- |
| `ft-` | New feature or enhancement | `ft-medical-records`, `ft-vaccinations` |
| `fx-` | Bug fix | `fx-timeout-message`, `fx-paginator-last-page` |

Rules:

- Lowercase letters and digits only, words separated by `-`.
- No slashes, underscores, spaces or uppercase letters.
- The description names the task, not the author or the date.

## 2. SOLID Principles (mandatory)

Every feature, refactor and fix must respect SOLID. In this React + TypeScript
codebase the principles map to the existing architecture:

- **S — Single Responsibility**: one reason to change per unit.
  - Each feature lives in its own vertical slice under `src/features/<feature>/`
    (`api`, `hooks`, `schemas`, `components`, `pages`, `types`, `store`).
  - A component renders one thing; a hook owns one concern (e.g. `usePets`
    only fetches pets); a schema validates one payload; a function does one
    job — if its name needs "and", split it.
  - Validation, data fetching, state and presentation stay in separate layers
    (schema -> api -> hook -> component).
- **O — Open/Closed**: extend without modifying working code.
  - Prefer composition, props and variants over editing shared primitives in
    `src/components/ui` or `src/components/shared` for a single feature's need.
  - Add new feature modules instead of growing existing ones.
- **L — Liskov Substitution**: every implementation must honour the shared
  contract it takes part in (component props, hook return type, API module
  signature). Never narrow it or return unexpected shapes.
- **I — Interface Segregation**: small, focused props and hook contracts. A
  component or hook receives only what it uses; do not pass whole objects or
  god-props.
- **D — Dependency Inversion**: depend on abstractions, not concretions.
  - Features consume typed API modules (`*Api.ts`) and hooks, never raw
    `axios` directly; all HTTP goes through `httpClient` (`src/services/http`).
  - Dependencies are obtained through hooks and props so components stay
    testable.

### Function-level rules

- One intent per function. Extract helpers when a function grows beyond a
  single purpose.
- Prefer early returns over nested conditionals.
- Public UI strings, identifiers, comments and documentation are written in
  English.

## 3. Naming Conventions

| Item | Convention | Example |
| ---- | ---------- | ------- |
| Variables, functions, hooks | `camelCase` | `petId`, `getApiError`, `useMedicalRecords` |
| React components, types, interfaces | `PascalCase` | `MedicalRecordForm`, `MedicalRecord` |
| Constants | `UPPER_SNAKE_CASE` | `RECORDS_PER_PAGE` |
| Feature folders | `kebab-case` | `src/features/medical-records/` |
| Component files | `PascalCase.tsx` | `MedicalRecordForm.tsx` |
| API and hook files | `camelCase.ts` | `medicalRecordsApi.ts`, `useMedicalRecords.ts` |
| Schema and type files | `kebab-case` | `medical-record.schema.ts`, `medical-record.types.ts` |
| Schema tests | `<name>.schema.test.ts` | `medical-record.schema.test.ts` |
| Routes / URLs | `kebab-case` | `/medical-records/:id` |
| Git branches | `ft-` / `fx-` + `kebab-case` | `ft-medical-records`, `fx-timeout-message` |

- Never abbreviate names; prefer descriptive over short.
- Shared UI primitives live in `src/components/ui`; shared cross-feature
  components live in `src/components/shared`.

## 4. Tests

- Every schema, utility or rule change includes a colocated `*.test.ts` (Vitest).
- A behaviour change adds or updates the test that pins the rule; observe RED
  before the fix when practical.

## 5. Commits

- Use conventional commits: `feat:`, `fix:`, `test:`, `docs:`, `refactor:`,
  `style:`, `chore:`.
- One work unit per commit; tests and docs travel with the code.
- Never add `Co-Authored-By` or AI attribution.

## 6. Pull Requests

- One task per pull request, from `ft-*` / `fx-*` into `develop`.
- Include a summary, the relevant changes and a test plan.
- Required checks before requesting review:

```bash
npm run test:run
npm run lint
npm run build
```

- Release flow: pull request from `develop` into `main` once the integration
  branch is stable.
