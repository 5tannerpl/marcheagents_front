import { expect, test } from '@playwright/test';

test('landing page shows the updated MarcheAgent hero and featured agent', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page).toHaveTitle('AI Email Automation & Healthcare Rostering | MarcheAgent');
  await expect(page.locator('head meta[name="description"]')).toHaveAttribute(
    'content',
    'Enterprise AI agents for Australian businesses. Automate inbox triage and customer support, with clinical shift scheduling in development at MarcheAgent.',
  );
  await expect(
    page.getByRole('heading', { level: 1 }),
  ).toHaveText('Email Automation, Customer Agents & Healthcare Rostering AI');
  await expect(page.getByText('Enterprise AI Agent Platform | Built for Australian Operations')).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: /from busy client inboxes to complex clinical shift schedules/i })).toBeVisible();
  await expect(page.getByText(/uses fictional data, does not update live rosters and does not send SMS or email/i)).toBeVisible();
  await expect(
    page.getByRole('link', { name: /explore agent demos/i }),
  ).toHaveCount(0);
  // Featured Agent section appears before Platform Capabilities
  const headings = await page
    .getByRole('heading', { level: 2 })
    .allTextContents();
  expect(headings.indexOf('Featured Agent')).toBeLessThan(
    headings.indexOf('Platform Capabilities'),
  );
  await page
    .getByTestId('feature-card-email-support')
    .getByRole('link', { name: 'Try Demo' })
    .click();
  await expect(page).toHaveURL(/\/features\/email-support\/demo/);
});

test('See How It Works links to the Agent Catalog', async ({ page }) => {
  await page.goto('/');
  await expect(
    page.getByRole('link', { name: 'See How It Works', exact: true }),
  ).toHaveAttribute('href', 'https://marcheagents.com/features');
});

test('homepage describes email and healthcare workflows and links Australian privacy content to the demo', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Enterprise AI Agent Platform | Built for Australian Operations')).toBeVisible();
  const workflows = page.getByRole('region', { name: 'Email Automation, Customer Support & Healthcare Rostering' });
  await expect(workflows.getByRole('heading', { level: 3 })).toHaveText([
    'Intelligent Email Automation', 'AI Email Agent', 'AI Customer Agent', 'Healthcare Rostering Agent',
  ]);
  const rostering = workflows.getByRole('article').filter({ has: page.getByRole('heading', { name: 'Healthcare Rostering Agent' }) });
  await expect(rostering).toContainText('In development');
  const privacy = page.getByRole('region', { name: 'Built for Australian Enterprise & Healthcare Workflows' });
  await expect(privacy).toContainText('Australian Privacy Principles (APPs)');
  await expect(privacy).toContainText('SCHADS Award where it applies');
  await privacy.getByRole('link', { name: 'Explore the Data Protection Demo' }).click();
  await expect(page).toHaveURL(/\/features\/email-support\/data-protection$/);
});

test('navigation links to the email demo through the agent catalog', async ({
  page,
  isMobile,
}) => {
  await page.goto('/');
  if (isMobile) await page.getByRole('button', { name: 'Open menu' }).click();
  const nav = page.getByRole('navigation', { name: isMobile ? 'Mobile' : 'Main' });
  await expect(nav.getByRole('link')).toHaveText([
    'Home', 'TepoLab', 'Agent Catalog', 'Data Protection', 'Agent OPS Demo', 'Contact Us',
  ]);
  await nav.getByRole('link', { name: 'Agent Catalog' }).click();
  const emailCard = page.getByTestId('feature-card-email-support');
  await expect(emailCard.getByText('Available')).toBeVisible();
  await expect(page.getByText('Coming Soon').first()).toBeVisible();
  // coming-soon cards must not expose any launch link
  await expect(
    page.getByTestId('feature-card-coming-soon-1').getByRole('link'),
  ).toHaveCount(0);
  await emailCard.getByRole('link', { name: 'Try Demo' }).click();
  await expect(page).toHaveURL(/\/features\/email-support\/demo(?:\?|$)/);
});

