import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Compass,
  FileText,
  Handshake,
  HelpCircle,
  LifeBuoy,
  Search,
  ShieldCheck,
  X,
  type LucideIcon,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import { BLOG_ARTICLES } from '../data/blogData';
import { DIGITAL_PRODUCTS, PROGRAMS } from '../data/siteData';
import {
  makeNavHandler,
  PageHero,
  Reveal,
  type NavigateFn,
} from '../components/SharedUI';

interface ResourcesPageProps {
  onNavigate: NavigateFn;
}

type ResourceGroupId = 'all' | 'blog' | 'learn' | 'partner' | 'support' | 'policies';

interface ResourceLinkItem {
  title: string;
  path: string;
  description: string;
  meta: string;
}

interface ResourceDirectoryGroup {
  id: Exclude<ResourceGroupId, 'all' | 'blog'>;
  index: string;
  title: string;
  subtitle: string;
  icon: LucideIcon;
  items: ResourceLinkItem[];
}

const FILTER_TABS: Array<{ id: ResourceGroupId; label: string }> = [
  { id: 'all', label: 'All Resources' },
  { id: 'blog', label: 'Blog & Journal' },
  { id: 'learn', label: 'Programs & Learning' },
  { id: 'partner', label: 'Partner & Community' },
  { id: 'support', label: 'Support & Tools' },
  { id: 'policies', label: 'Policies' },
];

