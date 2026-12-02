import { expect, test } from '@playwright/test';

const route = '/app/healthcare-rostering';

test('opens from the catalog and confirms coverage only after coordinator approval', async ({ page }, testInfo) => {
  const outboundRequests: string[] = [];
  page.on('request', (request) => {
    if (['fetch', 'xhr', 'websocket'].includes(request.resourceType()) || !request.url().startsWith('http://localhost:4173/')) {
      outboundRequests.push(request.url());
    }
  });
  await page.goto('/features');
  const card = page.getByTestId('feature-card-healthcare-rostering');
  await expect(card).toContainText('Healthcare / Workforce Coordination');
  await card.getByRole('link', { name: 'Explore Agent' }).click();
  await expect(page).toHaveURL(route);
  await expect(page.getByRole('heading', { name: 'Healthcare Rostering Agent', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Explore workflow' }).press('Enter');
  const review = page.getByRole('region', { name: 'Coordinator review' });
  const approve = review.getByRole('button', { name: 'Approve replacement' });
  await expect(approve).toBeVisible({ timeout: 12_000 });
  await expect(page.getByText('2 eligible / 3 excluded')).toBeVisible();
  await expect(page.getByText('Replacement confirmed', { exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Review recommendation' }).press('Enter');
  await expect(review.getByRole('heading', { name: 'Coordinator review' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(approve).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toHaveText('Shift covered; case closed');
  await expect(page.getByText('Emily W. · Assigned replacement', { exact: true })).toHaveCount(1);
  await expect(review.getByText('Generated notifications')).toBeVisible();
  expect(await page.locator('html').evaluate((element) => element.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
  const screenshot = testInfo.outputPath('healthcare-rostering-confirmed.png');
  await page.screenshot({ path: screenshot, fullPage: true });
  await testInfo.attach('Confirmed workflow', { path: screenshot, contentType: 'image/png' });
  expect(outboundRequests).toEqual([]);
  await page.getByRole('button', { name: 'Restart workflow' }).click();
  await expect(page.getByRole('status')).toHaveText('Ready to explore');
  await expect(page.getByText('Generated notifications')).toHaveCount(0);
  await page.getByRole('link', { name: 'Back to Agent Catalog' }).click();
  await expect(page).toHaveURL('/features');
});

test('supports direct access, escalation without a replacement and a clean refresh', async ({ page }) => {
  await page.goto(route);
  await page.getByRole('combobox', { name: 'Scenario', exact: true }).selectOption('no-eligible');
  await page.getByRole('button', { name: 'Explore workflow' }).click();
  await expect(page.getByRole('status')).toHaveText('Escalated; replacement still needed', { timeout: 12_000 });
  await expect(page.getByRole('region', { name: 'Coordinator review' })).toContainText('No eligible staff are available.');
  await expect(page.getByRole('button', { name: 'Approve replacement' })).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'Roster coverage' })).toContainText('Replacement required');
  await page.reload();
  await expect(page.getByRole('status')).toHaveText('Ready to explore');
  await expect(page.getByRole('combobox', { name: 'Scenario', exact: true })).toHaveValue('standard');
});

test('adapts the workspace columns to tablet and phone widths', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Explicit viewport sizes are covered in the desktop project.');
  await page.setViewportSize({ width: 820, height: 900 });
  await page.goto('/features/healthcare-rostering');
  await expect(page).toHaveURL(route);
  const request = page.getByRole('region', { name: 'Incoming request' });
  const workflow = page.getByRole('region', { name: 'Coordination workflow' });
  const roster = page.getByRole('region', { name: 'Roster coverage' });
  await expect(request).toBeVisible();
  const tabletRequest = (await request.boundingBox())!;
  const tabletWorkflow = (await workflow.boundingBox())!;
  const tabletRoster = (await roster.boundingBox())!;
  expect(tabletWorkflow.y).toBe(tabletRequest.y);
  expect(tabletWorkflow.x).toBeGreaterThan(tabletRequest.x);
  expect(tabletRoster.y).toBeGreaterThan(tabletWorkflow.y);
  await page.setViewportSize({ width: 320, height: 720 });
  expect((await workflow.boundingBox())!.y).toBeGreaterThan((await request.boundingBox())!.y);
  expect(await page.locator('html').evaluate((element) => element.scrollWidth)).toBeLessThanOrEqual(320);
});
