# Front: build the 9 missing feature modules

Objective: build in the VetNAI React front every backend module that has no UI yet, platform modules first (user decision), then the clinical ones.
Branch: `feat/front-missing-modules` (base: `main` @ 50c90fa). Delivery: local-only repo, no PRs; one work-unit commit per task; ~400 authored lines advisory per task.
Test runner: `npm run test:run` (vitest), lint `npm run lint` (oxlint), typecheck `npm run build` (tsc -b).

## Specs

S1 — clinics module: front feature `src/features/clinics` consuming the verified backend routes `GET /api/v1/clinics`, `POST /api/v1/clinics`, `GET /api/v1/clinics/{id}`, `PUT /api/v1/clinics/{id}`, `DELETE /api/v1/clinics/{id}`. Paginated list page, create page, detail/edit page, zod schema with colocated `.schema.test.ts`, api/hooks/types following the `src/features/pets` anatomy. Acceptance: `npm run test:run`, `npm run lint`, `npm run build` all green.

S2 — owner module (clinic owner): front feature `src/features/owners` consuming `GET /api/v1/owner`, `POST /api/v1/owner`, `GET /api/v1/owner/{id}`, `PUT /api/v1/owner/{id}`, `DELETE /api/v1/owner/{id}`. Same anatomy and acceptance criteria as S1.

S3 — appointments module: front feature `src/features/appointments` consuming the 11 verified routes in `routes/api/v1/appointments.php`: list, `upcoming`, `clinic`, `by-date`, `show`, `availability/{clinic_specialty}`, `store`, `update`, `PATCH {id}/cancel`, `PATCH {id}/complete`, `destroy`. Pages: list with upcoming/by-date filters, create, detail with cancel/complete actions. ASSUMPTION: no specialty catalog endpoint exists in the back (verified gap), so the create form derives `clinic_specialty` from available data and flags the gap if a picker is impossible.

S4 — medical-records module: front feature `src/features/medical-records` consuming `GET /api/v1/medical-record/{id}/pets`, `POST /api/v1/medical-record/{id}/pets`, `GET/PUT/DELETE /api/v1/medical-record/{id}` (resource is scoped per pet). Pages: records list for a pet, create record, edit/delete.

S5 — vaccinations module: front feature `src/features/vaccinations` consuming `GET /api/v1/vaccination/{id}/pet`, `POST /api/v1/vaccination/{id}/pet`, `GET/PUT/DELETE /api/v1/vaccination/{id}` (scoped per pet). Pages: vaccination list for a pet, create, edit/delete.

S6 — grooming module: front feature `src/features/grooming` consuming `GET/POST /api/v1/grooming-service/pets/{petId}`, `GET/PUT/DELETE /api/v1/grooming-service/{serviceId}/pets/{petId}`, `GET /api/v1/grooming-service/{id}/pet`. Pages: services list for a pet, create, edit/delete.

S7 — schedules module: front feature `src/features/schedules` consuming the CRUD `GET/POST/GET {id}/PUT/DELETE /api/v1/schedules`. Same anatomy and acceptance criteria as S1.

S8 — slots module: front feature `src/features/slots` consuming the CRUD `GET/POST/GET {id}/PUT/DELETE /api/v1/slots`. Same anatomy and acceptance criteria as S1.

S9 — notifications module: front feature `src/features/notifications` consuming `GET /api/v1/notifications` and `PATCH /api/v1/notifications/{id}/read`. Pages: notification list with mark-as-read action.

S10 — wiring: every new module is reachable: routes added as children of the `DashboardLayout` block in `src/app/router/routes.tsx`, and one entry appended to `NAV_ITEMS` in `src/layouts/DashboardLayout.tsx` (hardcoded array) with a lucide icon. Public strings of new UI code in English (artifact language contract).

## Tasks

