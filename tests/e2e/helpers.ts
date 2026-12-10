import type { Page } from '@playwright/test';

export async function allowLocalHttpWebkit(page: Page, browserName: string, baseURL?: string): Promise<void> {
  if (browserName !== 'webkit' || !baseURL?.startsWith('http://')) {
    return;
  }
  await page.route('**/*', async (route) => {
    const req = route.request();
    if (req.resourceType() === 'document') {
      const res = await route.fetch();
      const body = (await res.text()).replace(/;\s*upgrade-insecure-requests/gi, '');
      await route.fulfill({ response: res, body });
      return;
    }
    await route.continue();
  });
}
