import { NextRequest, NextResponse } from 'next/server';
import { isPaymentsEnabled } from '@/utils/featureFlags';
import { getLicenseRecord, saveLicenseRecord } from '@/utils/licenseStore';

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'INVALID_JSON' }, { status: 400 });
  }

  const licenseCode = typeof body.licenseCode === 'string' ? body.licenseCode.trim().toUpperCase() : '';
  const visitorId = typeof body.visitorId === 'string' ? body.visitorId.trim() : '';

  if (!licenseCode || !visitorId) {
    return NextResponse.json(
      { error: 'INVALID_REQUEST', message: 'licenseCode and visitorId are required' },
      { status: 400 }
    );
  }

  // Safe simulation fallback when commercial payments are disabled
  if (!isPaymentsEnabled() && licenseCode === 'FLW-DEMO-0000-0000') {
    return NextResponse.json({
      valid: true,
      tier: 'premium+',
      expiresAt: Date.now() + 365 * 24 * 60 * 60 * 1000,
      decryptionSalt: '0'.repeat(64),
      devicesUsed: 1,
      maxDevices: 3,
      mode: 'simulation',
    });
  }

  const record = await getLicenseRecord(licenseCode);
  if (!record || !record.active) {
    return NextResponse.json({ error: 'LICENSE_NOT_FOUND' }, { status: 404 });
  }

  if (Date.now() > record.expiresAt) {
    return NextResponse.json({ error: 'LICENSE_EXPIRED' }, { status: 410 });
  }

  const alreadyRegistered = record.devices.includes(visitorId);
  if (!alreadyRegistered) {
    if (record.devices.length >= record.maxDevices) {
      return NextResponse.json({ error: 'DEVICE_LIMIT_REACHED' }, { status: 403 });
    }
    record.devices.push(visitorId);
    await saveLicenseRecord(record);
  }

  return NextResponse.json({
    valid: true,
    tier: record.tier,
    expiresAt: record.expiresAt,
    decryptionSalt: record.decryptionSalt,
    devicesUsed: record.devices.length,
    maxDevices: record.maxDevices,
  });
}
