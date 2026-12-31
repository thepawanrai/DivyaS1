import { NextRequest, NextResponse } from 'next/server';
import {
  checkRateLimit,
  getClientIp,
  normalizeIndianPhone,
  sanitizeText,
} from '@/lib/server/dsv2Backend';

export async function POST(req: NextRequest) {
  const clientIp = getClientIp(req);
  if (!checkRateLimit(clientIp)) {
    return NextResponse.json(
      { ok: false, error: 'Too many requests. Please wait a few minutes before trying again.' },
      { status: 429 },
    );
  }

  const rawBody = await req.json().catch(() => ({}));
  const body = (rawBody && typeof rawBody === 'object' ? rawBody : {}) as Record<string, unknown>;

  if (body.botcheck === true || body.botcheck === 'true') {
    return NextResponse.json({ ok: true });
  }

  const submissionType =
    body.submissionType === 'callback'
      ? 'callback'
      : body.submissionType === 'enrollment'
        ? 'enrollment'
        : 'contact';
  const fullName = sanitizeText(body.fullName, 120);
  const email = sanitizeText(body.email, 160);
  const normalizedPhone = normalizeIndianPhone(sanitizeText(body.phone, 24));
  const city = sanitizeText(body.city, 100);
  const background = sanitizeText(body.background, 120);
  const program = sanitizeText(body.program, 160) || 'General Enquiry';
  const message = sanitizeText(body.message, 1500);
  const source = sanitizeText(body.source, 120) || 'website';

  if (fullName.length < 2) {
    return NextResponse.json({ ok: false, error: 'Please enter your full name.' }, { status: 400 });
  }
  if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
    return NextResponse.json(
      { ok: false, error: 'Please enter a valid 10-digit Indian mobile number.' },
      { status: 400 },
    );
  }

  const web3FormsKey = (process.env.WEB3FORMS_ACCESS_KEY || '').trim();
  const webhookUrl = (process.env.GOOGLE_SHEETS_WEBHOOK_URL || '').trim();

  let delivered = false;
  let deliveryError = '';

  const summaryLines = [
    `Type: ${submissionType}`,
    `Name: ${fullName}`,
    `Phone: +91 ${normalizedPhone}`,
    email ? `Email: ${email}` : '',
    `Program: ${program}`,
    city ? `City: ${city}` : '',
    background ? `Background: ${background}` : '',
    message ? `Message: ${message}` : '',
    `Source: ${source}`,
    `Submitted At: ${new Date().toISOString()}`,
  ].filter(Boolean);

  if (web3FormsKey) {
    try {
      const w3Res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: web3FormsKey,
          subject: `DivyaShakti ${submissionType === 'contact' ? 'Contact Enquiry' : submissionType === 'callback' ? 'Callback Request' : 'Program Enquiry'} - ${fullName}`,
          from_name: 'DivyaShakti Occult Sciences',
          name: fullName,
          phone: `+91 ${normalizedPhone}`,
          email: email || undefined,
          program,
          city: city || undefined,
          background: background || undefined,
          message: summaryLines.join('\n'),
          source,
        }),
      });
      const w3Data = (await w3Res.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;
      if (w3Res.ok && w3Data?.success) {
        delivered = true;
      } else {
        deliveryError = w3Data?.message || 'Unable to forward enquiry.';
      }
    } catch {
      deliveryError = 'Network error while forwarding enquiry.';
    }
  }

  if (webhookUrl && /^https:\/\/script\.google\.com\//i.test(webhookUrl)) {
    try {
      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          submittedAt: new Date().toISOString(),
          formType: submissionType,
          name: fullName,
          phone: `+91 ${normalizedPhone}`,
          email,
          city,
          background,
          program,
          message,
          source,
        }),
      });
      delivered = true;
    } catch {
      // Non-blocking secondary delivery
    }
  }

  if (!web3FormsKey && !webhookUrl) {
    return NextResponse.json({
      ok: true,
      mode: 'recorded_local',
      message: 'Thank you. Your enquiry has been recorded locally for this preview.',
    });
  }

  if (!delivered) {
    return NextResponse.json(
      {
        ok: false,
        error: deliveryError || 'Unable to deliver your enquiry right now. Please try again later.',
      },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true, mode: 'delivered' });
}