const DIRECTORY_GROUPS: ResourceDirectoryGroup[] = [
  {
    id: 'learn',
    index: '01',
    title: 'Programs & Learning',
    subtitle: 'Explore all structured occult science programs, live batches, self-paced courses, and remedy guides.',
    icon: Compass,
    items: [
      {
        title: 'All Offerings Hub',
        path: '/offerings',
        description: 'Compare live masterclasses, multi-day workshops, recorded courses, and digital guides in one view.',
        meta: 'Overview',
      },
      {
        title: 'Explore Programs',
        path: '/programs',
        description: 'Filter short-term (1-day), mid-term (3–7 day), and long-term (14+ day) learning tracks.',
        meta: `${PROGRAMS.length} listed programs`,
      },
      {
        title: 'Live Workshops & Events',
        path: '/live-workshops',
        description: 'Check upcoming live online workshop schedules, batch timings, and registration status.',
        meta: '100% live online',
      },
      {
        title: 'Self-Paced Courses',
        path: '/courses',
        description: 'Browse recorded course modules designed for flexible independent study inside our LMS.',
        meta: 'LMS access',
      },
      {
        title: 'Digital Remedy Guides',
        path: '/digital-products',
        description: 'Instant PDF remedy guides on kitchen spices, switch words, and seasonal traditions.',
        meta: `${DIGITAL_PRODUCTS.length} guides · ₹99 each`,
      },
      {
        title: 'Our Modalities',
        path: '/modalities',
        description: 'Navigate the broader DivyaShakti ecosystem covering 100+ authentic occult modalities.',
        meta: 'Directory',
      },
    ],
  },
  {
    id: 'partner',
    index: '02',
    title: 'Partner & Community',
    subtitle: 'Connect with our community, share DivyaShakti with others, and explore our story.',
    icon: Handshake,
    items: [
      {
        title: 'Affiliate Program',
        path: '/affiliate-program',
        description: 'Join free, share your referral link, estimate earnings, and apply for partner commissions.',
        meta: 'Up to 25% commission',
      },
      {
        title: 'Become an Instructor',
        path: '/become-instructor',
        description: 'Teach live masterclasses, multi-day workshops, LMS courses, or PDF guides to global learners.',
        meta: 'Faculty onboarding',
      },
      {
        title: 'Refer a Friend',
        path: '/refer-a-friend',
        description: 'Introduce friends and family to live masterclasses, workshops, or digital guides.',
        meta: 'Community sharing',
      },
      {
        title: 'Testimonials',
        path: '/testimonials',
        description: 'Read our verification standards and share your honest learning reflection with us.',
        meta: 'Learner voices',
      },
      {
        title: 'About DivyaShakti',
        path: '/about',
        description: 'Learn about our vision, mission, structured teaching philosophy, and MSME / ISO credentials.',
        meta: 'Delhi, India',
      },
      {
        title: 'Community Rules',
        path: '/community-rules',
        description: 'Live session etiquette, privacy expectations, and intellectual property standards.',
        meta: 'Guidelines',
      },
    ],
  },
  {
    id: 'support',
    index: '03',
    title: 'Support & Student Tools',
    subtitle: 'Direct links for payments, portal access, certificate verification, and team support.',
    icon: LifeBuoy,
    items: [
      {
        title: 'Help Center',
        path: '/help-center',
        description: 'Find quick answers about live classes, ₹99 PDF delivery, payments, refunds, and access.',
        meta: 'FAQs',
      },
      {
        title: 'Verify Certificate',
        path: '/verify-certificate',
        description: 'Check the authenticity of any certificate issued by DivyaShakti Occult Sciences.',
        meta: 'Public tool',
      },
      {
        title: 'Pay Now',
        path: '/pay-now',
        description: 'Complete official course fee payments via UPI, bank transfer (NEFT/IMPS/RTGS), or online links.',
        meta: 'Official checkout',
      },
      {
        title: 'Student Portal / LMS',
        path: '/dashboard',
        description: 'Open your Student, Admin, or Super Admin dashboard for courses, quizzes, and certificates.',
        meta: 'Account required',
      },
      {
        title: 'Sign In / Create Account',
        path: '/login',
        description: 'Sign in to access enrolled offerings or register a new learner account.',
        meta: 'Portal access',
      },
      {
        title: 'Contact Us',
        path: '/contact',
        description: 'Reach our team for batch guidance, course enquiries, or general assistance.',
        meta: 'Direct support',
      },
      {
        title: 'Grievances & Concerns',
        path: '/grievances',
        description: 'Submit a formal service concern or issue for fair, transparent review.',
        meta: 'Resolution desk',
      },
    ],
  },
  {
    id: 'policies',
    index: '04',
    title: 'Institutional & Legal Policies',
    subtitle: 'Clear terms governing privacy, enrollment, digital orders, and refunds.',
    icon: ShieldCheck,
    items: [
      {
        title: 'Privacy Policy',
        path: '/privacy-policy',
        description: 'How we collect, process, and protect personal data submitted through our website.',
        meta: 'Legal',
      },
      {
        title: 'Terms and Conditions',
        path: '/terms-and-conditions',
        description: 'Usage terms for DivyaShakti programs, workshops, LMS access, and digital products.',
        meta: 'Legal',
      },
      {
        title: 'Refund Policy',
        path: '/refund-policy',
        description: 'Cancellation guidelines, digital product rules, and duplicate payment reconciliation.',
        meta: 'Legal',
      },
      {
        title: 'Disclaimer',
        path: '/disclaimer',
        description: 'Educational scope, spiritual practice notices, and non-medical/non-financial guidance terms.',
        meta: 'Legal',
      },
    ],
  },
];

