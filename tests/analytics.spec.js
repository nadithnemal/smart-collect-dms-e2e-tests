import { test, expect } from '@playwright/test';
import { AnalyticsPage } from '../pages/AnalyticsPage.js';

test.describe('Analytics Dashboard', () => {
  let analytics;

  test.beforeEach(async ({ page }) => {
    analytics = new AnalyticsPage(page);
    await analytics.goto();
  });

  test('analytics page loads with its four cards', async ({ page }) => {
    await expect(page).toHaveURL(/\/admin$/);
    await expect(analytics.heading).toBeVisible();
    for (const title of analytics.cardTitles) {
      await expect(analytics.cardTitle(title)).toBeVisible();
    }
    for (const range of analytics.ranges) {
      await expect(analytics.rangeButton(range)).toBeVisible();
    }
    await expect(analytics.refreshButton).toBeVisible();
  });

  test('every time range can be selected and the dashboard stays intact', async () => {
    for (const range of analytics.ranges) {
      await analytics.rangeButton(range).click();
      await expect(analytics.heading).toBeVisible();
      await expect(analytics.cardTitle(analytics.cardTitles[0])).toBeVisible();
    }
  });

  test('refresh keeps the dashboard intact', async () => {
    await analytics.refreshButton.click();

    await expect(analytics.heading).toBeVisible();
    for (const title of analytics.cardTitles) {
      await expect(analytics.cardTitle(title)).toBeVisible();
    }
  });

  test('each card link leaves the dashboard', async ({ page }) => {
  for (const name of analytics.links) {
    await analytics.link(name).click();
    await expect(page).not.toHaveURL(/\/admin$/);

    await page.getByRole('link', { name: 'Analytics', exact: true }).click();
    await expect(page).toHaveURL(/\/admin$/);
    await expect(analytics.heading).toBeVisible();
  }
});
});