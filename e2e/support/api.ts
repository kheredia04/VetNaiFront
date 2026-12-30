import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { APIRequestContext } from '@playwright/test';

const here = path.dirname(fileURLToPath(import.meta.url));
const SESSION_FILE = path.join(here, '..', '.auth', 'session.json');

export interface E2eSession {
  email: string;
  password: string;
  token: string;
  apiBase: string;
  clinicId: number | null;
  clinicName: string | null;
  userId: number | null;
  roles: string[];
}

export function loadSession(): E2eSession {
  return JSON.parse(fs.readFileSync(SESSION_FILE, 'utf8')) as E2eSession;
}

export function authHeaders(token: string): Record<string, string> {
  return { Authorization: `Bearer ${token}`, Accept: 'application/json' };
}

/**
 * Creates a pet through the real API so table tests have deterministic data.
 * Uses the species of an existing clinic pet (species ids are global).
 */
export async function createPet(request: APIRequestContext, name: string): Promise<number> {
  const session = loadSession();
  const headers = authHeaders(session.token);

  const listResponse = await request.get(
    `${session.apiBase}/pet?page=1&per_page=15&sort_by=name&sort_direction=asc`,
    { headers },
  );
  if (!listResponse.ok()) {
    throw new Error(`Could not list pets (${listResponse.status()}): ${await listResponse.text()}`);
  }
  const listBody = await listResponse.json();
  const pets: Array<{ species_id?: number }> = listBody?.data?.data ?? [];
  const speciesId = pets.find((pet) => Boolean(pet.species_id))?.species_id ?? 1;

  const createResponse = await request.post(`${session.apiBase}/pet`, {
    headers,
    data: { name, sex: 'male', species_id: speciesId },
  });
  if (!createResponse.ok()) {
    throw new Error(`Could not create pet (${createResponse.status()}): ${await createResponse.text()}`);
  }
  const createBody = await createResponse.json();
  return createBody.data.id as number;
}

/** Best-effort cleanup so repeated runs do not accumulate test pets. */
export async function deletePet(request: APIRequestContext, id: number): Promise<void> {
  const session = loadSession();
  await request.delete(`${session.apiBase}/pet/${id}`, {
    headers: authHeaders(session.token),
  });
}
