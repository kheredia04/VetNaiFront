import { expect, test } from '@playwright/test';
import { loadSession } from './support/api';

test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Authentication', () => {
  test('unauthenticated visitors are redirected to login', async ({ page }) => {
    await page.goto('/pets');

    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
  });

  test('public clinic signup page renders', async ({ page }) => {
    await page.goto('/registro');

    await expect(page.getByRole('heading', { name: 'Register your clinic' })).toBeVisible();
    await expect(page.locator('#clinic_name')).toBeVisible();
    await expect(page.locator('#responsible_email')).toBeVisible();
    await expect(page.locator('#primary_color')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Create clinic' })).toBeVisible();
  });

  test('invalid credentials show an error alert', async ({ page }) => {
    const session = loadSession();

    await page.goto('/login');
    await page.locator('#email').fill(session.email);
    await page.locator('#password').fill('wrong-password-123');
    await page.getByRole('button', { name: 'Sign in' }).click();

    await expect(page.getByRole('alert')).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
  });

  test('valid credentials land on the dashboard', async ({ page }) => {
    const session = loadSession();

    await page.goto('/login');
    await page.locator('#email').fill(session.email);
    await page.locator('#password').fill(session.password);
    await page.getByRole('button', { name: 'Sign in' }).click();

    await expect(page).toHaveURL(/\/dashboard$/, { timeout: 20_000 });
  });
});
