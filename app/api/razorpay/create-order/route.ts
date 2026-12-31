import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import {
  checkRateLimit,
  getClientIp,
  PENDING_ORDER_TTL_MS,
  pendingRazorpayOrders,
  pruneExpiredPendingOrders,
  resolveValidatedCartItems,
  validateCheckoutCustomer,
} from '@/lib/server/dsv2Backend';

export async function POST(req: NextRequest) {
  const clientIp = getClientIp(req);
  if (!checkRateLimit(`rzp-create:${clientIp}`)) {
    return NextResponse.json(
      {
        ok: false,
        error: 'Too many checkout requests. Please wait a few minutes before trying again.',
      },
      { status: 429 },
    );
  }

  const rawBody = await req.json().catch(() => ({}));
  const body = (rawBody && typeof rawBody === 'object' ? rawBody : {}) as Record<string, unknown>;

  if (body.botcheck === true || body.botcheck === 'true') {
    return NextResponse.json({ ok: true });
  }

  const items = resolveValidatedCartItems(body.items);
  if (!items) {
    return NextResponse.json(
      { ok: false, error: 'Your cart has invalid or empty items.' },
      { status: 400 },
    );
  }

  const customerCheck = validateCheckoutCustomer(body);
  if (!customerCheck.ok) {
    return NextResponse.json({ ok: false, error: customerCheck.error }, { status: 400 });
  }

  const totalInr = items.reduce((sum, line) => sum + line.lineTotal, 0);
  const amountPaise = Math.round(totalInr * 100);
  const orderId = `DSO-${Date.now().toString(36).toUpperCase().slice(-6)}-${crypto
    .randomBytes(2)
    .toString('hex')
    .toUpperCase()}`;
  const createdAt = new Date().toISOString();

  const razorpayKeyId = (process.env.RAZORPAY_KEY_ID || '').trim();
  const razorpayKeySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();

  if (!razorpayKeyId || !razorpayKeySecret) {
    return NextResponse.json({
      ok: true,
      mode: 'setup_needed',
      orderId,
      amountPaise,
      totalInr,
      currency: 'INR',
      items,
      customer: customerCheck.customer,
      message:
        'Razorpay credentials are not configured on the server yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Secrets to activate live Razorpay Checkout, and N8N_DIGITAL_ORDER_WEBHOOK_URL for automated PDF delivery.',
    });
  }

  try {
    const authHeader = Buffer.from(`${razorpayKeyId}:${razorpayKeySecret}`).toString('base64');
    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authHeader}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: 'INR',
        receipt: orderId.slice(0, 40),
        notes: {
          orderId,
          customerEmail: customerCheck.customer.email,
          itemSlugs: items
            .map((i) => `${i.slug}x${i.quantity}`)
            .join(',')
            .slice(0, 250),
        },
      }),
      signal: AbortSignal.timeout(10000),
    });

    const rzpData = (await rzpRes.json().catch(() => null)) as {
      id?: unknown;
      amount?: unknown;
      currency?: unknown;
      error?: { description?: unknown };
    } | null;

    if (!rzpRes.ok || typeof rzpData?.id !== 'string') {
      console.error('[DivyaShakti Razorpay]: Order creation failed with status', rzpRes.status);
      return NextResponse.json(
        {
          ok: false,
          error: 'Could not initialize Razorpay checkout right now. Please try again in a moment.',
        },
        { status: 502 },
      );
    }

    pruneExpiredPendingOrders();
    pendingRazorpayOrders.set(rzpData.id, {
      orderId,
      razorpayOrderId: rzpData.id,
      createdAt,
      expiresAt: Date.now() + PENDING_ORDER_TTL_MS,
      amountPaise,
      totalInr,
      currency: 'INR',
      items,
      customer: customerCheck.customer,
    });

    return NextResponse.json({
      ok: true,
      mode: 'razorpay',
      keyId: razorpayKeyId,
      razorpayOrderId: rzpData.id,
      orderId,
      amountPaise,
      totalInr,
      currency: 'INR',
      items,
      customer: customerCheck.customer,
    });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: 'Network issue while connecting to Razorpay. Please try again shortly.',
      },
      { status: 502 },
    );
  }
}
