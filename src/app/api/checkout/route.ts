import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { isPaymentsEnabled } from '@/utils/featureFlags';
import { verifyTurnstileToken } from '@/app/actions/verifyTurnstile';
import { saveOrderRecord } from '@/utils/licenseStore';

const TIER_PRICES: Record<'premium' | 'premium+', number> = {
  premium: 25000,
  'premium+': 50000,
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'INVALID_JSON', message: 'Invalid JSON request body' }, { status: 400 });
  }

  const tier = body.tier;
  if (tier !== 'premium' && tier !== 'premium+') {
    return NextResponse.json({ error: 'INVALID_TIER', message: 'Tier must be "premium" or "premium+"' }, { status: 400 });
  }

  const email = typeof body.email === 'string' ? body.email.trim() : '';
  if (!email || !EMAIL_REGEX.test(email)) {
    return NextResponse.json({ error: 'INVALID_EMAIL', message: 'Valid email is required' }, { status: 400 });
  }

  const ownerUsernameHash = typeof body.ownerUsernameHash === 'string' ? body.ownerUsernameHash.trim() : '';
  const turnstileToken = typeof body.turnstileToken === 'string' ? body.turnstileToken.trim() : '';

  const amountIdr = TIER_PRICES[tier];
  const dateTag = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const orderId = `ORD-${dateTag}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

  // Graceful fallback to simulation/sandbox mode when commercial payments are disabled or keys unset
  const serverKey = process.env.MIDTRANS_SERVER_KEY;
  if (!isPaymentsEnabled() || !serverKey) {
    await saveOrderRecord({
      orderId,
      tier,
      amountIdr,
      ownerUsernameHash,
      email,
      paymentStatus: 'PENDING',
      createdAt: Date.now(),
    });

    return NextResponse.json(
      {
        orderId,
        amountIdr,
        qrisUrl: `https://followins.my.id/sandbox-qris/${orderId}`,
        expiresAt,
        mode: 'simulation',
      },
      { status: 201 }
    );
  }

  // Live mode: enforce Turnstile anti-bot check
  if (!turnstileToken) {
    return NextResponse.json({ error: 'TURNSTILE_FAILED', message: 'Turnstile token is required' }, { status: 403 });
  }
  const tsRes = await verifyTurnstileToken(turnstileToken);
  if (!tsRes.success) {
    return NextResponse.json({ error: 'TURNSTILE_FAILED', message: 'Turnstile verification failed' }, { status: 403 });
  }

  try {
    const isProd = process.env.MIDTRANS_IS_PRODUCTION === 'true';
    const baseUrl = isProd ? 'https://api.midtrans.com' : 'https://api.sandbox.midtrans.com';
    const authHeader = `Basic ${Buffer.from(`${serverKey}:`).toString('base64')}`;

    const gatewayRes = await fetch(`${baseUrl}/v2/charge`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: authHeader,
      },
      body: JSON.stringify({
        payment_type: 'qris',
        transaction_details: {
          order_id: orderId,
          gross_amount: amountIdr,
        },
        customer_details: {
          email,
        },
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!gatewayRes.ok) {
      return NextResponse.json(
        { error: 'GATEWAY_UNAVAILABLE', message: 'Payment gateway rejected charge request' },
        { status: 502 }
      );
    }

    const gatewayJson = (await gatewayRes.json()) as {
      actions?: Array<{ name?: string; url?: string }>;
    };
    const qrisUrl =
      gatewayJson.actions?.find((a) => a.name === 'generate-qr-code')?.url ||
      `https://followins.my.id/qris/${orderId}`;

    await saveOrderRecord({
      orderId,
      tier,
      amountIdr,
      ownerUsernameHash,
      email,
      paymentStatus: 'PENDING',
      createdAt: Date.now(),
    });

    return NextResponse.json(
      {
        orderId,
        amountIdr,
        qrisUrl,
        expiresAt,
        mode: 'live',
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('Checkout gateway error:', err);
    return NextResponse.json(
      { error: 'GATEWAY_UNAVAILABLE', message: 'Unable to reach payment gateway' },
      { status: 502 }
    );
  }
}