- T1 · S1 · clinics · route: inline · done · commit: (see git log, "feat: add clinics module")
- T2 · S2 · owners · route: inline · done · commit: "feat: add owners module with list, create and detail pages"
- T3 · S3 · appointments · route: inline · done · commit: "fix: read paginator last_page from the payload root" + "feat: add appointments module with filters, availability and cancel actions"
- T4 · S4 · medical-records · route: inline · done · commit: "feat: add medical-records module"
- T5 · S5 · vaccinations · route: inline · done · commit: "feat: add vaccinations module"
- T6 · S6 · grooming · route: inline · done · commit: "feat: add grooming module"
- T7 · S7 · schedules · route: inline · done · commit: "feat: add schedules module"
- T8 · S8 · slots · route: inline · done · commit: "feat: add slots module"
- T9 · S9 · notifications · route: inline · pending

## Log

L1 (2026-12-28) user: "vale que modulos estan en el bck y en el front no se han construido?"
L2 (2026-12-28) user: "Si quiero arrancar con todos"
L3 (2026-12-28) scope answer: user selected "Plataforma primero" — build clinics and owner first, then the clinical modules.
L4 (2026-12-28) assumption: order after platform = appointments → medical-records → vaccinations → grooming → schedules → slots → notifications (orchestrator-proposed, not objected).
L5 (2026-12-28) evidence: architecture mapped by read-only explorer — pets feature is the reference anatomy; NAV_ITEMS hardcoded in DashboardLayout.tsx:18; RoleRoute exists but unused; back exposes NO specialty catalog endpoint; all API routes registered explicitly in bootstrap/app.php.
L6 (2026-12-28) T1 GREEN: clinics module committed. 16 tests pass (5 new clinicSchema tests), oxlint clean (pre-existing warnings only), `npm run build` OK. Owners list endpoint (`GET /owner`) was wired minimally in `src/features/owners/` (api+hook+types) because the clinic create form requires the owner select; full owners CRUD lands in T2.
L7 (2026-12-28) T2 GREEN: owners module committed. 21 tests pass (5 new ownerSchema tests), lint exit 0, build exit 0. Backend OwnerRequest only allows name/email/phone (document_id is read-only via API).
L8 (2026-12-28) T3 GREEN: appointments module committed (31 tests, 7 new appointmentSchema tests; lint 0, build 0; RED observed before writing the schema). Scope delivered per S3: schema mirroring AppointmentRequest (pet/owner/specialty required + coerced, date after_or_equal:now, notes optional), api+hooks for the 11 routes (list/upcoming paginated, clinic/by-date/availability raw payloads, find/create/update/cancel/complete/destroy), list page with All/Upcoming/By-date filters (paginated for all+upcoming, raw day list for by-date), create page, detail page with cancel (confirm dialog, releases slot), complete, delete and edit form. Specialty options derive from GET /appointments/clinic distinct clinic_specialty.specialty (documented gap: no catalog endpoint; the form flags it when empty). Availability preview (next 30 days, available>0, first 7 entries) renders inside the form under the specialty select. Timezone stance: naive wall-clock round-trip (datetime-local in, slice(0,16) out) — no TZ conversion anywhere; matches how the backend stores naive datetimes. BUG FIX in the same batch (separate commit): ApiResourceCollection emits the raw LengthAwarePaginator (no meta key), so PetsPage's `data?.meta?.last_page` was always undefined → Next button permanently disabled; PaginatedData type now carries the root paginator fields (current_page/last_page/per_page/total, meta kept for compat) and PetsPage reads `data?.last_page`. Size note: ~1.1k lines across 12 files, above the 400 advisory — S3 mandates 11 routes + 3 pages + filters, no artificial split.
L9 (2026-12-29) T4 GREEN: medical-records module committed. 37 tests pass (6 new medicalRecord schema tests), lint 0, build 0. Follows the backend contract: list/create nested under pet (`GET/POST /medical-record/{petId}/pets`, create requires clinic_id injected from authStore), show/update/delete by record id; update only accepts notes/diagnosis/treatment. Pages: /medical-records (pet selector in-page persisted via ?petId, paginated table with delete), /medical-records/new?petId= (create), /medical-records/:id (detail + inline edit + delete). NAV_ITEMS + routes wired. Build fix: MedicalRecordForm defaultValues accepts nullable API strings.
L10 (2026-12-29) user reported the raw axios timeout message ("timeout of 15000ms exceeded") shown in the UI. getApiError now maps network timeouts (no response + ECONNABORTED / ETIMEDOUT / timeout message) to a friendly message ("The server took too long to respond. Please try again in a moment."); backend payload messages stay untouched. Added errors.test.ts (5 tests, 42 total green; lint 0; build 0).

