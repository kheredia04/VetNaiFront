import { expect, test } from '@playwright/test';
import { createPet, deletePet } from './support/api';

test.describe('Pets DataTable', () => {
  let createdPetId: number | null = null;

  test.afterEach(async ({ request }) => {
    if (createdPetId) {
      await deletePet(request, createdPetId);
      createdPetId = null;
    }
  });

  test('searches a created pet and deletes it from the row action', async ({ page, request }) => {
    const petName = `E2E Pet ${Date.now()}`;
    createdPetId = await createPet(request, petName);

    await page.goto('/pets');
    await expect(page.getByRole('heading', { name: 'Pets' })).toBeVisible();

    const search = page.getByRole('searchbox', { name: /Search by name/ });
    await search.fill(petName);

    const table = page.getByRole('table');
    await expect(table.getByText(petName)).toBeVisible();
    await expect(page.getByText('Showing 1-1 of 1 records').first()).toBeVisible();

    await table.getByRole('button', { name: `Delete ${petName}` }).click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('heading', { name: 'Delete pet' })).toBeVisible();
    await dialog.getByRole('button', { name: 'Delete', exact: true }).click();

    await expect(page.getByText('No results', { exact: true }).first()).toBeVisible();
    createdPetId = null;
  });
});