export const ResourcesPage: React.FC<ResourcesPageProps> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<ResourceGroupId>('all');
  const [query, setQuery] = useState('');

  const trimmedQuery = query.trim().toLowerCase();

  const filteredArticles = useMemo(() => {
    if (activeTab !== 'all' && activeTab !== 'blog') return [];
    if (!trimmedQuery) return BLOG_ARTICLES;
    return BLOG_ARTICLES.filter(
      (article) =>
        article.title.toLowerCase().includes(trimmedQuery) ||
        article.category.toLowerCase().includes(trimmedQuery) ||
        article.excerpt.toLowerCase().includes(trimmedQuery),
    );
  }, [activeTab, trimmedQuery]);

  const filteredGroups = useMemo(() => {
    if (activeTab === 'blog') return [];
    return DIRECTORY_GROUPS.filter((group) => activeTab === 'all' || group.id === activeTab)
      .map((group) => {
        if (!trimmedQuery) return group;
        const matchedItems = group.items.filter(
          (item) =>
            item.title.toLowerCase().includes(trimmedQuery) ||
            item.description.toLowerCase().includes(trimmedQuery) ||
            item.meta.toLowerCase().includes(trimmedQuery) ||
            item.path.toLowerCase().includes(trimmedQuery),
        );
        return { ...group, items: matchedItems };
      })
      .filter((group) => group.items.length > 0);
  }, [activeTab, trimmedQuery]);

  const hasResults = filteredArticles.length > 0 || filteredGroups.length > 0;

  return (
    <div className="ds-page ds-res-page">
      <PageHero
        kicker="Knowledge & Navigation Hub"
        title="Resources"
        subtitle={`Explore the ${SITE_CONFIG.shortBrandName} Blog & Learning Journal, browse all important website pages, access student and partner tools, and find support in one organized place.`}
        bgImage={SITE_CONFIG.assets.longTermWisdomArt}
      />

      {/* Sticky-safe Filter & Search Toolbar */}
      <section className="section-pad ds-res-content" aria-label="Resources directory">
        <div className="container">
          <div className="ds-res-toolbar">
            <div className="ds-res-tabs" role="tablist" aria-label="Filter resources by section">
              {FILTER_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  className={`ds-res-tab${activeTab === tab.id ? ' is-active' : ''}`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="ds-res-search-wrap">
              <Search size={16} className="ds-res-search-icon" aria-hidden="true" />
              <input
                type="search"
                className="ds-res-search-input"
                placeholder="Search pages, blog, guides..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search resources and blog articles"
              />
              {query && (
                <button
                  type="button"
                  className="ds-res-search-clear"
                  aria-label="Clear search"
                  onClick={() => setQuery('')}
                >
                  <X size={15} aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {!hasResults && (
            <div className="ds-res-empty">
              <FileText size={26} aria-hidden="true" />
              <h3>No matching resources found</h3>
              <p>Try clearing your search term or switching back to All Resources.</p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setQuery('');
                  setActiveTab('all');
                }}
              >
                Reset Filters
              </button>
            </div>
          )}

          {/* Blog & Learning Journal Showcase */}
          {filteredArticles.length > 0 && (
            <section
              className="ds-res-section"
              aria-labelledby="res-blog-heading"
            >
              <div className="ds-res-section-head">
                <div>
                  <div className="ds-res-section-kicker">
                    <BookOpen size={15} aria-hidden="true" />
                    <span>Featured Journal</span>
                  </div>
                  <h2 className="ds-res-section-title" id="res-blog-heading">
                    Blog &amp; Learning Journal
                  </h2>
                  <p className="ds-res-section-lead">
                    Educational guides on Angel Reiki, Angel Nitika, switch words, kitchen remedies, and preparing for live sessions.
                  </p>
                </div>
                <a
                  href="/blog"
                  onClick={makeNavHandler(onNavigate, '/blog')}
                  className="btn btn-outline-dark ds-res-section-cta"
                >
                  <span>Visit Full Blog</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </a>
              </div>

              <div className="ds-res-blog-grid">
                {filteredArticles.map((article, idx) => (
                  <Reveal key={article.slug} delayMs={idx * 45}>
                    <article className="ds-res-blog-card">
                      <a
                        href={`/blog/${article.slug}`}
                        onClick={makeNavHandler(onNavigate, `/blog/${article.slug}`)}
                        className="ds-res-blog-media"
                        aria-label={`Read article: ${article.title}`}
                      >
                        <img
                          src={article.image}
                          alt={article.imageAlt}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="ds-res-blog-img"
                        />
                      </a>
                      <div className="ds-res-blog-body">
                        <p className="ds-res-meta-line">
                          <span>{article.category}</span>
                          <span aria-hidden="true">&middot;</span>
                          <span>{article.readTime}</span>
                        </p>
                        <h3 className="ds-res-blog-title">
                          <a
                            href={`/blog/${article.slug}`}
                            onClick={makeNavHandler(onNavigate, `/blog/${article.slug}`)}
                          >
                            {article.title}
                          </a>
                        </h3>
                        <p className="ds-res-blog-excerpt">{article.excerpt}</p>
                        <a
                          href={`/blog/${article.slug}`}
                          onClick={makeNavHandler(onNavigate, `/blog/${article.slug}`)}
                          className="ds-res-card-link"
                        >
                          <span>Read Article</span>
                          <ArrowRight size={14} aria-hidden="true" />
                        </a>
                      </div>
                    </article>
                  </Reveal>
                ))}
              </div>
            </section>
          )}

          {/* Flagship Program Shortcuts when viewing All or Programs */}
          {(activeTab === 'all' || activeTab === 'learn') && !trimmedQuery && (
            <section className="ds-res-quickbar" aria-label="Flagship program pages">
              <span className="ds-res-quickbar-label">Flagship Pages</span>
              <div className="ds-res-quickbar-links">
                {PROGRAMS.map((prog) => (
                  <a
                    key={prog.slug}
                    href={`/programs/${prog.slug}`}
                    onClick={makeNavHandler(onNavigate, `/programs/${prog.slug}`)}
                    className="ds-res-quicklink"
                  >
                    <span>{prog.shortTitle}</span>
                    <ArrowRight size={13} aria-hidden="true" />
                  </a>
                ))}
              </div>
            </section>
          )}

          {/* Directory Sections */}
          {filteredGroups.map((group) => {
            const Icon = group.icon;
            return (
              <section
                key={group.id}
                className="ds-res-section"
                aria-labelledby={`res-group-${group.id}`}
              >
                <div className="ds-res-section-head">
                  <div>
                    <div className="ds-res-section-kicker">
                      <Icon size={15} aria-hidden="true" />
                      <span className="tabular-nums">{group.index}. Directory</span>
                    </div>
                    <h2 className="ds-res-section-title" id={`res-group-${group.id}`}>
                      {group.title}
                    </h2>
                    <p className="ds-res-section-lead">{group.subtitle}</p>
                  </div>
                </div>

                <div className="ds-res-links-grid">
                  {group.items.map((item) => (
                    <a
                      key={item.path}
                      href={item.path}
                      onClick={makeNavHandler(onNavigate, item.path)}
                      className="ds-res-link-card"
                    >
                      <div className="ds-res-link-top">
                        <span className="ds-res-link-meta">{item.meta}</span>
                        <ArrowRight size={15} className="ds-res-link-arrow" aria-hidden="true" />
                      </div>
                      <h3 className="ds-res-link-title">{item.title}</h3>
                      <p className="ds-res-link-desc">{item.description}</p>
                    </a>
                  ))}
                </div>
              </section>
            );
          })}

          {/* Bottom Support Banner */}
          <Reveal>
            <div className="ds-res-help-band">
              <div className="ds-res-help-copy">
                <HelpCircle size={22} className="ds-res-help-icon" aria-hidden="true" />
                <div>
                  <h2 className="ds-res-help-title">Looking for something specific?</h2>
                  <p className="ds-res-help-desc">
                    Browse our Help Center FAQs or reach out directly to our team in Delhi for batch guidance and support.
                  </p>
                </div>
              </div>
              <div className="ds-res-help-actions">
                <a
                  href="/help-center"
                  onClick={makeNavHandler(onNavigate, '/help-center')}
                  className="btn btn-outline-dark"
                >
                  Open Help Center
                </a>
                <a
                  href="/contact"
                  onClick={makeNavHandler(onNavigate, '/contact')}
                  className="btn btn-primary"
                >
                  <span>Contact Support</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
};
