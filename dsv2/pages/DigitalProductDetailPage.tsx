import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CreditCard,
  ExternalLink,
  Mail,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Zap,
} from 'lucide-react';
import { formatINR, SITE_CONFIG } from '../config/siteConfig';
import { DIGITAL_PRODUCTS, PROGRAMS, type DigitalProduct } from '../data/siteData';
import { useCart } from '../context/CartContext';
import {
  BrandImage,
  makeNavHandler,
  Reveal,
  type NavigateFn,
} from '../components/SharedUI';

interface DigitalProductDetailPageProps {
  product: DigitalProduct;
  onNavigate: NavigateFn;
}

function isSafeHttpsUrl(raw?: string): raw is string {
  if (!raw) return false;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export const DigitalProductDetailPage: React.FC<DigitalProductDetailPageProps> = ({
  product,
  onNavigate,
}) => {
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    setQuantity(1);
    setJustAdded(false);
  }, [product.slug]);

  const configuredGatewayRaw = SITE_CONFIG.integrations.paymentGatewayUrls[product.slug]?.trim() || '';
  const directStoreUrl = isSafeHttpsUrl(configuredGatewayRaw) ? configuredGatewayRaw : '';
  const relatedProducts = DIGITAL_PRODUCTS.filter((item) => item.slug !== product.slug).slice(0, 3);
  const pairedGuides = relatedProducts.slice(0, 2);
  const crossSellCourses = PROGRAMS.slice(0, 3);

  const handleAddToCart = () => {
    addItem(product.slug, quantity, true);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1800);
  };

  return (
    <div className="ds-page">
      <section className="section-pad ds-pdp-section" aria-labelledby="ds-pdp-title">
        <div className="container">
          <div className="ds-pdp-layout">
            {/* Left Column: Product Cover + Trust Highlights */}
            <div className="ds-pdp-media-col">
              <div className="ds-pdp-image-frame">
                <BrandImage
                  src={product.image}
                  alt={product.imageAlt}
                  className="ds-pdp-image"
                  fallbackTitle={product.title}
                />
              </div>

              <div className="ds-pdp-trust-row">
                <div className="ds-pdp-trust-item">
                  <Zap size={16} aria-hidden="true" />
                  <span>Instant Delivery</span>
                </div>
                <div className="ds-pdp-trust-item">
                  <Mail size={16} aria-hidden="true" />
                  <span>Email PDF Access</span>
                </div>
                <div className="ds-pdp-trust-item">
                  <ShieldCheck size={16} aria-hidden="true" />
                  <span>Razorpay Secured</span>
                </div>
              </div>
            </div>

            {/* Right Column: Product Info + Shopify-style Purchase Controls */}
            <div className="ds-pdp-info-col">
              <div className="ds-meta-line">
                <span>{product.category}</span>
                <span aria-hidden="true">&middot;</span>
                <span>{product.formatLabel}</span>
              </div>

              <h1 className="ds-pdp-title" id="ds-pdp-title">
                {product.title}
              </h1>
              <p className="ds-pdp-subtitle">{product.question}</p>

              <div className="ds-pdp-price-bar">
                <span className="ds-pdp-price tabular-nums">{formatINR(product.price)}</span>
                <span className="ds-pdp-price-note">One-time payment &middot; Instant PDF delivery</span>
              </div>

              <p className="ds-prose ds-pdp-summary">{product.summary}</p>

              {/* E-commerce Buy Box (no inline form) */}
              <div className="ds-pdp-buybox">
                <div className="ds-pdp-qty-row">
                  <span className="ds-pdp-qty-label">Quantity</span>
                  <div className="ds-qty-stepper" aria-label="Select quantity">
                    <button
                      type="button"
                      className="ds-qty-btn"
                      aria-label="Decrease quantity"
                      disabled={quantity <= 1}
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    >
                      <Minus size={14} aria-hidden="true" />
                    </button>
                    <span className="ds-qty-val tabular-nums">{quantity}</span>
                    <button
                      type="button"
                      className="ds-qty-btn"
                      aria-label="Increase quantity"
                      disabled={quantity >= 20}
                      onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    >
                      <Plus size={14} aria-hidden="true" />
                    </button>
                  </div>
                  <span className="ds-pdp-line-total tabular-nums">
                    Total: <strong>{formatINR(product.price * quantity)}</strong>
                  </span>
                </div>

                <div className="ds-pdp-buy-actions">
                  <button
                    type="button"
                    className="btn btn-outline-dark btn-block ds-pdp-add-btn"
                    onClick={handleAddToCart}
                  >
                    {justAdded ? (
                      <Check size={16} aria-hidden="true" />
                    ) : (
                      <ShoppingBag size={16} aria-hidden="true" />
                    )}
                    <span>{justAdded ? 'Added to Cart' : 'Add to Cart'}</span>
                  </button>

                  <button
                    type="button"
                    className="btn btn-primary btn-block ds-pdp-express-btn tabular-nums"
                    onClick={() =>
                      onNavigate(
                        `/checkout?mode=express&item=${encodeURIComponent(product.slug)}&qty=${quantity}`,
                      )
                    }
                  >
                    <CreditCard size={16} aria-hidden="true" />
                    <span>
                      Buy with Express Checkout &middot; {formatINR(product.price * quantity)}
                    </span>
                  </button>

                  {directStoreUrl && (
                    <a
                      href={directStoreUrl}
                      target="_top"
                      rel="noopener noreferrer"
                      className="ds-pdp-alt-link"
                    >
                      <span>Pay via Direct Store Link</span>
                      <ExternalLink size={13} aria-hidden="true" />
                    </a>
                  )}
                </div>

                <div className="ds-pdp-payment-badges" aria-label="Supported payment methods">
                  <span className="ds-pay-badge">Razorpay</span>
                  <span className="ds-pay-badge">UPI</span>
                  <span className="ds-pay-badge">Cards</span>
                  <span className="ds-pay-badge">NetBanking</span>
                  <span className="ds-pay-badge">Wallets</span>
                </div>
                <p className="ds-pdp-delivery-note">
                  <Zap size={13} aria-hidden="true" />
                  <span>Instant automated email PDF delivery right after payment confirmation.</span>
                </p>
              </div>

              {/* Frequently Paired Digital Guides Cross-Sell */}
              {pairedGuides.length > 0 && (
                <div className="ds-pdp-crosssell-box">
                  <p className="ds-pdp-crosssell-title">Frequently Bought Together</p>
                  <div className="ds-pdp-crosssell-list">
                    {pairedGuides.map((guide) => (
                      <div key={guide.slug} className="ds-pdp-crosssell-row">
                        <a
                          href={`/digital-products/${guide.slug}`}
                          onClick={makeNavHandler(onNavigate, `/digital-products/${guide.slug}`)}
                          className="ds-pdp-crosssell-link"
                        >
                          <BrandImage
                            src={guide.image}
                            alt={guide.imageAlt}
                            className="ds-pdp-crosssell-thumb"
                            fallbackTitle={guide.title}
                          />
                          <div className="ds-pdp-crosssell-meta">
                            <strong>{guide.title}</strong>
                            <span className="tabular-nums">{formatINR(guide.price)} &middot; PDF Guide</span>
                          </div>
                        </a>
                        <button
                          type="button"
                          className="ds-cart-upsell-add"
                          onClick={() => addItem(guide.slug, 1, true)}
                        >
                          + Add
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* What's Inside */}
              <div className="ds-pdp-highlights-box">
                <h2 className="ds-pdp-section-h">What&apos;s Inside This Guide</h2>
                <ul className="ds-dp-modal-list">
                  {product.highlights.map((item) => (
                    <li key={item}>
                      <Check size={15} strokeWidth={2.4} aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="ds-pdp-back-row">
            <a
              href="/digital-products"
              onClick={makeNavHandler(onNavigate, '/digital-products')}
              className="btn btn-outline-dark btn-sm"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              <span>Back to All Digital Products</span>
            </a>
          </div>
        </div>
      </section>

      {/* Instant Delivery Steps */}
      <section className="section-pad ds-section-alt" aria-labelledby="pdp-delivery-heading">
        <div className="container">
          <Reveal className="section-header-center">
            <h2 className="section-title" id="pdp-delivery-heading">
              How Instant Delivery Works
            </h2>
            <p className="section-lead">
              A seamless three-step shopping experience from cart to instant PDF access.
            </p>
          </Reveal>

          <div className="ds-three-col-grid">
            <article className="ds-info-card">
              <div className="ds-pdp-step-num">01</div>
              <h3 className="ds-card-title">Add to Cart or Express Buy</h3>
              <p className="ds-card-desc">
                Bundle multiple ₹99 remedy guides in your cart or tap Express Checkout to buy immediately.
              </p>
            </article>
            <article className="ds-info-card">
              <div className="ds-pdp-step-num">02</div>
              <h3 className="ds-card-title">Pay Securely via Razorpay</h3>
              <p className="ds-card-desc">
                Enter your delivery email and complete {formatINR(product.price)} payment via UPI, Card, NetBanking, or Wallet.
              </p>
            </article>
            <article className="ds-info-card">
              <div className="ds-pdp-step-num">03</div>
              <h3 className="ds-card-title">Instant PDF Access</h3>
              <p className="ds-card-desc">
                Once payment is verified, your digital PDF guide is delivered straight to your inbox automatically.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Related Digital Guides */}
      <section className="section-pad" aria-labelledby="pdp-related-heading">
        <div className="container">
          <Reveal className="section-header-center">
            <h2 className="section-title" id="pdp-related-heading">
              More Digital Guides
            </h2>
            <p className="section-lead">
              Add more practical remedy PDFs directly to your cart.
            </p>
          </Reveal>

          <div className="ds-dp-grid">
            {relatedProducts.map((item) => (
              <article key={item.slug} className="ds-dp-card">
                <a
                  href={`/digital-products/${item.slug}`}
                  onClick={makeNavHandler(onNavigate, `/digital-products/${item.slug}`)}
                  className="ds-dp-card-btn"
                  aria-label={`View ${item.title}, ${formatINR(item.price)}`}
                >
                  <div className="ds-dp-cover-wrap">
                    <BrandImage
                      src={item.image}
                      alt={item.imageAlt}
                      className={`ds-dp-cover-img${item.cropInset ? ' is-crop-inset' : ''}`}
                      fallbackTitle={item.title}
                    />
                  </div>
                  <div className="ds-dp-card-body">
                    <h3 className="ds-dp-question">{item.question}</h3>
                    <div className="ds-dp-meta-row">
                      <p className="ds-dp-price tabular-nums">{formatINR(item.price)}</p>
                      <button
                        type="button"
                        className="ds-dp-quick-add"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          addItem(item.slug, 1, true);
                        }}
                      >
                        <ShoppingBag size={13} aria-hidden="true" />
                        <span>Add to Cart</span>
                      </button>
                    </div>
                  </div>
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Cross-Sell Live Courses & Workshops */}
      <section className="section-pad ds-section-alt" aria-labelledby="pdp-courses-crosssell-heading">
        <div className="container">
          <Reveal className="section-header-center">
            <h2 className="section-title" id="pdp-courses-crosssell-heading">
              Recommended Live Courses &amp; Workshops
            </h2>
            <p className="section-lead">
              Deepen your learning with live, mentor-led programs from DivyaShakti.
            </p>
          </Reveal>

          <div className="ds-three-col-grid">
            {crossSellCourses.map((course) => (
              <article key={course.slug} className="ds-info-card ds-pdp-course-card">
                <a
                  href={`/programs/${course.slug}`}
                  onClick={makeNavHandler(onNavigate, `/programs/${course.slug}`)}
                  className="ds-pdp-course-link"
                >
                  <div className="ds-pdp-course-img-wrap">
                    <BrandImage
                      src={course.image}
                      alt={course.title}
                      className="ds-pdp-course-img"
                      fallbackTitle={course.title}
                    />
                  </div>
                  <div className="ds-pdp-course-body">
                    <span className="ds-pdp-course-tag">{course.durationLabel || 'Live Online'}</span>
                    <h3 className="ds-card-title">{course.shortTitle}</h3>
                    <p className="ds-card-desc">{course.subtitle}</p>
                    <div className="ds-pdp-course-foot">
                      <strong className="tabular-nums">
                        {typeof course.price === 'number' ? formatINR(course.price) : 'View Details'}
                      </strong>
                      <span className="ds-pdp-course-cta">
                        <span>Explore Course</span>
                        <ArrowRight size={13} aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
