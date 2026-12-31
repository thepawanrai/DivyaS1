import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Download,
  ExternalLink,
  Lock,
  Mail,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Zap,
} from 'lucide-react';
import { formatINR, getWhatsAppEnquiryUrl, SITE_CONFIG } from '../config/siteConfig';
import { DIGITAL_PRODUCTS, PROGRAMS, type DigitalProduct } from '../data/siteData';
import { normalizeIndianPhone } from '../utils/enquiry';
import { useCart, type CartLineItem } from '../context/CartContext';
import { useLms } from '../context/LmsContext';
import { BrandImage, makeNavHandler, type NavigateFn } from '../components/SharedUI';

interface CheckoutPageProps {
  onNavigate: NavigateFn;
  mode?: 'cart' | 'express';
  expressSlug?: string;
  expressQty?: number;
}

interface RazorpayHandlerResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  theme?: { color?: string };
  modal?: { ondismiss?: () => void };
  handler: (response: RazorpayHandlerResponse) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => {
      open: () => void;
      on: (event: string, cb: (payload: { error?: { description?: string } }) => void) => void;
    };
  }
}

interface VerifiedOrderResult {
  status: 'paid' | 'setup_needed';
  orderId: string;
  paymentId?: string;
  customerEmail: string;
  totalInr: number;
  message: string;
  downloadUrl?: string;
  directPaymentUrl?: string;
}

const PRODUCT_BY_SLUG = new Map<string, DigitalProduct>(
  DIGITAL_PRODUCTS.map((p) => [p.slug, p]),
);

