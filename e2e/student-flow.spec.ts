import { test, expect } from '@playwright/test';

test.describe('Student Learning Journey End-to-End', () => {
  test('visitor can explore catalog and inspect curriculum details', async ({ page }) => {
    // 1. Visit landing page
    await page.goto('/');
    await expect(page).toHaveTitle(/CollabLearn/);
    await expect(page.locator('text=CollabLearn')).toBeVisible();

    // 2. Navigate to course catalog
    await page.goto('/courses');
    await expect(page.locator('h1')).toContainText(/Curriculum & Course Catalog/i);

    // 3. Search for Python course
    const searchInput = page.locator('input[placeholder*="Search by title"]');
    await expect(searchInput).toBeVisible();
    await searchInput.fill('Python');
    await page.keyboard.press('Enter');

    // 4. Verify catalog filters
    await expect(page.locator('text=Python').first()).toBeVisible();
  });

  test('student can sign in, review enrolled classes, and view leaderboard', async ({ page }) => {
    // 1. Visit login page
    await page.goto('/login');
    await expect(page.locator('h2')).toContainText(/Welcome back/i);

    // 2. Submit credentials
    await page.fill('input[type="email"]', 'aarav.sharma@example.com');
    await page.fill('input[type="password"]', 'StudentPass123!');
    await page.click('button[type="submit"]');

    // 3. Wait for authentication navigation
    await page.waitForURL((url) => !url.pathname.includes('/login'), { timeout: 10000 });

    // 4. Navigate to My Learning dashboard
    await page.goto('/my-learning');
    await expect(page.locator('h1')).toContainText(/My Enrolled Curricula/i);

    // 5. Navigate to platform Leaderboard
    await page.goto('/leaderboard');
    await expect(page.locator('h1')).toContainText(/Global Academic Leaderboard/i);
    await expect(page.locator('text=XP').first()).toBeVisible();
  });
});
