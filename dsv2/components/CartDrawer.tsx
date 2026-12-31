import React, { useEffect } from 'react';
import {
  ArrowRight,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { formatINR } from '../config/siteConfig';
import { DIGITAL_PRODUCTS, PROGRAMS } from '../data/siteData';
import { useCart } from '../context/CartContext';
import { BrandImage, type NavigateFn } from './SharedUI';

interface CartDrawerProps {
  onNavigate: NavigateFn;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ onNavigate }) => {
  const {
    items,
    itemCount,
    subtotal,
    isCartOpen,
    addItem,
    updateQuantity,
    removeItem,
    closeCart,
  } = useCart();

  useEffect(() => {
    if (!isCartOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCart();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isCartOpen, closeCart]);

  if (!isCartOpen) return null;

  const cartSlugs = new Set(items.map((entry) => entry.product.slug));
  const recommendations = DIGITAL_PRODUCTS.filter((p) => !cartSlugs.has(p.slug)).slice(0, 2);
  const featuredCourse = PROGRAMS.find((p) => typeof p.price === 'number') || PROGRAMS[0];

  return (
    <div
      className="ds-cart-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
      onClick={closeCart}
    >
      <aside className="ds-cart-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="ds-cart-head">
          <div className="ds-cart-head-title">
            <ShoppingBag size={18} aria-hidden="true" />
            <h2>Your Cart</h2>
            {itemCount > 0 && <span className="ds-cart-count-tag">{itemCount}</span>}
          </div>
          <button
            type="button"
            className="ds-cart-close-btn"
            aria-label="Close cart"
            onClick={closeCart}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="ds-cart-body">
          {items.length === 0 ? (
            <div className="ds-cart-empty">
              <ShoppingBag size={36} strokeWidth={1.5} aria-hidden="true" />
              <h3>Your cart is empty</h3>
              <p>Add practical ₹99 digital remedy guides for instant PDF delivery.</p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  closeCart();
                  onNavigate('/digital-products');
                }}
              >
                <span>Browse Digital Products</span>
                <ArrowRight size={14} aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="ds-cart-list">
              {items.map(({ product, quantity, lineTotal }) => (
                <article key={product.slug} className="ds-cart-item">
                  <div className="ds-cart-thumb-wrap">
                    <BrandImage
                      src={product.image}
                      alt={product.imageAlt}
                      className="ds-cart-thumb"
                      fallbackTitle={product.title}
                    />
                  </div>
                  <div className="ds-cart-item-info">
                    <button
                      type="button"
                      className="ds-cart-item-title"
                      onClick={() => {
                        closeCart();
                        onNavigate(`/digital-products/${product.slug}`);
                      }}
                    >
                      {product.title}
                    </button>
                    <p className="ds-cart-item-meta">{product.formatLabel}</p>
                    <div className="ds-cart-item-bottom">
                      <div className="ds-qty-stepper ds-qty-stepper-sm" aria-label={`Quantity for ${product.title}`}>
                        <button
                          type="button"
                          className="ds-qty-btn"
                          aria-label="Decrease quantity"
                          onClick={() => updateQuantity(product.slug, quantity - 1)}
                        >
                          <Minus size={12} aria-hidden="true" />
                        </button>
                        <span className="ds-qty-val tabular-nums">{quantity}</span>
                        <button
                          type="button"
                          className="ds-qty-btn"
                          aria-label="Increase quantity"
                          onClick={() => updateQuantity(product.slug, quantity + 1)}
                        >
                          <Plus size={12} aria-hidden="true" />
                        </button>
                      </div>

                      <div className="ds-cart-item-price-row">
                        <span className="ds-cart-item-price tabular-nums">{formatINR(lineTotal)}</span>
                        <button
                          type="button"
                          className="ds-cart-remove-btn"
                          aria-label={`Remove ${product.title} from cart`}
                          onClick={() => removeItem(product.slug)}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {recommendations.length > 0 && (
            <div className="ds-cart-upsell">
              <p className="ds-cart-upsell-title">You May Also Like</p>
              <div className="ds-cart-upsell-list">
                {recommendations.map((rec) => (
                  <div key={rec.slug} className="ds-cart-upsell-row">
                    <div className="ds-cart-upsell-thumb-wrap">
                      <BrandImage
                        src={rec.image}
                        alt={rec.imageAlt}
                        className="ds-cart-upsell-thumb"
                        fallbackTitle={rec.title}
                      />
                    </div>
                    <div className="ds-cart-upsell-meta">
                      <strong>{rec.title}</strong>
                      <span className="tabular-nums">{formatINR(rec.price)}</span>
                    </div>
                    <button
                      type="button"
                      className="ds-cart-upsell-add"
                      onClick={() => addItem(rec.slug, 1, false)}
                    >
                      + Add
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {featuredCourse && (
            <div className="ds-cart-upsell">
              <p className="ds-cart-upsell-title">Pair With a Live Course</p>
              <button
                type="button"
                className="ds-cart-course-row"
                onClick={() => {
                  closeCart();
                  onNavigate(`/programs/${featuredCourse.slug}`);
                }}
              >
                <div className="ds-cart-upsell-thumb-wrap">
                  <BrandImage
                    src={featuredCourse.image}
                    alt={featuredCourse.title}
                    className="ds-cart-upsell-thumb"
                    fallbackTitle={featuredCourse.title}
                  />
                </div>
                <div className="ds-cart-upsell-meta">
                  <strong>{featuredCourse.shortTitle}</strong>
                  <span className="tabular-nums">
                    {typeof featuredCourse.price === 'number'
                      ? `${formatINR(featuredCourse.price)} · Live Online`
                      : 'Live Online Program'}
                  </span>
                </div>
                <ArrowRight size={14} className="ds-cart-course-arrow" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="ds-cart-foot">
            <div className="ds-cart-subtotal-row">
              <span>Subtotal</span>
              <strong className="tabular-nums">{formatINR(subtotal)}</strong>
            </div>
            <p className="ds-cart-tax-note">
              Instant PDF delivery via email after secure Razorpay checkout.
            </p>
            <button
              type="button"
              className="btn btn-primary btn-block tabular-nums"
              onClick={() => {
                closeCart();
                onNavigate('/checkout');
              }}
            >
              <span>Checkout with Razorpay &middot; {formatINR(subtotal)}</span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
            <div className="ds-cart-trust-note">
              <ShieldCheck size={14} aria-hidden="true" />
              <span>UPI &middot; Cards &middot; NetBanking &middot; Instant Delivery</span>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
