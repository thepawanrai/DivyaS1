import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Search,
  ShoppingBag,
  X,
} from 'lucide-react';
import { formatINR } from '../config/siteConfig';
import {
  DIGITAL_PRODUCTS,
  MODALITIES_DIRECTORY,
  PROGRAMS,
  SELF_PACED_COURSES,
} from '../data/siteData';
import { BLOG_ARTICLES } from '../data/blogData';
import { useCart } from '../context/CartContext';
import { BrandImage, type NavigateFn } from './SharedUI';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onNavigate: NavigateFn;
}

interface SearchResultItem {
  id: string;
  kind: 'Digital Product' | 'Program' | 'Course' | 'Modality' | 'Article' | 'Page';
  title: string;
  subtitle: string;
  href: string;
  image?: string;
  price?: number;
  productSlug?: string;
  keywords: string;
}

const PAGE_LINKS: SearchResultItem[] = [
  {
    id: 'page-offerings',
    kind: 'Page',
    title: 'Our Offerings',
    subtitle: 'All programs, workshops, courses & digital guides',
    href: '/offerings',
    keywords: 'offerings catalog all programs courses workshops digital products',
  },
  {
    id: 'page-digital',
    kind: 'Page',
    title: 'Digital Products & Remedy Guides',
    subtitle: 'Instant PDF remedy guides at ₹99 each',
    href: '/digital-products',
    keywords: 'digital products pdf remedy guides ebooks 99 shop store',
  },
  {
    id: 'page-workshops',
    kind: 'Page',
    title: 'Live Workshops',
    subtitle: 'Upcoming mentor-led online workshops & masterclasses',
    href: '/live-workshops',
    keywords: 'live workshops batches masterclass online zoom schedule',
  },
  {
    id: 'page-courses',
    kind: 'Page',
    title: 'Self-Paced Courses',
    subtitle: 'Recorded courses coming soon across core modalities',
    href: '/courses',
    keywords: 'courses recorded self paced learning',
  },
  {
    id: 'page-modalities',
    kind: 'Page',
    title: 'Our Modalities',
    subtitle: 'Directory of 100+ occult & spiritual modalities',
    href: '/modalities',
    keywords: 'modalities directory occult sciences',
  },
  {
    id: 'page-about',
    kind: 'Page',
    title: 'About DivyaShakti',
    subtitle: 'Mission, philosophy, and credentials',
    href: '/about',
    keywords: 'about divyashakti mission iso msme delhi',
  },
  {
    id: 'page-blog',
    kind: 'Page',
    title: 'Blog & Learning Journal',
    subtitle: 'Articles on healing, remedies & spiritual learning',
    href: '/blog',
    keywords: 'blog articles journal guides read',
  },
  {
    id: 'page-help-center',
    kind: 'Page',
    title: 'Help Center',
    subtitle: 'FAQs on workshops, digital guides, payments & portal',
    href: '/help-center',
    keywords: 'help center faq support questions refund delivery certificate login',
  },
  {
    id: 'page-contact',
    kind: 'Page',
    title: 'Contact Us',
    subtitle: 'Reach our support team for enquiries',
    href: '/contact',
    keywords: 'contact support whatsapp email phone enquiry',
  },
];

const QUICK_TAGS = [
  'Angel Reiki',
  'Angel Nitika',
  'Money Reiki',
  'Cumin Seeds',
  'Switch Words',
  'Swar Vigyan',
];