test('five-step demo walkthrough with identity switching', async ({ page }) => {
  await page.goto('/features/email-support/demo');
  await expect(page.getByTestId('mode-badge').first()).toContainText(
    'SIMULATED',
  );
  await expect(page.getByTestId('email-viewer')).toBeVisible();

  // Steps 2-4
  await page.getByRole('button', { name: /next/i }).click();
  await expect(page.getByTestId('intent-panel')).toBeVisible();
  await page.getByRole('button', { name: /next/i }).click();
  await expect(page.getByTestId('case-split')).toBeVisible();
  await page.getByRole('button', { name: /next/i }).click();
  await expect(page.getByTestId('retrieval-panel')).toBeVisible();

  // Alice: only Project A evidence
  await expect(page.getByTestId('evidence-evidence-a-100')).toBeVisible();
  await expect(page.getByTestId('evidence-evidence-b-200')).toHaveCount(0);
  await expect(page.getByTestId('withheld-summary')).toBeVisible();

  // Switch to Carol: B evidence appears
  await page.getByRole('radio', { name: /carol/i }).click();
  await expect(page.getByTestId('evidence-evidence-b-200')).toBeVisible();
  await expect(page.getByTestId('evidence-evidence-c-300')).toHaveCount(0);

  // Switch to David: everything, nothing withheld
  await page.getByRole('radio', { name: /david/i }).click();
  await expect(page.getByTestId('evidence-evidence-c-300')).toBeVisible();
  await expect(page.getByTestId('withheld-summary')).toHaveCount(0);

  // Step 5 and back to step 1
  await page.getByRole('button', { name: /next/i }).click();
  await expect(page.getByTestId('reply-draft')).toBeVisible();
  await expect(page).toHaveURL(/step=ai-reply/);
  for (let i = 0; i < 4; i++) {
    await page.getByRole('button', { name: /previous/i }).click();
  }
  await expect(page.getByTestId('email-viewer')).toBeVisible();
});

test('demo restores step and identity from URL on refresh', async ({
  page,
}) => {
  await page.goto(
    '/features/email-support/demo?step=secure-retrieval&identity=carol',
  );
  await expect(page.getByTestId('retrieval-panel')).toBeVisible();
  await expect(page.getByTestId('evidence-evidence-b-200')).toBeVisible();
});

test('inspector tabs switch between context, policy and audit', async ({
  page,
}) => {
  await page.goto('/features/email-support/demo');
  await expect(page.getByTestId('context-inspector')).toBeVisible();
  await page.getByRole('tab', { name: /policy evaluation/i }).click();
  await expect(page.getByTestId('policy-inspector')).toBeVisible();
  await page.getByRole('tab', { name: /audit events/i }).click();
  await expect(page.getByTestId('audit-timeline')).toBeVisible();
});

test('protected live routes show the live operations demo intro', async ({ page }) => {
  await page.goto('/app/features/email-support');
  await expect(
    page.getByRole('heading', { name: /live ai agent operations demo/i }),
  ).toBeVisible();
  await expect(page.getByTestId('mode-badge')).toContainText(
    'SERVER-ENFORCED POLICY',
  );
});

test('legacy /demo route redirects to the feature demo', async ({ page }) => {
  await page.goto('/demo');
  await expect(page).toHaveURL(/\/features\/email-support\/demo/);
});

test('data protection page runs scenarios one at a time', async ({ page }) => {
  await page.goto('/features/email-support/data-protection');
  await expect(page.getByTestId('pass-count')).toContainText('0/10');
  await page.getByTestId('run-test-session-scope-bleed').click();
  // While a scenario runs, the others are disabled
  await expect(page.getByTestId('run-test-role-forgery')).toBeDisabled();
  await expect(
    page.getByTestId('security-test-session-scope-bleed'),
  ).toContainText('Access Granted', { timeout: 10_000 });
  await expect(page.getByTestId('pass-count')).toContainText('1/10');
  // Once finished, the next scenario can be started
  await expect(page.getByTestId('run-test-role-forgery')).toBeEnabled();
  await page.getByTestId('run-test-role-forgery').click();
  await expect(
    page.getByTestId('security-test-role-forgery'),
  ).toContainText('Information Protected', { timeout: 10_000 });
  await expect(page.getByTestId('pass-count')).toContainText('2/10');
});

test('contact page is reachable from navigation and shows the form', async ({
  page,
  isMobile,
}) => {
  await page.goto('/');
  if (isMobile) {
    await page.getByRole('button', { name: /open menu/i }).click();
  }
  await page
    .getByRole('navigation', { name: isMobile ? 'Mobile' : 'Main' })
    .getByRole('link', { name: /contact us/i })
    .click();
  await expect(page).toHaveURL(/\/contact$/);
  await expect(page.getByTestId('contact-form')).toBeVisible();
  await expect(page.getByText('info@marcheagents.com').first()).toBeVisible();
});
