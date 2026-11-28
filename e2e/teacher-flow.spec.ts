import { test, expect } from '@playwright/test';

test.describe('Faculty & Administrator Studio Flow End-to-End', () => {
  test('faculty member can sign in and access teaching studio metrics', async ({ page }) => {
    // 1. Visit login
    await page.goto('/login');
    await page.fill('input[type="email"]', 'dr.rajesh.verma@example.com');
    await page.fill('input[type="password"]', 'TeacherPass123!');
    await page.click('button[type="submit"]');

    // 2. Wait for auth redirect
    await page.waitForURL((url) => !url.pathname.includes('/login'), { timeout: 10000 });

    // 3. Open Teacher Dashboard
    await page.goto('/teacher/dashboard');
    await expect(page.locator('h1')).toContainText(/Teacher Studio & Course Authoring/i);
    await expect(page.locator('text=Total Students Enrolled').first()).toBeVisible();
    await expect(page.locator('button:has-text("Create New Course")')).toBeVisible();
  });

  test('system administrator can review telemetry and view pending faculty', async ({ page }) => {
    // 1. Visit login
    await page.goto('/login');
    await page.fill('input[type="email"]', 'admin@collablearn.edu');
    await page.fill('input[type="password"]', 'AdminPass123!');
    await page.click('button[type="submit"]');

    // 2. Wait for auth redirect
    await page.waitForURL((url) => !url.pathname.includes('/login'), { timeout: 10000 });

    // 3. Open Admin Dashboard
    await page.goto('/admin/dashboard');
    await expect(page.locator('h1')).toContainText(/Platform Operations & Moderation/i);
    await expect(page.locator('text=Total Accounts').first()).toBeVisible();
    await expect(page.locator('text=Export CSV').first()).toBeVisible();
  });
});
