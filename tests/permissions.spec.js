import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage.js';

const ALL_PAGES = [
  'Approval Queue', 'Templates', 'Variables', 'Header & Footer', 'E-Signatures',
  'Communications', 'Email Templates', 'Passcode Rules', 'Audit Logs',
  'Analytics', 'User Accounts', 'User Privileges',
];

const sidebarLink = (page, name) =>
  page.getByRole('navigation').getByRole('link', { name, exact: true });

async function expectSidebar(page, visible) {
  await expect(sidebarLink(page, visible[0])).toBeVisible(); // wait until the sidebar has loaded
  for (const name of ALL_PAGES) {
    await expect(sidebarLink(page, name)).toHaveCount(visible.includes(name) ? 1 : 0);
  }
}

async function loginAs(browser, baseURL, email, password) {
  const context = await browser.newContext({ baseURL, storageState: { cookies: [], origins: [] } });
  const page = await context.newPage();
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(email, password);
  return { context, page };
}

test.describe('Role based sidebar', () => {
  test('admin sees every page', async ({ page }) => {
    await page.goto('/templates');
    await expectSidebar(page, ALL_PAGES);
  });

  test('template creator sees only Templates, Variables and Header & Footer', async ({ browser, baseURL }) => {
    const { context, page } = await loginAs(browser, baseURL, process.env.CREATOR_EMAIL, process.env.CREATOR_PASSWORD);
    await expectSidebar(page, ['Templates', 'Variables', 'Header & Footer']);
    await context.close();
  });

  test('approver sees only Approval Queue, Templates and Header & Footer', async ({ browser, baseURL }) => {
    const { context, page } = await loginAs(browser, baseURL, process.env.APPROVER_EMAIL, process.env.APPROVER_PASSWORD);
    await expectSidebar(page, ['Approval Queue', 'Templates', 'Header & Footer']);
    await context.close();
  });

  test('creator opening User Accounts by address sees Access Restricted', async ({ browser, baseURL }) => {
  const { context, page } = await loginAs(browser, baseURL, process.env.CREATOR_EMAIL, process.env.CREATOR_PASSWORD);
  await expect(sidebarLink(page, 'Templates')).toBeVisible(); // wait until the login has finished

  await page.goto('/admin/users');

  await expect(page.getByText('Access Restricted', { exact: true })).toBeVisible();
  await expect(page.getByText(/only accessible to users with user management permission/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'New user' })).toHaveCount(0);
  await context.close();
});
});