function isSafeHttpsUrl(raw?: string): raw is string {
  if (!raw) return false;
  try {
    return new URL(raw).protocol === 'https:';
  } catch {
    return false;
  }
}

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(Boolean(window.Razorpay)), { once: true });
      existing.addEventListener('error', () => resolve(false), { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({
  onNavigate,
  mode = 'cart',
  expressSlug,
  expressQty = 1,
}) => {
  const { items: cartItems, addItem, updateQuantity, removeItem, clearCart } = useCart();
  const { currentUser } = useLms();

  const isExpress = mode === 'express' && Boolean(expressSlug && PRODUCT_BY_SLUG.has(expressSlug));

  const [expressEntries, setExpressEntries] = useState<{ slug: string; quantity: number }[]>(() => {
    if (!isExpress || !expressSlug) return [];
    const safeQty = Math.min(20, Math.max(1, Math.round(expressQty)));
    return [{ slug: expressSlug, quantity: safeQty }];
  });

  useEffect(() => {
    if (isExpress && expressSlug && PRODUCT_BY_SLUG.has(expressSlug)) {
      const safeQty = Math.min(20, Math.max(1, Math.round(expressQty)));
      setExpressEntries([{ slug: expressSlug, quantity: safeQty }]);
    }
  }, [isExpress, expressSlug, expressQty]);

  const activeItems = useMemo<CartLineItem[]>(() => {
    if (!isExpress) return cartItems;
    return expressEntries
      .map((entry) => {
        const product = PRODUCT_BY_SLUG.get(entry.slug);
        if (!product) return null;
        return {
          product,
          quantity: entry.quantity,
          lineTotal: product.price * entry.quantity,
        };
      })
      .filter((x): x is CartLineItem => Boolean(x));
  }, [isExpress, expressEntries, cartItems]);

  const [fullName, setFullName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [botcheck, setBotcheck] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [result, setResult] = useState<VerifiedOrderResult | null>(null);

  useEffect(() => {
    if (!currentUser) return;
    if (!fullName) setFullName(currentUser.name);
    if (!email) setEmail(currentUser.email);
    if (!phone && currentUser.phone) setPhone(currentUser.phone);
  }, [currentUser?.id]);

  const totalInr = activeItems.reduce((sum, line) => sum + line.lineTotal, 0);
  const totalQty = activeItems.reduce((sum, line) => sum + line.quantity, 0);
  const singleProduct = activeItems.length === 1 ? activeItems[0].product : null;

  const fallbackDirectUrl = singleProduct
    ? isSafeHttpsUrl(SITE_CONFIG.integrations.paymentGatewayUrls[singleProduct.slug]?.trim())
      ? SITE_CONFIG.integrations.paymentGatewayUrls[singleProduct.slug].trim()
      : undefined
    : undefined;

  const whatsappUrl = getWhatsAppEnquiryUrl(
    singleProduct ? `Order: ${singleProduct.title}` : `Digital Order (${totalQty} guides)`,
  );

  const activeSlugs = new Set(activeItems.map((line) => line.product.slug));
  const addonGuides = DIGITAL_PRODUCTS.filter((p) => !activeSlugs.has(p.slug)).slice(0, 3);
  const featuredCourse = PROGRAMS.find((p) => typeof p.price === 'number') || PROGRAMS[0];

  const handleQtyChange = (slug: string, nextQty: number) => {
    if (isExpress) {
      if (nextQty <= 0) {
        setExpressEntries((prev) => prev.filter((e) => e.slug !== slug));
      } else {
        setExpressEntries((prev) =>
          prev.map((e) =>
            e.slug === slug ? { ...e, quantity: Math.min(20, Math.max(1, nextQty)) } : e,
          ),
        );
      }
    } else {
      updateQuantity(slug, nextQty);
    }
  };

  const handleRemove = (slug: string) => {
    if (isExpress) {
      setExpressEntries((prev) => prev.filter((e) => e.slug !== slug));
    } else {
      removeItem(slug);
    }
  };

  const handleAddAddon = (slug: string) => {
    if (isExpress) {
      setExpressEntries((prev) => {
        if (prev.some((e) => e.slug === slug)) return prev;
        return [...prev, { slug, quantity: 1 }];
      });
    } else {
      addItem(slug, 1, false);
    }
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (processing || activeItems.length === 0) return;

    setSubmitError(null);
    setStatusNote(null);

    const nextErrors: Record<string, string> = {};
    if (fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address for PDF delivery.';
    }
    const cleanPhone = phone.trim() ? normalizeIndianPhone(phone) : '';
    if (cleanPhone && !/^[6-9]\d{9}$/.test(cleanPhone)) {
      nextErrors.phone = 'Enter a valid 10-digit mobile number or leave blank.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setProcessing(true);
    setStatusNote('Creating secure checkout order...');

    try {
      const createRes = await fetch('/api/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: activeItems.map((line) => ({
            slug: line.product.slug,
            quantity: line.quantity,
          })),
          fullName: fullName.trim(),
          email: email.trim(),
          phone: cleanPhone,
          botcheck,
        }),
      });

      const createData = (await createRes.json().catch(() => null)) as {
        ok?: boolean;
        mode?: 'razorpay' | 'setup_needed';
        keyId?: string;
        razorpayOrderId?: string;
        orderId?: string;
        amountPaise?: number;
        totalInr?: number;
        currency?: string;
        customer?: { fullName: string; email: string; phone: string };
        message?: string;
        error?: string;
      } | null;

      if (!createRes.ok || !createData?.ok) {
        setSubmitError(createData?.error || 'Could not start checkout right now. Please try again.');
        setProcessing(false);
        setStatusNote(null);
        return;
      }

      if (createData.mode === 'setup_needed') {
        setResult({
          status: 'setup_needed',
          orderId: createData.orderId || 'DSO-ORDER',
          customerEmail: createData.customer?.email || email.trim(),
          totalInr: createData.totalInr ?? totalInr,
          message:
            createData.message ||
            'Online payment setup is pending. Please try again shortly or reach out via WhatsApp support.',
          directPaymentUrl: fallbackDirectUrl,
        });
        setProcessing(false);
        setStatusNote(null);
        return;
      }

      setStatusNote('Opening Razorpay secure payment window...');
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded || !window.Razorpay || !createData.keyId || !createData.razorpayOrderId) {
        setSubmitError(
          'Could not load Razorpay Checkout. Please check your internet connection or try again.',
        );
        setProcessing(false);
        setStatusNote(null);
        return;
      }

      const rzp = new window.Razorpay({
        key: createData.keyId,
        amount: createData.amountPaise || totalInr * 100,
        currency: createData.currency || 'INR',
        name: SITE_CONFIG.brandName,
        description:
          activeItems.length === 1
            ? activeItems[0].product.title
            : `${totalQty} Digital Remedy Guides`,
        order_id: createData.razorpayOrderId,
        prefill: {
          name: fullName.trim(),
          email: email.trim(),
          contact: cleanPhone ? `+91${cleanPhone}` : undefined,
        },
        theme: { color: '#D9AF45' },
        modal: {
          ondismiss: () => {
            setProcessing(false);
            setStatusNote(null);
          },
        },
        handler: (paymentResponse) => {
          void (async () => {
            setStatusNote('Verifying payment and triggering instant delivery...');
            try {
              const verifyRes = await fetch('/api/razorpay/verify-payment', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  razorpay_order_id: paymentResponse.razorpay_order_id,
                  razorpay_payment_id: paymentResponse.razorpay_payment_id,
                  razorpay_signature: paymentResponse.razorpay_signature,
                }),
              });

              const verifyData = (await verifyRes.json().catch(() => null)) as {
                ok?: boolean;
                orderId?: string;
                paymentId?: string;
                customerEmail?: string;
                totalInr?: number;
                downloadUrl?: string;
                message?: string;
                error?: string;
              } | null;

              if (!verifyRes.ok || !verifyData?.ok) {
                setSubmitError(
                  verifyData?.error ||
                    'Payment could not be verified automatically. Please contact support with your payment ID.',
                );
                setProcessing(false);
                setStatusNote(null);
                return;
              }

              if (!isExpress) {
                clearCart();
              }

              setResult({
                status: 'paid',
                orderId: verifyData.orderId || createData.orderId || 'DSO-PAID',
                paymentId: verifyData.paymentId || paymentResponse.razorpay_payment_id,
                customerEmail: verifyData.customerEmail || email.trim(),
                totalInr: verifyData.totalInr ?? totalInr,
                downloadUrl: isSafeHttpsUrl(verifyData.downloadUrl)
                  ? verifyData.downloadUrl
                  : undefined,
                message:
                  verifyData.message ||
                  'Payment verified! Your digital guide is being sent to your email.',
              });
            } catch {
              setSubmitError(
                'Network issue while verifying payment. Please contact support with your payment ID.',
              );
            } finally {
              setProcessing(false);
              setStatusNote(null);
            }
          })();
        },
      });

      rzp.on('payment.failed', (failure) => {
        setSubmitError(
          failure?.error?.description || 'Payment failed or was cancelled. Please try again.',
        );
        setProcessing(false);
        setStatusNote(null);
      });

      rzp.open();
    } catch {
      setSubmitError('Network error while starting checkout. Please try again.');
      setProcessing(false);
      setStatusNote(null);
    }
  };

  return (
    <div className="ds-page ds-checkout-page">
      <section className="ds-checkout-page-section">
        <div className="container">
          <div className="ds-checkout-page-top">
            <a
              href={isExpress && singleProduct ? `/digital-products/${singleProduct.slug}` : '/digital-products'}
              onClick={makeNavHandler(
                onNavigate,
                isExpress && singleProduct ? `/digital-products/${singleProduct.slug}` : '/digital-products',
              )}
              className="ds-lms-back-btn"
            >
              <ArrowLeft size={15} aria-hidden="true" />
              <span>{isExpress && singleProduct ? 'Back to Product' : 'Continue Shopping'}</span>
            </a>

            <div className="ds-checkout-secure-pill">
              <Lock size={14} aria-hidden="true" />
              <span>{isExpress ? 'Express Secure Checkout' : 'Secure Checkout'}</span>
            </div>
          </div>

          <div className="ds-checkout-page-head">
            <span className="section-kicker">DivyaShakti Store</span>
            <h1>
              {result?.status === 'paid'
                ? 'Order Confirmed'
                : result?.status === 'setup_needed'
                  ? 'Order Prepared'
                  : 'Complete Your Order'}
            </h1>
            <p>
              Fast, secure Razorpay checkout with automated email delivery for your digital guides.
            </p>
          </div>

          {activeItems.length === 0 && !result ? (
            <div className="ds-lms-empty ds-checkout-empty-page">
              <ShoppingBag size={34} aria-hidden="true" />
              <h2>Your checkout bag is empty</h2>
              <p>
                Add any of our digital remedy guides to check out quickly with UPI, Cards, or NetBanking.
              </p>
              <div className="ds-lms-gate-actions">
                <a
                  href="/digital-products"
                  onClick={makeNavHandler(onNavigate, '/digital-products')}
                  className="btn btn-primary"
                >
                  <span>Browse Digital Guides</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </a>
                <a
                  href="/courses"
                  onClick={makeNavHandler(onNavigate, '/courses')}
                  className="btn btn-outline-dark"
                >
                  <span>Explore Self-Paced Courses</span>
                </a>
              </div>
            </div>
          ) : (
            <div className="ds-checkout-page-grid">
              {/* LEFT: Delivery Form / Confirmation Result */}
              <div className="ds-checkout-main-col">
                {result ? (
                  <div className="ds-checkout-page-card ds-checkout-result" role="status">
                    <div
                      className={`ds-checkout-result-head${result.status === 'paid' ? ' is-paid' : ' is-pending'}`}
                    >
                      {result.status === 'paid' ? (
                        <CheckCircle2 size={24} aria-hidden="true" />
                      ) : (
                        <CreditCard size={24} aria-hidden="true" />
                      )}
                      <strong>
                        {result.status === 'paid'
                          ? `Payment Verified · ${result.orderId}`
                          : `Order Prepared · ${result.orderId}`}
                      </strong>
                    </div>

                    <p className="ds-checkout-result-msg">{result.message}</p>

                    <div className="ds-checkout-result-meta">
                      <span>
                        Delivery email: <strong>{result.customerEmail}</strong>
                      </span>
                      <span>
                        Amount: <strong className="tabular-nums">{formatINR(result.totalInr)}</strong>
                      </span>
                      {result.paymentId && (
                        <span>
                          Payment ID: <strong className="tabular-nums">{result.paymentId}</strong>
                        </span>
                      )}
                    </div>

                    <div className="ds-checkout-result-actions">
                      {result.downloadUrl && (
                        <a
                          href={result.downloadUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-primary btn-block"
                        >
                          <Download size={15} aria-hidden="true" />
                          <span>Download Your PDF Guide</span>
                        </a>
                      )}

                      {result.directPaymentUrl && (
                        <a
                          href={result.directPaymentUrl}
                          target="_top"
                          rel="noopener noreferrer"
                          className="btn btn-primary btn-block tabular-nums"
                        >
                          <span>Pay Now via Store Link ({formatINR(result.totalInr)})</span>
                          <ExternalLink size={15} aria-hidden="true" />
                        </a>
                      )}

                      {whatsappUrl && (
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-outline-dark btn-block"
                        >
                          <span>Need Help? WhatsApp Support</span>
                          <ExternalLink size={14} aria-hidden="true" />
                        </a>
                      )}

                      <a
                        href="/digital-products"
                        onClick={makeNavHandler(onNavigate, '/digital-products')}
                        className="btn btn-outline-dark btn-block"
                      >
                        <span>Back to Digital Products</span>
                      </a>
                    </div>
                  </div>
                ) : (
                  <form
                    onSubmit={handleCheckoutSubmit}
                    noValidate
                    className="ds-checkout-page-card ds-checkout-form"
                  >
                    <div className="ds-checkout-step-head">
                      <span className="ds-checkout-step-num">1</span>
                      <div>
                        <h2>Contact &amp; Delivery Details</h2>
                        <p>Your digital PDF guide(s) will be sent instantly to this email.</p>
                      </div>
                    </div>

                    <input
                      type="checkbox"
                      name="botcheck"
                      className="hp-field"
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                      checked={botcheck}
                      onChange={(e) => setBotcheck(e.target.checked)}
                    />

                    <div className="form-field">
                      <label htmlFor="chk-name" className="ds-label">
                        Full Name *
                      </label>
                      <input
                        id="chk-name"
                        type="text"
                        autoComplete="name"
                        className={`form-input${errors.fullName ? ' is-invalid' : ''}`}
                        placeholder="Enter your full name"
                        value={fullName}
                        onChange={(e) => {
                          setFullName(e.target.value);
                          if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: '' }));
                        }}
                      />
                      {errors.fullName && <span className="field-error">{errors.fullName}</span>}
                    </div>

                    <div className="ds-lms-field-row">
                      <div className="form-field">
                        <label htmlFor="chk-email" className="ds-label">
                          Email Address (Instant PDF Delivery) *
                        </label>
                        <input
                          id="chk-email"
                          type="email"
                          autoComplete="email"
                          className={`form-input${errors.email ? ' is-invalid' : ''}`}
                          placeholder="you@example.com"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                          }}
                        />
                        {errors.email && <span className="field-error">{errors.email}</span>}
                      </div>

                      <div className="form-field">
                        <label htmlFor="chk-phone" className="ds-label">
                          WhatsApp Number (Optional)
                        </label>
                        <input
                          id="chk-phone"
                          type="tel"
                          autoComplete="tel"
                          className={`form-input${errors.phone ? ' is-invalid' : ''}`}
                          placeholder="10-digit mobile number"
                          value={phone}
                          onChange={(e) => {
                            setPhone(e.target.value);
                            if (errors.phone) setErrors((prev) => ({ ...prev, phone: '' }));
                          }}
                        />
                        {errors.phone && <span className="field-error">{errors.phone}</span>}
                      </div>
                    </div>

                    <div className="ds-checkout-divider" />

                    <div className="ds-checkout-step-head">
                      <span className="ds-checkout-step-num">2</span>
                      <div>
                        <h2>Secure Payment</h2>
                        <p>Pay safely with UPI, Credit/Debit Cards, Wallets, or NetBanking via Razorpay.</p>
                      </div>
                    </div>

                    <div className="ds-checkout-pay-method">
                      <CreditCard size={19} aria-hidden="true" />
                      <div>
                        <strong>Razorpay Payment Gateway</strong>
                        <small>Encrypted 256-bit checkout · Instant verification</small>
                      </div>
                      <span className="ds-lms-badge is-green">Recommended</span>
                    </div>

                    {statusNote && (
                      <div className="ds-checkout-status" role="status">
                        {statusNote}
                      </div>
                    )}

                    {submitError && (
                      <div className="form-alert form-alert-error" role="alert">
                        {submitError}
                      </div>
                    )}

                    <button
                      type="submit"
                      className="btn btn-primary btn-block ds-checkout-pay-cta tabular-nums"
                      disabled={processing || activeItems.length === 0}
                    >
                      <Lock size={16} aria-hidden="true" />
                      <span>
                        {processing
                          ? 'Connecting to Razorpay...'
                          : `Pay ${formatINR(totalInr)} Securely`}
                      </span>
                      <ArrowRight size={16} aria-hidden="true" />
                    </button>

                    <div className="ds-checkout-trust-strip">
                      <span>
                        <ShieldCheck size={14} aria-hidden="true" />
                        Secured by Razorpay
                      </span>
                      <span>
                        <Mail size={14} aria-hidden="true" />
                        Automated Email PDF
                      </span>
                      <span>
                        <Zap size={14} aria-hidden="true" />
                        UPI &middot; Cards &middot; NetBanking
                      </span>
                    </div>
                  </form>
                )}
              </div>

              {/* RIGHT: Sticky Order Summary + Cross-Sells */}
              <aside className="ds-checkout-summary-col" aria-label="Order summary">
                <div className="ds-checkout-page-card ds-checkout-sticky">
                  <div className="ds-checkout-summary-head">
                    <h2>Order Summary</h2>
                    <span className="ds-lms-pill tabular-nums">
                      {totalQty} {totalQty === 1 ? 'item' : 'items'}
                    </span>
                  </div>

                  <div className="ds-checkout-summary-items">
                    {activeItems.map(({ product, quantity, lineTotal }) => (
                      <div key={product.slug} className="ds-checkout-page-line">
                        <div className="ds-checkout-thumb-wrap">
                          <BrandImage
                            src={product.image}
                            alt={product.imageAlt}
                            className="ds-checkout-thumb"
                            fallbackTitle={product.title}
                          />
                          <span className="ds-checkout-qty-badge tabular-nums">{quantity}</span>
                        </div>

                        <div className="ds-checkout-line-info">
                          <strong>{product.title}</strong>
                          <span>{product.formatLabel}</span>
                          {!result && (
                            <div className="ds-checkout-qty-controls">
                              <button
                                type="button"
                                aria-label={`Decrease quantity for ${product.title}`}
                                onClick={() => handleQtyChange(product.slug, quantity - 1)}
                                disabled={processing}
                              >
                                <Minus size={12} />
                              </button>
                              <span className="tabular-nums">{quantity}</span>
                              <button
                                type="button"
                                aria-label={`Increase quantity for ${product.title}`}
                                onClick={() => handleQtyChange(product.slug, quantity + 1)}
                                disabled={processing}
                              >
                                <Plus size={12} />
                              </button>
                              <button
                                type="button"
                                className="ds-checkout-remove-btn"
                                aria-label={`Remove ${product.title}`}
                                onClick={() => handleRemove(product.slug)}
                                disabled={processing}
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          )}
                        </div>

                        <span className="ds-checkout-line-price tabular-nums">
                          {formatINR(lineTotal)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="ds-checkout-totals">
                    <div>
                      <span>Subtotal</span>
                      <span className="tabular-nums">{formatINR(totalInr)}</span>
                    </div>
                    <div>
                      <span>Digital Email Delivery</span>
                      <span className="ds-lms-ok">Free (Instant)</span>
                    </div>
                    <div className="is-grand">
                      <strong>Total Payable</strong>
                      <strong className="tabular-nums">{formatINR(totalInr)}</strong>
                    </div>
                  </div>

                  {!result && (addonGuides.length > 0 || featuredCourse) && (
                    <div className="ds-checkout-upsell">
                      <p className="ds-checkout-upsell-title">
                        Frequently Added &amp; Recommended Courses
                      </p>
                      <div className="ds-checkout-upsell-list">
                        {addonGuides.map((guide) => (
                          <div key={guide.slug} className="ds-checkout-upsell-row">
                            <BrandImage
                              src={guide.image}
                              alt={guide.imageAlt}
                              className="ds-checkout-upsell-thumb"
                              fallbackTitle={guide.title}
                            />
                            <div className="ds-checkout-upsell-info">
                              <strong>{guide.title}</strong>
                              <span className="tabular-nums">
                                {formatINR(guide.price)} &middot; PDF Guide
                              </span>
                            </div>
                            <button
                              type="button"
                              className="ds-cart-upsell-add"
                              disabled={processing}
                              onClick={() => handleAddAddon(guide.slug)}
                            >
                              + Add
                            </button>
                          </div>
                        ))}

                        {featuredCourse && (
                          <div className="ds-checkout-upsell-row">
                            <BrandImage
                              src={featuredCourse.image}
                              alt={featuredCourse.title}
                              className="ds-checkout-upsell-thumb"
                              fallbackTitle={featuredCourse.title}
                            />
                            <div className="ds-checkout-upsell-info">
                              <strong>{featuredCourse.shortTitle}</strong>
                              <span className="tabular-nums">
                                {typeof featuredCourse.price === 'number'
                                  ? `${formatINR(featuredCourse.price)} · Live Course`
                                  : 'Live Online Course'}
                              </span>
                            </div>
                            <a
                              href={`/programs/${featuredCourse.slug}`}
                              onClick={makeNavHandler(onNavigate, `/programs/${featuredCourse.slug}`)}
                              className="ds-cart-upsell-add"
                            >
                              View
                            </a>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </aside>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
