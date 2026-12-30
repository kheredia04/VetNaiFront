import { expect, test } from '@playwright/test';

test.describe('Appointments DataTable', () => {
  test('quick views and status filter map to active filter chips', async ({ page }) => {
    await page.goto('/appointments');
    await expect(page.getByRole('heading', { name: 'Appointments' })).toBeVisible();

    // Quick view "Upcoming" adds an upcoming filter chip.
    await page.getByRole('button', { name: 'Upcoming', exact: true }).click();
    await expect(page.getByText('Upcoming appointments', { exact: true })).toBeVisible();

    // Advanced status filter adds a second chip.
    await page.getByRole('button', { name: /^Filters(\s\d+)?$/ }).click();
    await page.locator('#appointments-filter-status').click();
    await page.getByRole('option', { name: 'Scheduled' }).click();
    await expect(page.getByText('Status: Scheduled', { exact: true })).toBeVisible();

    // Remove the upcoming chip only; the status chip remains.
    await page
      .getByRole('button', { name: 'Clear filters: Upcoming appointments' })
      .click();
    await expect(page.getByText('Upcoming appointments', { exact: true })).toHaveCount(0);
    await expect(page.getByText('Status: Scheduled', { exact: true })).toBeVisible();

    // Remove the remaining chip.
    await page.getByRole('button', { name: 'Clear filters: Status: Scheduled' }).click();
    await expect(page.getByText('Status: Scheduled', { exact: true })).toHaveCount(0);
  });
});
