import { expect, test } from '@playwright/test';
import { loadSession } from './support/api';

test.describe('Access control page', () => {
  test('shows the role matrix and lists manageable users', async ({ page }) => {
    const session = loadSession();
    const isSuperAdmin = session.roles.includes('super_admin');

    await page.goto('/access');
    await expect(page.getByRole('heading', { name: 'Access control' })).toBeVisible();

    // Roles tab: global scope for super admins, clinic scope for owners.
    await expect(page.getByText('Menu permissions per role')).toBeVisible();
    await expect(page.locator('#access-clinic-scope')).toContainText(
      isSuperAdmin ? 'Global defaults' : (session.clinicName ?? ''),
    );

    const staffCard = page.locator('section', {
      has: page.getByRole('heading', { name: 'Staff' }),
    });
    const firstPermission = staffCard.getByRole('checkbox').first();
    const saveButton = staffCard.getByRole('button', { name: 'Save changes' });

    await expect(saveButton).toBeDisabled();

    // Toggling a permission marks the role dirty without saving to the server.
    await firstPermission.click();
    await expect(saveButton).toBeEnabled();
    await firstPermission.click();
    await expect(saveButton).toBeDisabled();

    // Users tab lists the E2E user through the shared DataTable search.
    await page.getByRole('button', { name: 'Users', exact: true }).click();
    const search = page.getByRole('searchbox', { name: /Search by name or email/ });
    await expect(search).toBeVisible();

    await search.fill(session.email);
    if (isSuperAdmin) {
      await expect(page.getByRole('table').getByText(session.email)).toBeVisible();
      await expect(page.getByText('Showing 1-1 of 1 records').first()).toBeVisible();
    } else {
      // Owners cannot manage themselves and are excluded from the listing.
      await expect(page.getByText('No results', { exact: true }).first()).toBeVisible();
    }
  });
});
