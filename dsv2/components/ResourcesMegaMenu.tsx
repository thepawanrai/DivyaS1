import React from 'react';
import { ArrowRight } from 'lucide-react';
import { BLOG_ARTICLES } from '../data/blogData';
import { makeNavHandler, type NavigateFn } from './SharedUI';

interface ResourcesMegaMenuProps {
  onNavigate: NavigateFn;
  onClose: () => void;
}

interface ResourcesMenuColumn {
  heading: string;
  links: Array<{ label: string; href: string }>;
}

const RESOURCES_COLUMNS: ResourcesMenuColumn[] = [
  {
    heading: 'Journal & Learning',
    links: [
      { label: 'All Resources Hub', href: '/resources' },
      { label: 'Blog & Learning Journal', href: '/blog' },
      { label: 'Our Modalities (100+)', href: '/modalities' },
      { label: 'Digital Remedy Guides (₹99)', href: '/digital-products' },
      { label: 'All Offerings', href: '/offerings' },
      { label: 'Explore Programs', href: '/programs' },
    ],
  },
  {
    heading: 'Partner & Community',
    links: [
      { label: 'Affiliate Program', href: '/affiliate-program' },
      { label: 'Become an Instructor', href: '/become-instructor' },
      { label: 'Refer a Friend', href: '/refer-a-friend' },
      { label: 'Testimonials', href: '/testimonials' },
      { label: 'Live Workshops', href: '/live-workshops' },
      { label: 'Self-Paced Courses', href: '/courses' },
      { label: 'Community Rules', href: '/community-rules' },
    ],
  },
  {
    heading: 'Support & Tools',
    links: [
      { label: 'Help Center', href: '/help-center' },
      { label: 'Verify Certificate', href: '/verify-certificate' },
      { label: 'Pay Now', href: '/pay-now' },
      { label: 'Student Portal / LMS', href: '/dashboard' },
      { label: 'Grievances & Concerns', href: '/grievances' },
      { label: 'Privacy & Refund Policies', href: '/privacy-policy' },
    ],
  },
];

export const ResourcesMegaMenu: React.FC<ResourcesMegaMenuProps> = ({
  onNavigate,
  onClose,
}) => {
  const go = (path: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    onClose();
    makeNavHandler(onNavigate, path)(e);
  };

  const featuredArticle = BLOG_ARTICLES[0];

  return (
    <div
      className="ds-megamenu-panel ds-about-mega-panel"
      role="region"
      aria-label="Resources menu"
    >
      <div className="container ds-about-mega-grid">
        {RESOURCES_COLUMNS.map((column) => (
          <div key={column.heading} className="ds-about-mega-col">
            <div className="ds-about-mega-heading">{column.heading}</div>
            <ul className="ds-about-mega-list">
              {column.links.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={go(link.href)}
                    className="ds-about-mega-link"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <aside
          className="ds-megamenu-featured ds-about-mega-featured"
          aria-label="Featured Blog Article"
        >
          <span className="ds-megamenu-featured-kicker">Blog &amp; Journal</span>
          <h3 className="ds-megamenu-featured-title">
            {featuredArticle?.title || 'DivyaShakti Learning Journal'}
          </h3>
          <p className="ds-megamenu-featured-desc">
            {featuredArticle?.excerpt ||
              'Explore articles on Angel Reiki, Angel Nitika traditions, switch words, and everyday spiritual study.'}
          </p>

          <a
            href="/blog"
            onClick={go('/blog')}
            className="ds-megamenu-featured-cta"
          >
            <span>Read Blog &amp; Articles</span>
            <ArrowRight size={15} aria-hidden="true" />
          </a>

          <p className="ds-megamenu-featured-meta">
            {BLOG_ARTICLES.length} articles &middot; Guides &middot; Support tools
          </p>
        </aside>
      </div>
    </div>
  );
};
