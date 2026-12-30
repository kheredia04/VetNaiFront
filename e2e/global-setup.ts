import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { request, type APIRequestContext } from '@playwright/test';

const here = path.dirname(fileURLToPath(import.meta.url));

const AUTH_DIR = path.join(here, '.auth');
const STATE_FILE = path.join(AUTH_DIR, 'state.json');
const SESSION_FILE = path.join(AUTH_DIR, 'session.json');

const apiBase = process.env.E2E_API_BASE ?? 'http://localhost/api/v1';
const baseURL = process.env.E2E_BASE_URL ?? 'http://localhost:5173';
const email = process.env.E2E_EMAIL ?? 'e2e@vetyx.test';
const password = process.env.E2E_PASSWORD ?? 'E2ePass123!';


const jsonHeaders = { Accept: 'application/json', 'Content-Type': 'application/json' };

interface AuthPayload {
  access_token: string;
  token_type: string;
  user: Record<string, unknown>;
  clinic: Record<string, unknown>;
}

async function readAuthData(
  response: { ok(): boolean; status(): number; text(): Promise<string> },
  label: string,
): Promise<AuthPayload | null> {
  if (!response.ok()) {
    return null;
  }
  const text = await response.text();
  try {
    const body = JSON.parse(text) as { data?: AuthPayload };
    return body.data ?? null;
  } catch {
    throw new Error(`Unexpected non-JSON response from ${label} (${response.status()}): ${text.slice(0, 120)}`);
  }
}

async function authenticate(context: APIRequestContext): Promise<AuthPayload> {
  // Existing E2E user: login directly.
  const login = await context.post(`${apiBase}/auth/login`, {
    headers: jsonHeaders,
    data: { email, password, device_name: 'e2e' },
  });
  const loggedIn = await readAuthData(login, 'login');
  if (loggedIn) {
    return loggedIn;
  }

  // First run: register a dedicated E2E clinic + responsible user.
  // Without an explicit role the signup creates the owner/admin responsible
  // account (E2E_ROLE=super_admin is only used for legacy pre-seeded users).
  const register = await context.post(`${apiBase}/auth/register-clinic`, {
    headers: jsonHeaders,
    data: {
      clinic_name: process.env.E2E_CLINIC_NAME ?? 'E2E Clinic',
      responsible_name: 'E2E User',
      responsible_email: email,
      password,
      password_confirmation: password,
      primary_color: '#0EA5E9',
      secondary_color: '#F59E0B',
    },
  });
  const created = await readAuthData(register, 'register-clinic');
  if (created) {
    return created;
  }

  throw new Error(
    `E2E auth setup failed: could not login or register clinic for ${email} (${register.status()}).`,
  );
}

export default async function globalSetup(): Promise<void> {
  fs.mkdirSync(AUTH_DIR, { recursive: true });

  const context = await request.newContext();
  const session = await authenticate(context);

  const headers = {
    Authorization: `Bearer ${session.access_token}`,
    Accept: 'application/json',
  };

  const clinicsResponse = await context.get(`${apiBase}/auth/clinics`, { headers });
  const clinics = clinicsResponse.ok()
    ? ((await clinicsResponse.json()).data ?? [])
    : [];

  await context.dispose();

  // Persisted zustand stores expected by the app on boot.
  const authState = {
    state: {
      token: session.access_token,
      user: session.user,
      clinic: session.clinic,
      clinics,
    },
    version: 0,
  };

  const storageState = {
    cookies: [],
    origins: [
      {
        origin: baseURL,
        localStorage: [
          { name: 'vetyx-auth', value: JSON.stringify(authState) },
          {
            name: 'vetyx-locale',
            value: JSON.stringify({ state: { locale: 'en' }, version: 0 }),
          },
          {
            name: 'vetyx-ui',
            value: JSON.stringify({
              state: { theme: 'light', sidebarOpen: true },
              version: 0,
            }),
          },
        ],
      },
    ],
  };

  fs.writeFileSync(STATE_FILE, JSON.stringify(storageState, null, 2));

  fs.writeFileSync(
    SESSION_FILE,
    JSON.stringify(
      {
        email,
        password,
        token: session.access_token,
        apiBase,
        clinicId: session.clinic?.id ?? null,
        clinicName: session.clinic?.name ?? null,
        userId: session.user?.id ?? null,
        roles: ((session.user?.roles as Array<{ name: string }> | undefined) ?? []).map(
          (role) => role.name,
        ),
      },
      null,
      2,
    ),
  );
}
