import { NextRequest, NextResponse } from 'next/server';
import {
  checkRateLimit,
  DIGITAL_PRODUCT_CATALOG,
  getClientIp,
  isSafeExternalHttpsUrl,
  normalizeIndianPhone,
  sanitizeText,
} from '@/lib/server/dsv2Backend';

export async function POST(req: NextRequest) {
  const clientIp = getClientIp(req);
  if (!checkRateLimit(`digital-order:${clientIp}`)) {
    return NextResponse.json(
      {
        ok: false,
        error: 'Too many order requests. Please wait a few minutes before trying again.',
      },
      { status: 429 },
    );
  }

  const rawBody = await req.json().catch(() => ({}));
  const body = (rawBody && typeof rawBody === 'object' ? rawBody : {}) as Record<string, unknown>;

  if (body.botcheck === true || body.botcheck === 'true') {
    return NextResponse.json({ ok: true });
  }

  const productSlug = sanitizeText(body.productSlug, 100);
  const product = DIGITAL_PRODUCT_CATALOG[productSlug];
  if (!product) {
    return NextResponse.json(
      { ok: false, error: 'Selected digital product could not be found.' },
      { status: 400 },
    );
  }

  const fullName = sanitizeText(body.fullName, 120);
  const email = sanitizeText(body.email, 160).toLowerCase();
  const normalizedPhone = normalizeIndianPhone(sanitizeText(body.phone, 24));

  if (fullName.length < 2) {
    return NextResponse.json({ ok: false, error: 'Please enter your full name.' }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return NextResponse.json(
      { ok: false, error: 'Please enter a valid email address for instant delivery.' },
      { status: 400 },
    );
  }
  if (normalizedPhone && !/^[6-9]\d{9}$/.test(normalizedPhone)) {
    return NextResponse.json(
      {
        ok: false,
        error: 'Please enter a valid 10-digit Indian mobile number, or leave it blank.',
      },
      { status: 400 },
    );
  }

  const orderId = `DSO-${Date.now().toString(36).toUpperCase().slice(-6)}`;
  const createdAt = new Date().toISOString();
  const orderPayload = {
    event: 'digital_order.created',
    orderId,
    createdAt,
    customer: {
      fullName,
      email,
      phone: normalizedPhone ? `+91 ${normalizedPhone}` : '',
    },
    product: {
      slug: product.slug,
      title: product.title,
      category: product.category,
      price: product.price,
      currency: product.currency,
      format: product.format,
    },
    source: 'divyashakti_website',
  };

  const n8nWebhookUrl = (process.env.N8N_DIGITAL_ORDER_WEBHOOK_URL || '').trim();
  const n8nSecret = (process.env.N8N_WEBHOOK_SECRET || '').trim();

  if (!n8nWebhookUrl) {
    return NextResponse.json({
      ok: true,
      mode: 'recorded_local',
      orderId,
      product,
      customerEmail: email,
      message:
        'Your order request has been recorded. Connect your n8n webhook URL in server environment settings to enable automated Shopify checkout and instant PDF delivery.',
    });
  }

  if (!isSafeExternalHttpsUrl(n8nWebhookUrl)) {
    console.error('[DivyaShakti Digital Order]: Rejected unsafe N8N_DIGITAL_ORDER_WEBHOOK_URL.');
    return NextResponse.json(
      {
        ok: false,
        error: 'Order automation endpoint is misconfigured. Please contact support.',
      },
      { status: 500 },
    );
  }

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
      body: JSON.stringify(orderPayload),
      signal: AbortSignal.timeout(10000),
    });

    if (!webhookRes.ok) {
      return NextResponse.json(
        {
          ok: false,
          error: 'Could not initiate your order right now. Please try again in a moment.',
        },
        { status: 502 },
      );
    }

    const data = (await webhookRes.json().catch(() => null)) as {
      checkoutUrl?: unknown;
      downloadUrl?: unknown;
      message?: unknown;
    } | null;

    const checkoutUrl =
      typeof data?.checkoutUrl === 'string' && isSafeExternalHttpsUrl(data.checkoutUrl.trim())
        ? data.checkoutUrl.trim()
        : undefined;
    const downloadUrl =
      typeof data?.downloadUrl === 'string' && isSafeExternalHttpsUrl(data.downloadUrl.trim())
        ? data.downloadUrl.trim()
        : undefined;

    return NextResponse.json({
      ok: true,
      mode: 'delivered',
      orderId,
      product,
      customerEmail: email,
      checkoutUrl,
      downloadUrl,
      message:
        typeof data?.message === 'string' && data.message.trim()
          ? sanitizeText(data.message, 300)
          : checkoutUrl
            ? 'Redirecting you to secure checkout for instant PDF delivery.'
            : 'Your order has been sent for instant processing. Please check your email shortly.',
    });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: 'Network issue while processing your order. Please try again or contact us on WhatsApp.',
      },
      { status: 502 },
    );
  }
}
