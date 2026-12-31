import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import {
  checkRateLimit,
  getClientIp,
  isSafeExternalHttpsUrl,
  pendingRazorpayOrders,
  pruneExpiredPendingOrders,
  sanitizeText,
} from '@/lib/server/dsv2Backend';

export async function POST(req: NextRequest) {
  const clientIp = getClientIp(req);
  if (!checkRateLimit(`rzp-verify:${clientIp}`)) {
    return NextResponse.json(
      { ok: false, error: 'Too many verification attempts. Please wait a moment.' },
      { status: 429 },
    );
  }

  const razorpayKeySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
  if (!razorpayKeySecret) {
    return NextResponse.json(
      { ok: false, error: 'Razorpay payment verification is not configured.' },
      { status: 503 },
    );
  }

  const rawBody = await req.json().catch(() => ({}));
  const body = (rawBody && typeof rawBody === 'object' ? rawBody : {}) as Record<string, unknown>;
  const razorpayOrderId = sanitizeText(body.razorpay_order_id, 120);
  const razorpayPaymentId = sanitizeText(body.razorpay_payment_id, 120);
  const razorpaySignature = sanitizeText(body.razorpay_signature, 200);

  if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
    return NextResponse.json(
      { ok: false, error: 'Missing Razorpay payment confirmation details.' },
      { status: 400 },
    );
  }

  const expectedHex = crypto
    .createHmac('sha256', razorpayKeySecret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex');
  const expectedBuf = Buffer.from(expectedHex, 'utf8');
  const actualBuf = Buffer.from(razorpaySignature, 'utf8');
  const isSignatureValid =
    expectedBuf.length === actualBuf.length && crypto.timingSafeEqual(expectedBuf, actualBuf);

  if (!isSignatureValid) {
    return NextResponse.json(
      { ok: false, error: 'Payment signature verification failed.' },
      { status: 400 },
    );
  }

  pruneExpiredPendingOrders();
  const pendingOrder = pendingRazorpayOrders.get(razorpayOrderId);
  if (!pendingOrder) {
    return NextResponse.json(
      {
        ok: false,
        error:
          'Order session expired or already verified. Please contact support with your payment ID.',
      },
      { status: 404 },
    );
  }

  pendingRazorpayOrders.delete(razorpayOrderId);

  const n8nWebhookUrl = (process.env.N8N_DIGITAL_ORDER_WEBHOOK_URL || '').trim();
  const n8nSecret = (process.env.N8N_WEBHOOK_SECRET || '').trim();
  let downloadUrl: string | undefined;
  let fulfillmentStatus: 'sent_to_n8n' | 'pending_n8n_setup' | 'n8n_retry_needed' =
    'pending_n8n_setup';

  if (n8nWebhookUrl && isSafeExternalHttpsUrl(n8nWebhookUrl)) {
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      };
      if (n8nSecret) {
        headers['X-Webhook-Secret'] = n8nSecret;
      }

      const webhookRes = await fetch(n8nWebhookUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          event: 'digital_order.paid',
          orderId: pendingOrder.orderId,
          paidAt: new Date().toISOString(),
          payment: {
            gateway: 'razorpay',
            razorpayOrderId,
            razorpayPaymentId,
            amount: pendingOrder.totalInr,
            amountPaise: pendingOrder.amountPaise,
            currency: pendingOrder.currency,
          },
          customer: pendingOrder.customer,
          items: pendingOrder.items,
          source: 'divyashakti_website',
        }),
        signal: AbortSignal.timeout(10000),
      });

      if (webhookRes.ok) {
        fulfillmentStatus = 'sent_to_n8n';
        const data = (await webhookRes.json().catch(() => null)) as {
          downloadUrl?: unknown;
        } | null;
        if (typeof data?.downloadUrl === 'string' && isSafeExternalHttpsUrl(data.downloadUrl.trim())) {
          downloadUrl = data.downloadUrl.trim();
        }
      } else {
        fulfillmentStatus = 'n8n_retry_needed';
      }
    } catch {
      fulfillmentStatus = 'n8n_retry_needed';
    }
  }

  return NextResponse.json({
    ok: true,
    verified: true,
    orderId: pendingOrder.orderId,
    razorpayPaymentId,
    totalInr: pendingOrder.totalInr,
    items: pendingOrder.items,
    customerEmail: pendingOrder.customer.email,
    fulfillmentStatus,
    downloadUrl,
    message:
      fulfillmentStatus === 'sent_to_n8n'
        ? 'Payment verified! Your digital guide delivery has been triggered via automation. Please check your email.'
        : 'Payment verified! Please keep your payment ID handy - our team will deliver your PDF guide shortly.',
  });
}
