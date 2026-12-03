import { test, expect } from '@playwright/test';

test.describe('Home Page - Quality & Functional', () => {
  test('should load the homepage and display the hero section', async ({ page }) => {
    await page.goto('/');

    const heroTitle1 = page.locator('h1').first();
    await expect(heroTitle1).toBeVisible();

    await expect(page.getByText('Instant Results').or(page.getByText('Hasil Instan'))).toBeVisible();
    await expect(page.getByText('Fully Private').or(page.getByText('100% Privat'))).toBeVisible();
  });

  test('should open the demo dashboard, verify Account Switcher & Delete Confirm Modal', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(1500);

    const demoButton = page.getByRole('button', { name: /View Live Demo|Lihat Contoh Hasil/i });
    await expect(demoButton).toBeVisible();
    await demoButton.click();

    const terminalHeader = page.getByText(/Terminal - /i);
    await expect(terminalHeader).toBeVisible({ timeout: 5000 });

    const continueBtn = page.locator('button', { hasText: /Continue|Lanjutkan/i });
    await expect(continueBtn).toBeEnabled({ timeout: 15000 });
    await continueBtn.click({ force: true });

    const demoBannerText = page.getByText(/Demo Mode|Mode Demo/i);
    await expect(demoBannerText).toBeVisible({ timeout: 5000 });

    // Search deterministically since default sort is random
    const searchInput = page.getByPlaceholder(/Cari user|Search user/i);
    await expect(searchInput).toBeVisible({ timeout: 10000 });
    await searchInput.fill('unfollower_user_0');
    await expect(page.getByText('@unfollower_user_0')).toBeVisible({ timeout: 10000 });

    // Verify Account Switcher dropdown & custom bilingual Delete Confirm Modal (no native confirm)
    const switcherBtn = page.getByTestId('account-switcher-trigger');
    await expect(switcherBtn).toBeVisible({ timeout: 5000 });
    await switcherBtn.click();

    const removeBtn = page.getByRole('button', { name: /Hapus data @demo_user|Remove @demo_user data/i });
    await expect(removeBtn).toBeVisible({ timeout: 5000 });
    await removeBtn.click();

    const confirmModal = page.getByTestId('delete-account-modal');
    await expect(confirmModal).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(confirmModal).toBeHidden();
  });

  test('language switch functionality', async ({ page }) => {
    await page.goto('/');

    const langSwitcher = page.locator('button').filter({ hasText: /ID|EN/ });
    if (await langSwitcher.count() > 0) {
      await langSwitcher.first().click();
      await expect(page.getByText(/Followins/).first()).toBeVisible();
    }
  });

  test('dark mode toggle persists across reload', async ({ page }) => {
    await page.goto('/');
    const darkToggle = page.getByRole('button', { name: /Toggle Dark Mode/i });
    await expect(darkToggle).toBeVisible();

    const initiallyDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
    await darkToggle.click();

    const afterClickDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
    expect(afterClickDark).toBe(!initiallyDark);

    await page.reload();
    if (afterClickDark) {
      await expect(page.locator('html')).toHaveClass(/\bdark\b/, { timeout: 5000 });
    } else {
      await expect(page.locator('html')).not.toHaveClass(/\bdark\b/, { timeout: 5000 });
    }
  });

  test('privacy policy reflects IndexedDB, Turnstile, Resend, and static effective date', async ({ page }) => {
    await page.goto('/privacy');
    await expect(page.getByText(/FollowinsDB/i)).toBeVisible();
    await expect(page.getByText(/Cloudflare Turnstile/i)).toBeVisible();
    await expect(page.getByText(/Resend/i)).toBeVisible();
    await expect(page.getByText(/3 Desember 2026|December 3, 2026/i)).toBeVisible();
  });
});