L11 (2026-12-29) T5 GREEN: vaccinations module committed (branch ft-vaccinations from develop, per new CONTRIBUTING.md flow). 52 tests pass (10 new vaccinationSchema/vaccinationFormSchema tests; RED observed first), lint 0, build 0. Contract: GET/POST /vaccination/{petId}/pet (list paginated desc by date_administered, create with clinic_id from authStore), GET/PUT/DELETE /vaccination/{id}. PUT reuses VaccinationRequest so the whole payload (clinic_id, vaccine_name, date_administered, optional next_due_date) is required on update too; detail page injects clinic_id from authStore. Pages /vaccinations (pet selector via ?petId, paginated table, delete), /vaccinations/new?petId=, /vaccinations/:id (detail + edit + delete). Refactor: PetSelect moved from medical-records/components to src/components/shared/PetSelect.tsx and reused by medical-records and vaccinations. Dates are plain YYYY-MM-DD (backend date columns, no casts); date inputs and slice(0,10) display, no TZ conversion.

L12 (2026-12-29) T6 GREEN: grooming module committed (branch ft-grooming from develop). 61 tests pass (9 new groomingSchema tests; RED observed first), lint 0, build 0. Contract: GET/POST /grooming-service/pets/{petId} (paginated list desc by date, create type/date/price), GET/PUT/DELETE /grooming-service/{serviceId}/pets/{petId} (service+pet ids in path), GET /grooming-service/{id}/pet (detail page shows pet name via this endpoint). PUT reuses GroomingServiceRequest so type/date/price are all required on update. Price validated as non-negative numeric string transformed to number; date plain YYYY-MM-DD. Pages: /grooming (?petId selector, paginated table, delete), /grooming/new?petId=, /grooming/:serviceId/pets/:petId (detail + edit + delete). Routes and nav wired (Scissors icon).

L13 (2026-12-29) T7 GREEN: schedules module committed (branch ft-schedules from develop). 71 tests pass (10 new scheduleSchema tests; RED observed first), lint 0, build 0. Contract: GET /schedules (non-paginated, optional clinic_specialty_id filter), POST /schedules, GET/PUT/DELETE /schedules/{id}. ScheduleRequest: clinic_specialty_id required in-clinic, weekday int 0..6 (0=Sunday..6=Saturday), start_time/end_time date_format:H:i with end_time after start_time, enabled sometimes boolean. Time values normalized to HH:mm via slice(0,5) on input/display (DB returns HH:mm:ss). Specialty options reuse useClinicSpecialties (derived from GET /appointments/clinic; documented gap, form warns when empty and keeps the current specialty selectable on edit). Pages /schedules (filter by specialty), /schedules/new, /schedules/:id (detail + edit + delete). Routes and nav wired (CalendarClock icon).

L14 (2026-12-29) T8 GREEN: slots module committed (branch ft-slots from develop). 78 tests pass (7 new slotSchema tests; RED observed first), lint 0, build 0. Contract: GET /slots (non-paginated, optional clinic_specialty_id and date filters), POST /slots, GET/PUT/DELETE /slots/{id}. SlotRequest: clinic_specialty_id in-clinic, date YYYY-MM-DD, max_appointments integer >= 1 (booked_count never sent). Backend SlotService 422 invariants (duplicate specialty+date, max below booked count, delete booked slot) surface via getApiError toast. Resource-derived fields shown: available and status (available/full badge). Pages /slots (filters by specialty and date), /slots/new, /slots/:id (detail + edit + delete). Routes and nav wired (Clock icon).
