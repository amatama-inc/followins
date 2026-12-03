import { describe, it, expect } from 'vitest';
import crypto from 'crypto';
import {
  verifyPaymentWebhookSignature,
  generateLicenseCode,
  saveLicenseRecord,
  getLicenseRecord,
  generateDecryptionSalt,
} from '@/utils/licenseStore';
import {
  getLastScanData,
  getUserLabels,
  getUnlockedAccounts,
  hasPremiumPlusLicense,
} from '@/utils/storage';

describe('UT-05: storage.ts & licenseStore.ts', () => {
  it('safely returns defaults in SSR/Node environments without throwing', () => {
    expect(getLastScanData('demo_user')).toBeNull();
    expect(getUserLabels('demo_user')).toEqual({});
    expect(getUnlockedAccounts()).toEqual([]);
    expect(hasPremiumPlusLicense()).toBe(false);
  });

  it('verifies SHA-512 payment webhook signatures accurately', () => {
    const orderId = 'ORD-20261203-ABC123';
    const statusCode = '200';
    const grossAmount = '50000.00';
    const serverKey = 'SB-Mid-server-TEST-KEY';

    const validSig = crypto
      .createHash('sha512')
      .update(`${orderId}${statusCode}${grossAmount}${serverKey}`)
      .digest('hex');

    expect(
      verifyPaymentWebhookSignature(orderId, statusCode, grossAmount, validSig, serverKey)
    ).toBe(true);

    expect(
      verifyPaymentWebhookSignature(orderId, statusCode, grossAmount, 'tampered_signature', serverKey)
    ).toBe(false);
  });

  it('generates valid license codes and persists/reads records from fallback KV', async () => {
    const code = generateLicenseCode('premium+');
    expect(code).toMatch(/^FLW-PRO-[A-F0-9]{4}-[A-F0-9]{4}$/);

    const now = Date.now();
    await saveLicenseRecord({
      licenseCode: code,
      tier: 'premium+',
      orderId: 'ORD-TEST-001',
      active: true,
      createdAt: now,
      expiresAt: now + 86400000,
      devices: ['fp_1'],
      maxDevices: 3,
      decryptionSalt: generateDecryptionSalt(),
    });

    const loaded = await getLicenseRecord(code);
    expect(loaded).not.toBeNull();
    expect(loaded?.tier).toBe('premium+');
    expect(loaded?.devices).toEqual(['fp_1']);
  });
});
