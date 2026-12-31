import type { NextRequest } from 'next/server';

interface RateEntry {
  count: number;
  resetAt: number;
}

const rateBuckets = new Map<string, RateEntry>();
const chatRateBuckets = new Map<string, RateEntry>();

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 15;

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  return req.headers.get('x-real-ip')?.trim() || 'unknown';
}

export function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const entry = rateBuckets.get(key);
  if (!entry || entry.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_MAX_REQUESTS) {
    return false;
  }
  entry.count += 1;
  return true;
}

export function checkChatRateLimit(key: string): boolean {
  const now = Date.now();
  const entry = chatRateBuckets.get(key);
  if (!entry || entry.resetAt <= now) {
    chatRateBuckets.set(key, { count: 1, resetAt: now + 60 * 1000 });
    return true;
  }
  if (entry.count >= 20) return false;
  entry.count += 1;
  return true;
}

export function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, maxLen);
}

export function isSafeExternalHttpsUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (!host) return false;
    if (
      host === 'localhost' ||
      host === '0.0.0.0' ||
      host === '::1' ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      /^127\./.test(host) ||
      /^10\./.test(host) ||
      /^169\.254\./.test(host) ||
      /^192\.168\./.test(host) ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/\D+/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
}

export interface CatalogProduct {
  slug: string;
  title: string;
  category: string;
  price: number;
  currency: 'INR';
  format: string;
}

export const DIGITAL_PRODUCT_CATALOG: Record<string, CatalogProduct> = {
  'cumin-seeds-remedies': {
    slug: 'cumin-seeds-remedies',
    title: 'Cumin Seeds Remedies',
    category: 'Kitchen & Spice Remedies',
    price: 99,
    currency: 'INR',
    format: 'Digital PDF Remedy Guide',
  },
  'new-year-remedies': {
    slug: 'new-year-remedies',
    title: 'New Year Remedies',
    category: 'Energy & Ritual Remedies',
    price: 99,
    currency: 'INR',
    format: 'Digital PDF Remedy Guide',
  },
  'magical-switch-words-codes-for-success': {
    slug: 'magical-switch-words-codes-for-success',
    title: 'Magical Switch Words & Codes for Success',
    category: 'Switch Words & Codes',
    price: 99,
    currency: 'INR',
    format: 'Digital PDF Guide',
  },
  'camphor-remedies': {
    slug: 'camphor-remedies',
    title: 'Camphor Remedies',
    category: 'Energy & Ritual Remedies',
    price: 99,
    currency: 'INR',
    format: 'Digital PDF Remedy Guide',
  },
  'coriander-remedies': {
    slug: 'coriander-remedies',
    title: 'Coriander Remedies',
    category: 'Kitchen & Spice Remedies',
    price: 99,
    currency: 'INR',
    format: 'Digital PDF Remedy Guide',
  },
  'cinnamon-wonders-remedies': {
    slug: 'cinnamon-wonders-remedies',
    title: 'Cinnamon Wonders Remedies',
    category: 'Kitchen & Spice Remedies',
    price: 99,
    currency: 'INR',
    format: 'Digital PDF Remedy Guide',
  },
};

