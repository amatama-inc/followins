import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import {
  verifyPaymentWebhookSignature,
  getOrderRecord,
  saveOrderRecord,
  saveLicenseRecord,
  generateLicenseCode,
  generateDecryptionSalt,
} from '@/utils/licenseStore';

export async function POST(request: NextRequest) {
  let payload: Record<string, unknown>;
  try {
    payload = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'INVALID_JSON' }, { status: 400 });
  }

  const orderId = String(payload.order_id ?? '');
  const statusCode = String(payload.status_code ?? '');
  const grossAmount = String(payload.gross_amount ?? '');
  const signatureKey = String(payload.signature_key ?? '');
  const transactionStatus = String(payload.transaction_status ?? '');

  const serverKey = process.env.PAYMENT_WEBHOOK_SECRET || process.env.MIDTRANS_SERVER_KEY || '';
  if (!serverKey) {
    return NextResponse.json(
      { error: 'WEBHOOK_NOT_CONFIGURED', message: 'Payment webhook secret is not configured' },
      { status: 503 }
    );
  }

  const isValid = verifyPaymentWebhookSignature(
    orderId,
    statusCode,
    grossAmount,
    signatureKey,
    serverKey
  );

  if (!isValid) {
    return NextResponse.json({ error: 'INVALID_SIGNATURE' }, { status: 401 });
  }

  // Idempotency check
  const existingOrder = await getOrderRecord(orderId);
  if (existingOrder?.paymentStatus === 'PAID' && existingOrder.licenseCode) {
    return NextResponse.json({ received: true, idempotent: true, licenseCode: existingOrder.licenseCode });
  }

  if (transactionStatus === 'settlement' || transactionStatus === 'capture') {
    const tier = existingOrder?.tier || (Number(grossAmount) >= 50000 ? 'premium+' : 'premium');
    const licenseCode = generateLicenseCode(tier);
    const now = Date.now();
    const oneYearMs = 365 * 24 * 60 * 60 * 1000;

    await saveLicenseRecord({
      licenseCode,
      tier,
      orderId,
      active: true,
      createdAt: now,
      expiresAt: now + oneYearMs,
      devices: [],
      maxDevices: tier === 'premium+' ? 3 : 1,
      decryptionSalt: generateDecryptionSalt(),
    });

    if (existingOrder) {
      await saveOrderRecord({
        ...existingOrder,
        paymentStatus: 'PAID',
        licenseCode,
        paidAt: now,
      });

      // Deliver license copy via Resend when configured
      if (process.env.RESEND_API_KEY && existingOrder.email) {
        try {
          const resend = new Resend(process.env.RESEND_API_KEY);
          await resend.emails.send({
            from: 'Followins License <support@followins.app>',
            to: existingOrder.email,
            subject: `Kode Lisensi Followins ${tier.toUpperCase()} (${orderId})`,
            text: `Terima kasih telah mendukung Followins!\n\nOrder ID: ${orderId}\nPaket: ${tier}\nKode Lisensi Anda: ${licenseCode}\n\nMasukkan kode lisensi ini di aplikasi Followins untuk membuka akses penuh.`,
          });
        } catch (mailErr) {
          console.error('Failed to send license email:', mailErr);
        }
      }
    }
  } else if (transactionStatus === 'expire' || transactionStatus === 'cancel') {
    if (existingOrder) {
      await saveOrderRecord({ ...existingOrder, paymentStatus: 'EXPIRED' });
    }
  }

  return NextResponse.json({ received: true });
}
