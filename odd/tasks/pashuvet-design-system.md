# PashuVet design system — base visual (fases 1-3)

Objective: implement the official PashuVet visual identity (tokens, typography, shared components, layout branding) in the existing VetNAI React front, preserving business logic, routes, API integrations and authentication. Mascots + module-by-module polish + audits (phases 4-6) close the feature after the 9 pending modules are built.
Branch: `feat/front-missing-modules` (same branch; separate work-unit commits per phase). Delivery: local-only repo, no PRs; ~400 authored lines advisory per task.
Test runner: `npm run test:run` (vitest), lint `npm run lint` (oxlint), typecheck `npm run build` (tsc -b).
User order decision (2026-12-28): "Base visual primero y sigo con módulos" — phases 1-3 now, resume the 9 modules, phases 4-6 at the end.

## Specs

S1 — Design tokens: centralized CSS-variable tokens for brand colors (sky-500 #0EA5E9 dominant, sky-700 #0369A1, sky-50 #F0F9FF, amber-500 #F59E0B reserved for notifications/attention, slate-900 #0F172A text, slate-500 #64748B secondary, slate-200 #E2E8F0 borders, slate-50 #F8FAFC background, white), radius, shadows and typography scales, integrated with Tailwind + shadcn UI variables. No scattered hardcoded colors.
S2 — Typography: Plus Jakarta Sans for branding/headings, Inter for UI/forms/tables; weights 400-800; loaded in the app (index.html or CSS import); applied globally with consistent scales and line heights.
S3 — Shared components: buttons (primary sky-500, secondary outlined, accent amber-500 when appropriate), inputs, cards (white bg, soft borders, subtle shadows, rounded), badges (semantic soft colors), tables and modals follow the token palette. Reuse existing shadcn components — restyle via tokens, do not duplicate components.
S4 — Layout branding: sidebar shows the PashuVet wordmark (Pashu dark navy + Vet sky blue) with the rounded veterinary cross mark; header clean white; active navigation state consistent; Lucide icons with stroke width 1.75. The product name in UI chrome becomes PashuVet (business copy like page titles stays functional English).
S5 — Logo/mascot assets: brand source material = 3 PNGs in `C:\Users\Alberto\Downloads` (reference sheet, logo+mascot+app-icons lockup, brand guide). No SVG logos or per-pose mascot PNGs exist — use available PNGs (cropped/contained as appropriate) or a faithful inline representation; never unrelated icons or emoji. Assets live in `src/assets/branding/` and `src/assets/mascots/`.
S6 — Validation: `npm run test:run`, `npm run lint`, `npm run build` all green after each phase; no route, auth or API contract changes; no mock data introduced.

## Tasks

- T1 · S1+S2 · tokens + typography + global styles · route: inline · done · commit: "feat: apply PashuVet design tokens and typography base"
- T2 · S3 · shared component restyle (buttons/inputs/cards/badges/tables/modals via tokens) · route: inline · pending
- T3 · S4+S5 · layout branding (sidebar/header/logo/wordmark) + assets pipeline (proper brand mark SVG, favicon — currently the default Vite mark —, rename legacy logo file) · route: inline · pending
- T4 · S6 · full validation pass + visual consistency spot-check · route: inline · pending
- (phases 4-6: mascots, module polish, audits — reopen after the 9 modules task)

## Log

L1 (2026-12-28) user sent the PashuVet brand identity & frontend design system document ("esto que te envio es para el front") with reference image `C:\Users\Alberto\Downloads\PashuVet_ Tu aliado veterinario.png`.
L2 (2026-12-28) scope answer: user selected "Base visual primero y sigo con módulos (Recomendado)".
L3 (2026-12-28) asset inventory: only 3 PNGs in Downloads (main reference, logo+mascot+app-icons lockup, full brand guide); `src/assets/` in the front is empty; no SVG logos, no individual mascot pose files.
L4 (2026-12-28) brand constants verbatim from the spec: slogan "Tu aliado en el cuidado veterinario", emotional message "Porque ellos también cuentan", palette sky-500 #0EA5E9 / sky-700 #0369A1 / sky-50 #F0F9FF / amber-500 #F59E0B / slate-900 #0F172A / slate-500 #64748B / slate-200 #E2E8F0 / slate-50 #F8FAFC; fonts Plus Jakarta Sans (branding/headings) + Inter (UI); Lucide strokeWidth 1.75; mascots Pashu (dog) + cat companion, same 3D style, never in data-dense tables/forms.
L5 (2026-12-28) T1 GREEN: tokens + typography + global styles. RED observed first (2 brand tests failing on #2C7A4B / "VetNAI"), then GREEN: 23 tests, lint exit 0, build exit 0. Changes: `variables.css` gains the PashuVet palette + font tokens (single source); `globals.css` maps every shadcn semantic variable onto them (light and dark primary/ring/sidebar-primary) and exposes `font-sans`/`font-heading`; `theme.css` applies Inter globally and Plus Jakarta Sans to h1-h4; `index.html` loads both Google Fonts and sets title/description to PashuVet; `whitelabelConfig.default` + `APP_NAME` become PashuVet (#0EA5E9 / #F59E0B); the sidebar logo mark is recolored sky-500. Follow-ups recorded: (a) ThemeProvider still does not push the tenant primary into the shadcn `--primary`, so buttons stay PashuVet blue for every tenant — same split that existed before; (b) favicon is still the default Vite mark and the logo file keeps its legacy filename — both land with T3 assets; (c) white text on sky-500 is below WCAG AA for small text (the spec mandates sky-500 primaries) — audit in phase 6.