export interface ResolvedCartLine {
  slug: string;
  title: string;
  category: string;
  format: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface PendingRazorpayOrder {
  orderId: string;
  razorpayOrderId: string;
  createdAt: string;
  expiresAt: number;
  amountPaise: number;
  totalInr: number;
  currency: 'INR';
  items: ResolvedCartLine[];
  customer: {
    fullName: string;
    email: string;
    phone: string;
  };
}

export const PENDING_ORDER_TTL_MS = 30 * 60 * 1000;

const globalForOrders = globalThis as unknown as {
  __dsv2PendingRazorpayOrders?: Map<string, PendingRazorpayOrder>;
};

export const pendingRazorpayOrders =
  globalForOrders.__dsv2PendingRazorpayOrders ?? new Map<string, PendingRazorpayOrder>();
globalForOrders.__dsv2PendingRazorpayOrders = pendingRazorpayOrders;

export function pruneExpiredPendingOrders(): void {
  const now = Date.now();
  for (const [key, entry] of pendingRazorpayOrders.entries()) {
    if (entry.expiresAt <= now) {
      pendingRazorpayOrders.delete(key);
    }
  }
}

export function resolveValidatedCartItems(rawItems: unknown): ResolvedCartLine[] | null {
  if (!Array.isArray(rawItems) || rawItems.length === 0 || rawItems.length > 20) {
    return null;
  }
  const merged = new Map<string, number>();
  for (const entry of rawItems) {
    if (!entry || typeof entry !== 'object') return null;
    const item = entry as Record<string, unknown>;
    const slug = sanitizeText(item.slug, 100);
    const product = DIGITAL_PRODUCT_CATALOG[slug];
    if (!product) return null;
    const qty = Number(item.quantity);
    if (!Number.isInteger(qty) || qty < 1 || qty > 10) return null;
    const nextQty = (merged.get(slug) ?? 0) + qty;
    if (nextQty > 10) return null;
    merged.set(slug, nextQty);
  }
  const resolved: ResolvedCartLine[] = [];
  for (const [slug, quantity] of merged.entries()) {
    const product = DIGITAL_PRODUCT_CATALOG[slug];
    resolved.push({
      slug: product.slug,
      title: product.title,
      category: product.category,
      format: product.format,
      unitPrice: product.price,
      quantity,
      lineTotal: product.price * quantity,
    });
  }
  return resolved.length > 0 ? resolved : null;
}

export function validateCheckoutCustomer(
  body: Record<string, unknown>,
):
  | { ok: true; customer: { fullName: string; email: string; phone: string } }
  | { ok: false; error: string } {
  const fullName = sanitizeText(body.fullName, 120);
  const email = sanitizeText(body.email, 160).toLowerCase();
  const normalizedPhone = normalizeIndianPhone(sanitizeText(body.phone, 24));
  if (fullName.length < 2) {
    return { ok: false, error: 'Please enter your full name.' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return { ok: false, error: 'Please enter a valid email address for instant delivery.' };
  }
  if (normalizedPhone && !/^[6-9]\d{9}$/.test(normalizedPhone)) {
    return {
      ok: false,
      error: 'Please enter a valid 10-digit Indian mobile number, or leave it blank.',
    };
  }
  return {
    ok: true,
    customer: {
      fullName,
      email,
      phone: normalizedPhone ? `+91 ${normalizedPhone}` : '',
    },
  };
}

export const SITEMAP_PATHS = [
  '/',
  '/about',
  '/offerings',
  '/programs',
  '/programs/angel-nitika-activation',
  '/programs/angel-reiki-healing',
  '/programs/money-reiki',
  '/programs/swar-vigyan',
  '/programs/pendulum-dowsing',
  '/courses',
  '/digital-products',
  '/digital-products/cumin-seeds-remedies',
  '/digital-products/new-year-remedies',
  '/digital-products/magical-switch-words-codes-for-success',
  '/digital-products/camphor-remedies',
  '/digital-products/coriander-remedies',
  '/digital-products/cinnamon-wonders-remedies',
  '/modalities',
  '/live-workshops',
  '/resources',
  '/blog',
  '/blog/understanding-angel-reiki-foundations',
  '/blog/angel-nitika-tradition-and-intention',
  '/blog/choosing-the-right-occult-learning-tier',
  '/blog/traditional-kitchen-remedies-everyday-mindfulness',
  '/blog/switch-words-and-intentional-language',
  '/blog/preparing-for-a-live-online-workshop',
  '/testimonials',
  '/affiliate-program',
  '/become-instructor',
  '/refer-a-friend',
  '/community-rules',
  '/help-center',
  '/grievances',
  '/contact',
  '/privacy-policy',
  '/terms-and-conditions',
  '/refund-policy',
  '/disclaimer',
];

export const DIVYASHAKTI_CHAT_SYSTEM_INSTRUCTION = [
  'You are the concise, welcoming quick-help assistant on the official website of DivyaShakti Occult Sciences (Delhi, India).',
  'Tagline: "Discover the Divine Power." Philosophy: "Ancient Wisdom. Rare Modalities. Modern Learning."',
  'Institutional credentials: MSME Registered, ISO 9001:2015 Certified, based in Delhi, India. Do not invent registration numbers.',
  'Programs you may discuss accurately:',
  '1. Angel Nitika Activation Masterclass: One-day live online masterclass exploring Angel Nitika and traditional spiritual practices associated with angelic abundance, intention-setting and activation. Current listed program price: ₹888. Batch dates vary and are shared upon enquiry.',
  '2. Angel Reiki Healing Program: Three-day live online group learning program covering 8 modules (Introduction to Angel Reiki, Angel Prayers & Invocations, Sacred Angel Reiki Symbols, Complete Angel Reiki Healing Process covering self, distance and in-person fundamentals, Angel Reiki Attunement, 15 Archangels, Guardian Angels, and Angel Numbers 111-555/Switchwords/Mantras) plus Archangel Michael Cord-Cutting Meditation bonus. Fee and upcoming dates are shared upon enquiry.',
  '3. Money Reiki: A specialised spiritual learning modality within DivyaShakti. Curriculum, duration, benefits and pricing are pending official confirmation - advise visitors to register interest via the Money Reiki page or Contact page.',
  'Learning tiers: Short-Term (1-Day Masterclasses), Mid-Term (3–7 Day Specialised Workshops), Long-Term (14+ Day Advanced Learning Programs).',
  'Digital Products & Remedy Guides (₹99 each): Cumin Seeds Remedies, New Year Remedies, Magical Switch Words & Codes for Success, Camphor Remedies, Coriander Remedies, and Cinnamon Wonders Remedies - practical digital PDF guides available via the Digital Products page. Do not offer or mention astrology, numerology, or Vaastu reports.',
  'Live batch availability (morning, afternoon, evening) depends on the individual program.',
  'Rules: Do NOT mention or spotlight any individual mentor name because DivyaShakti spans multiple platforms and educators. Do NOT invent dates, schedules, discounts, student counts, testimonials, phone numbers, email addresses, or unconfirmed pricing. Frame spiritual practices educationally without medical, financial or legal guarantees. Keep replies short (2–4 clear sentences), warm, and direct visitors to Explore Programs, Live Workshops, or Contact Us when helpful.',
].join('\n');
