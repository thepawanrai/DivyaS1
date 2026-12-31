import { NextResponse } from 'next/server';
import { isSafeExternalHttpsUrl } from '@/lib/server/dsv2Backend';

export async function GET() {
  const razorpayKeyId = (process.env.RAZORPAY_KEY_ID || '').trim();
  const razorpayKeySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
  const n8nConfigured = isSafeExternalHttpsUrl(
    (process.env.N8N_DIGITAL_ORDER_WEBHOOK_URL || '').trim(),
  );

  return NextResponse.json({
    ok: true,
    razorpayConfigured: Boolean(razorpayKeyId && razorpayKeySecret),
    n8nConfigured,
  });
}
