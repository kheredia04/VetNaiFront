# E2E tests (Playwright)

End-to-end tests that drive a real browser against the Vite dev server and the
Laravel API (Sail/Docker).

## Prerequisites

1. Backend running locally (Docker/Sail) and reachable at `http://localhost`
   with at least one clinic whose domain is `localhost` and at least one pet
   (used to read a valid `species_id`).
2. `@playwright/test` is already in devDependencies. The config uses the
   locally installed Google Chrome (`channel: 'chrome'`). To use the bundled
   browser instead run `npx playwright install chromium` and set
   `E2E_CHANNEL=chromium`.

## Run

```powershell
npm run e2e          # headless, list reporter
npm run e2e:ui       # Playwright UI mode
```

If the dev server is not running, Playwright starts `npm run dev` on port 5173
automatically.

## How it authenticates

`e2e/global-setup.ts` logs in with the dedicated E2E account (`e2e@vetyx.test`)
or, on first run, registers a clinic + responsible user through the public
`POST /auth/register-clinic` endpoint (the responsible gets the owner + admin
roles). It then writes:

- `e2e/.auth/state.json`: browser storage state (the app's persisted zustand
  stores: auth session, English locale, light theme).
- `e2e/.auth/session.json`: API token and credentials consumed by the tests
  and helpers.

Both files are gitignored.

## Environment overrides

| Variable        | Default                        | Purpose                          |
| --------------- | ------------------------------ | -------------------------------- |
| `E2E_BASE_URL`  | `http://localhost:5173`        | Front URL (skips webServer)      |
| `E2E_API_BASE`  | `http://localhost/api/v1`      | API base for setup and helpers   |
| `E2E_EMAIL`     | `e2e@vetyx.test`               | E2E user email                   |
| `E2E_PASSWORD`  | `E2ePass123!`                  | E2E user password                |
| `E2E_CLINIC_NAME` | `E2E Clinic`                 | Clinic name on first-run signup  |
| `E2E_CHANNEL`   | `chrome`                       | Playwright browser channel       |

## Specs

- `auth.spec.ts`: redirect to login, public clinic signup page, invalid
  credentials alert, successful login to the dashboard.
- `pets.spec.ts`: creates a pet through the API, finds it with the DataTable
  search, deletes it with the row action + confirmation dialog and checks the
  no-results state.
- `appointments.spec.ts`: quick view (`Upcoming`) and status filter map to
  active filter chips; chips can be removed individually.
- `access.spec.ts`: role matrix loads (global scope for super admin, clinic
  scope for owner), toggling a permission marks the role dirty without saving,
  and the Users tab behaves accordingly (super admin finds the E2E user through
  the DataTable search; owner sees no editable users).
