# Project Development Rules (VetNAI Frontend)

These rules apply to ALL code written in this repository by any agent or human.
They are mandatory and must be followed on every task. Full guide:
[CONTRIBUTING.md](CONTRIBUTING.md).

## Language

- **Code is always written in English**: identifiers, strings, comments,
  documentation, commit messages and any technical artifact.

## SOLID Principles (ALWAYS)

Every new feature or refactor must respect the five SOLID principles:

- **S — Single Responsibility**: one reason to change per unit. Each feature is
  a vertical slice under `src/features/<feature>/`; a component renders one
  thing; a hook owns one concern; a schema validates one payload; a function
  does one job (if the name needs "and", split it). Validation, data fetching,
  state and presentation live in separate layers.
- **O — Open/Closed**: extend without modifying working code. Prefer
  composition, props and variants over editing shared primitives in
  `src/components/ui` or `src/components/shared` for a single feature's need.
- **L — Liskov Substitution**: honour shared contracts (props, hook return
  types, API module signatures) without narrowing or changing them.
- **I — Interface Segregation**: small, focused props and hook contracts; pass
  only what a component or hook uses.
- **D — Dependency Inversion**: features depend on typed API modules
  (`*Api.ts`) and hooks, never raw `axios`; all HTTP goes through `httpClient`
  in `src/services/http`. Dependencies arrive through hooks and props.

## Naming Conventions

| Item | Convention | Example |
| ---- | ---------- | ------- |
| Variables, functions, hooks | `camelCase` | `petId`, `getApiError`, `useMedicalRecords` |
| Components, types, interfaces | `PascalCase` | `MedicalRecordForm`, `MedicalRecord` |
| Constants | `UPPER_SNAKE_CASE` | `RECORDS_PER_PAGE` |
| Feature folders | `kebab-case` | `src/features/medical-records/` |
| Component files | `PascalCase.tsx` | `MedicalRecordForm.tsx` |
| API and hook files | `camelCase.ts` | `medicalRecordsApi.ts`, `useMedicalRecords.ts` |
| Schema and type files | `kebab-case` | `medical-record.schema.ts`, `medical-record.types.ts` |
| Routes / URLs | `kebab-case` | `/medical-records/:id` |

- Never abbreviate names. Prefer descriptive names over short ones.

## Git Workflow (MANDATORY)

- **Branching model**: `main` is stable and only receives merges from
  `develop`; `develop` is the integration branch; every task starts from an
  up-to-date `develop`. Never commit directly to `main`.
- **Branch names**: kebab-case starting with `ft-` (feature / enhancement) or
  `fx-` (bug fix), e.g. `ft-medical-records`, `fx-timeout-message`. Lowercase
  letters, digits and hyphens only; no slashes or underscores.
- **One task per branch**. Open the pull request into `develop`; merge
  `develop` into `main` when the integration branch is ready.
- Use **conventional commits** (`feat:`, `fix:`, `test:`, `docs:`, `refactor:`,
  `style:`, `chore:`). No `Co-Authored-By` or AI attribution.

## Checks

Before a task is considered complete, these must pass:

- `npm run test:run`
- `npm run lint`
- `npm run build`

Every schema, utility or rule change includes a colocated `*.test.ts` (Vitest).
