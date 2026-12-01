import { expect, test } from '@playwright/test';

test('opens and refreshes the public preview and follows its calls to action', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  const response = await page.goto('/tepolab');
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Every change measured. Every improvement understood.');
  await expect(page.getByText(/product preview/i)).toHaveCount(0);
  await expect(page).toHaveTitle('TepoLab | Agent Change Intelligence | MarcheAgents');
  await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute('href', 'https://marcheagents.com/tepolab');
  await expect(page.locator('head meta[property="og:title"]')).toHaveAttribute('content', /TepoLab/);
  await page.reload();
  await expect(page.getByRole('radio', { name: 'Prompt Change' })).toBeChecked();
  await page.getByRole('link', { name: 'How It Works' }).click();
  await expect(page).toHaveURL(/#how-it-works$/);
  await expect(page.getByRole('heading', { name: 'How TepoLab works' })).toBeFocused();
  await page.getByRole('link', { name: 'Explore Experiment Lab' }).click();
  await expect(page).toHaveURL(/#experiment-lab$/);
  await expect(page.getByRole('heading', { name: 'Interactive Experiment Lab' })).toBeFocused();
  await expect(page.getByText('These capabilities are planned and are not implemented in this preview.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Or email MarcheAgents' })).toHaveAttribute('href', 'mailto:info@marcheagents.com?subject=TepoLab%20Early%20Access');
  await page.getByRole('link', { name: 'Request Early Access' }).click();
  await expect(page).toHaveURL(/\/contact$/);
  await expect(page.locator('main form')).toBeVisible();
  await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute('href', 'https://marcheagents.com/');
  await expect(page).toHaveTitle('Email Automation & AI Customer Agent Australia | MarcheAgent');
  expect(errors).toEqual([]);
});

test('updates each scenario, chart and report via native keyboard and pointer controls', async ({ page }) => {
  await page.goto('/tepolab');
  const lab = page.getByRole('region', { name: 'Interactive Experiment Lab' });
  const outcome = lab.getByRole('status');
  const evaluator = lab.getByRole('complementary', { name: 'Evaluation Agent' });
  const candidate = lab.locator('.tepo-config').filter({ has: page.getByRole('heading', { name: 'Candidate', exact: true }) });
  const successBar = lab.locator('.tepo-metric').first().locator('.tepo-chart-row').last().locator('.tepo-bar > span');
  await expect(lab.getByText(/This demonstration does not execute a live AI agent/)).toBeVisible();
  await expect(lab.getByRole('radio', { name: 'Prompt Change' })).toBeChecked();
  await expect(candidate).toContainText('v1.3');
  await expect(outcome).toHaveText(/92%, Improvement \(\+8 pp\).*2\.8 s, Improvement \(\u221218%\).*\$0\.032, Improvement \(\u221216%\)/);
  await expect(successBar).toHaveAttribute('style', /width: 92%/);
  await expect(evaluator).toContainText('simpler instructions', { ignoreCase: true });
  await expect(evaluator).toContainText('complex multi-tool tasks');
  await lab.getByRole('radio', { name: 'Prompt Change' }).focus();
  await page.keyboard.press('ArrowRight');

  await expect(lab.getByRole('radio', { name: 'Model Change' })).toBeFocused();
  await expect(lab.getByRole('radio', { name: 'Model Change' })).toBeChecked();
  await expect(candidate).toContainText('Advanced');
  await expect(outcome).toHaveText(/96%, Improvement \(\+12 pp\).*4\.6 s, Regression \(\+35%\).*\$0\.071, Regression \(\+87%\)/);
  await expect(successBar).toHaveAttribute('style', /width: 96%/);
  await expect(lab.getByText('b6f092d')).toBeVisible();
  await expect(evaluator).toContainText('Stronger reasoning');
  await expect(evaluator).toContainText('hybrid routing');

  await lab.locator('label').filter({ hasText: 'Tool Schema Change' }).click();
  await expect(lab.getByRole('radio', { name: 'Tool Schema Change' })).toBeChecked();
  await expect(candidate).toContainText('v3');
  await expect(outcome).toHaveText(/76%, Regression \(\u22128 pp\).*4\.1 s, Regression \(\+21%\).*\$0\.046, Regression \(\+21%\)/);
  await expect(successBar).toHaveAttribute('style', /width: 76%/);
  await expect(lab.getByText('d94e0b1')).toBeVisible();
  await expect(evaluator).toContainText('validation failures');
  await expect(evaluator).toContainText('backwards-compatible parameter');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
});

test('links the homepage products and preserves the existing demo navigation', async ({ page, isMobile }) => {
  await page.goto('/');
  await expect(page.getByText(/product preview/i)).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Open Agent Ops Board' })).toHaveAttribute('href', '/app/agent-ops');
  await page.getByRole('link', { name: 'Explore TepoLab' }).click();
  await expect(page).toHaveURL(/\/tepolab$/);
  if (isMobile) await page.getByRole('button', { name: 'Open menu' }).click();
  const nav = page.getByRole('navigation', { name: isMobile ? 'Mobile' : 'Main' });
  await expect(nav.getByRole('link', { name: 'TepoLab' })).toHaveAttribute('aria-current', 'page');
  await nav.getByRole('link', { name: 'Agent OPS Demo' }).click();
  await expect(page).toHaveURL(/\/app\/features\/email-support$/);
  if (isMobile) await page.getByRole('button', { name: 'Open menu' }).click();
  await nav.getByRole('link', { name: 'TepoLab' }).click();
  await expect(page.getByRole('heading', { name: 'Interactive Experiment Lab' })).toBeVisible();
});

test('keeps the preview public and the AOB product behind its existing login gate', async ({ page, baseURL }) => {
  test.skip(process.env.VITE_AOB_DASHBOARD_MOCK === '1', 'Requires the production AOB adapter.');
  const sessionRequests: string[] = [];
  await page.route('**/bff/session', (route) => {
    sessionRequests.push(route.request().url());
    return route.fulfill({ json: { authenticated: false } });
  });
  await page.route(/\/auth\/login\?return_to=/, (route) => route.fulfill({ body: 'Test login destination' }));

  await page.goto('/tepolab');
  await expect(page.getByRole('heading', { name: 'Interactive Experiment Lab' })).toBeVisible();
  expect(sessionRequests).toEqual([]);
  await page.getByRole('link', { name: 'MarcheAgents home' }).click();
  await page.getByRole('link', { name: 'Open Agent Ops Board' }).click();
  await expect(page.getByTestId('aob-auth-signed-out')).toBeVisible();
  expect(sessionRequests).toHaveLength(1);
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page).toHaveURL(/\/auth\/login\?return_to=/);
  const login = new URL(page.url());
  expect(login.origin).toBe(new URL(sessionRequests[0]).origin);
  expect(login.searchParams.get('return_to')).toBe(new URL('/app/agent-ops', baseURL).href);
});