export const SearchModal: React.FC<SearchModalProps> = ({
  open,
  onClose,
  onNavigate,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const { addItem } = useCart();

  const index = useMemo<SearchResultItem[]>(() => {
    const productItems: SearchResultItem[] = DIGITAL_PRODUCTS.map((product) => ({
      id: `dp-${product.slug}`,
      kind: 'Digital Product',
      title: product.title,
      subtitle: `${product.category} · ${product.formatLabel}`,
      href: `/digital-products/${product.slug}`,
      image: product.image,
      price: product.price,
      productSlug: product.slug,
      keywords: `${product.title} ${product.question} ${product.category} ${product.summary} ${product.highlights.join(' ')}`,
    }));

    const programItems: SearchResultItem[] = PROGRAMS.map((prog) => ({
      id: `prog-${prog.slug}`,
      kind: 'Program',
      title: prog.title,
      subtitle: prog.subtitle,
      href: `/programs/${prog.slug}`,
      image: prog.image,
      price: typeof prog.price === 'number' ? prog.price : undefined,
      keywords: `${prog.title} ${prog.shortTitle} ${prog.subtitle} ${prog.shortDescription}`,
    }));

    const courseItems: SearchResultItem[] = SELF_PACED_COURSES.map((course) => ({
      id: `course-${course.slug}`,
      kind: 'Course',
      title: course.title,
      subtitle: `${course.category} · ${course.availability}`,
      href: '/courses',
      image: course.image,
      keywords: `${course.title} ${course.category} ${course.modality} ${course.shortDescription} ${course.topics.join(' ')}`,
    }));

    const modalityItems: SearchResultItem[] = MODALITIES_DIRECTORY.map((mod) => ({
      id: `mod-${mod.id}`,
      kind: 'Modality',
      title: mod.name,
      subtitle: mod.categoryName,
      href: mod.associatedProgramSlug
        ? `/programs/${mod.associatedProgramSlug}`
        : `/modalities?category=${encodeURIComponent(mod.categoryId)}`,
      keywords: `${mod.name} ${mod.categoryName} ${mod.shortIntro}`,
    }));

    const articleItems: SearchResultItem[] = BLOG_ARTICLES.map((article) => ({
      id: `article-${article.slug}`,
      kind: 'Article',
      title: article.title,
      subtitle: `${article.category} · ${article.readTime}`,
      href: `/blog/${article.slug}`,
      image: article.image,
      keywords: `${article.title} ${article.category} ${article.excerpt} blog article guide`,
    }));

    return [...productItems, ...programItems, ...courseItems, ...modalityItems, ...articleItems, ...PAGE_LINKS];
  }, []);

  const results = useMemo<SearchResultItem[]>(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      return index.filter((item) => item.kind === 'Digital Product' || item.kind === 'Program').slice(0, 8);
    }
    const tokens = trimmed.split(/\s+/).filter(Boolean);
    return index
      .filter((item) => {
        const haystack = `${item.title} ${item.subtitle} ${item.keywords}`.toLowerCase();
        return tokens.every((tok) => haystack.includes(tok));
      })
      .slice(0, 12);
  }, [index, query]);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 40);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleSelect = (href: string) => {
    onClose();
    onNavigate(href);
  };

  return (
    <div
      className="ds-search-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Search DivyaShakti"
      onClick={onClose}
    >
      <div className="ds-search-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ds-search-input-wrap">
          <Search size={18} className="ds-search-icon" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            className="ds-search-input"
            placeholder="Search programs, digital guides, remedies, modalities..."
            aria-label="Search programs, digital guides, remedies, and modalities"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button
              type="button"
              className="ds-search-clear-btn"
              aria-label="Clear search"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
            >
              Clear
            </button>
          )}
          <button
            type="button"
            className="ds-cart-close-btn"
            aria-label="Close search"
            onClick={onClose}
          >
            <X size={17} aria-hidden="true" />
          </button>
        </div>

        <div className="ds-search-tags" aria-label="Popular searches">
          {QUICK_TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              className="ds-search-tag"
              onClick={() => setQuery(tag)}
            >
              {tag}
            </button>
          ))}
        </div>

        <div className="ds-search-results">
          <p className="ds-search-section-label">
            {query.trim() ? `Results (${results.length})` : 'Popular Programs & Digital Guides'}
          </p>

          {results.length === 0 ? (
            <div className="ds-search-empty">
              <p>No matches found for &ldquo;{query.trim()}&rdquo;.</p>
              <button
                type="button"
                className="btn btn-outline-dark btn-sm"
                onClick={() => handleSelect('/offerings')}
              >
                <span>Browse All Offerings</span>
                <ArrowRight size={14} aria-hidden="true" />
              </button>
            </div>
          ) : (
            <ul className="ds-search-list">
              {results.map((item) => (
                <li key={item.id} className="ds-search-item">
                  <button
                    type="button"
                    className="ds-search-item-btn"
                    onClick={() => handleSelect(item.href)}
                  >
                    {item.image && (
                      <span className="ds-search-thumb-wrap">
                        <BrandImage
                          src={item.image}
                          alt={item.title}
                          className="ds-search-thumb"
                          fallbackTitle={item.title}
                        />
                      </span>
                    )}
                    <span className="ds-search-item-text">
                      <span className="ds-search-item-kind">{item.kind}</span>
                      <strong className="ds-search-item-title">{item.title}</strong>
                      <span className="ds-search-item-sub">{item.subtitle}</span>
                    </span>
                    {typeof item.price === 'number' && (
                      <span className="ds-search-item-price tabular-nums">
                        {formatINR(item.price)}
                      </span>
                    )}
                    <ArrowRight size={15} className="ds-search-item-arrow" aria-hidden="true" />
                  </button>

                  {item.productSlug && (
                    <button
                      type="button"
                      className="ds-search-add-btn"
                      aria-label={`Add ${item.title} to cart`}
                      title="Add to Cart"
                      onClick={() => {
                        onClose();
                        addItem(item.productSlug!, 1, true);
                      }}
                    >
                      <ShoppingBag size={14} aria-hidden="true" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
