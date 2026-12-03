import { test, expect } from '@playwright/test';

test.describe('Security & Commercial API Checks', () => {
  test('should have hardened HTTP security headers and hide X-Powered-By', async ({ request }) => {
    const response = await request.get('/');
    expect(response.ok()).toBeTruthy();

    const headers = response.headers();
    expect(headers['x-powered-by']).toBeUndefined();
    expect(headers['strict-transport-security']).toContain('max-age=63072000');
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['x-frame-options']).toBe('DENY');
    expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(headers['permissions-policy']).toContain('camera=()');
  });

  test('should not expose sensitive files globally', async ({ page }) => {
    const response = await page.request.get('/.env');
    expect(response.status()).toBe(404);
  });

  test('should safely handle invalid routes', async ({ page }) => {
    const response = await page.request.get('/api/does-not-exist');
    expect(response.status()).toBe(404);
  });

  test('commercial API endpoints enforce validation and safe simulation fallback', async ({ request }) => {
    // 1. Invalid tier rejected
    const badCheckout = await request.post('/api/checkout', {
      data: { tier: 'invalid', email: 'test@example.com' },
    });
    expect(badCheckout.status()).toBe(400);

    // 2. Valid checkout returns 201 in simulation mode when payments flag is false
    const okCheckout = await request.post('/api/checkout', {
      data: {
        tier: 'premium+',
        email: 'user@example.com',
        ownerUsernameHash: 'abc123',
        visitorId: 'fp_test',
      },
    });
    expect(okCheckout.status()).toBe(201);
    const checkoutJson = await okCheckout.json();
    expect(checkoutJson.orderId).toMatch(/^ORD-/);
    expect(checkoutJson.amountIdr).toBe(50000);

    // 3. Unknown license returns 404
    const badLicense = await request.post('/api/license/verify', {
      data: { licenseCode: 'FLW-PRO-0000-NONE', visitorId: 'fp_test' },
    });
    expect(badLicense.status()).toBe(404);

    // 4. Simulation demo license returns 200 when payments flag is false
    const demoLicense = await request.post('/api/license/verify', {
      data: { licenseCode: 'FLW-DEMO-0000-0000', visitorId: 'fp_test' },
    });
    expect(demoLicense.status()).toBe(200);
    const demoJson = await demoLicense.json();
    expect(demoJson.valid).toBe(true);
  });
});
