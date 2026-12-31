import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  ChevronDown,
  CreditCard,
  ExternalLink,
  FileText,
  GraduationCap,
  HelpCircle,
  LifeBuoy,
  Mail,
  MessageCircle,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { getWhatsAppEnquiryUrl, SITE_CONFIG } from '../config/siteConfig';
import {
  makeNavHandler,
  PageHero,
  Reveal,
  type NavigateFn,
} from '../components/SharedUI';

interface HelpCenterPageProps {
  onNavigate: NavigateFn;
}

type HelpCategoryId =
  | 'all'
  | 'getting-started'
  | 'workshops'
  | 'digital-guides'
  | 'payments'
  | 'portal'
  | 'certificates';

interface HelpTopic {
  id: Exclude<HelpCategoryId, 'all'>;
  title: string;
  description: string;
  icon: React.FC<{ size?: number; strokeWidth?: number; 'aria-hidden'?: boolean }>;
}

interface HelpFaq {
  id: string;
  category: Exclude<HelpCategoryId, 'all'>;
  categoryLabel: string;
  question: string;
  answer: string;
  actionLabel?: string;
  actionPath?: string;
}

const HELP_TOPICS: HelpTopic[] = [
  {
    id: 'getting-started',
    title: 'Getting Started',
    description: 'Choosing between masterclasses, workshops, and learning paths.',
    icon: BookOpen,
  },
  {
    id: 'workshops',
    title: 'Live Workshops',
    description: 'Batch timings, online joining details, and preparation tips.',
    icon: Calendar,
  },
  {
    id: 'digital-guides',
    title: 'Digital Guides',
    description: 'Instant PDF delivery, downloads, and inbox troubleshooting.',
    icon: FileText,
  },
  {
    id: 'payments',
    title: 'Payments & Refunds',
    description: 'Razorpay checkout, UPI/cards, duplicates, and refund rules.',
    icon: CreditCard,
  },
  {
    id: 'portal',
    title: 'Student Portal',
    description: 'Signing in, accessing self-paced courses, and progress tracking.',
    icon: GraduationCap,
  },
  {
    id: 'certificates',
    title: 'Certificates & Policies',
    description: 'Certificate verification, community rules, and privacy standards.',
    icon: Award,
  },
];

const HELP_FAQS: HelpFaq[] = [
  {
    id: 'start-choose-program',
    category: 'getting-started',
    categoryLabel: 'Getting Started',
    question: 'Where should a beginner start at DivyaShakti?',
    answer:
      'If you are new to occult sciences, a 1-day masterclass like Angel Nitika Activation or one of our concise ₹99 digital remedy guides is a gentle starting point. For deeper guided study, explore our 3–7 day live workshops such as the Angel Reiki Healing Program.',
    actionLabel: 'Compare All Offerings',
    actionPath: '/offerings',
  },
  {
    id: 'start-prerequisites',
    category: 'getting-started',
    categoryLabel: 'Getting Started',
    question: 'Do I need any prior experience before joining a program?',
    answer:
      'No prior experience is required for our foundational programs and digital guides. Each course introduces core principles, terminology, and guided practices step by step so both beginners and returning seekers can follow comfortably.',
    actionLabel: 'Explore Programs',
    actionPath: '/programs',
  },
  {
    id: 'ws-how-join',
    category: 'workshops',
    categoryLabel: 'Live Workshops',
    question: 'How are live workshops conducted and how do I join?',
    answer:
      'Live workshops and masterclasses are conducted online in interactive mentor-led sessions. Once your registration is confirmed, batch dates, session timings, and joining instructions are shared with you ahead of the session.',
    actionLabel: 'View Live Workshops',
    actionPath: '/live-workshops',
  },
  {
    id: 'ws-schedule-request',
    category: 'workshops',
    categoryLabel: 'Live Workshops',
    question: 'What if the current batch timing does not work for me?',
    answer:
      'You can request upcoming batch schedules directly from any workshop or program page, or send us a message on the Contact page with your preferred time slot and modality.',
    actionLabel: 'Request Batch Schedule',
    actionPath: '/contact',
  },
  {
    id: 'ws-prepare',
    category: 'workshops',
    categoryLabel: 'Live Workshops',
    question: 'How should I prepare for a live online session?',
    answer:
      'Choose a quiet space with a stable internet connection, keep a dedicated notebook and pen ready for notes and invocations, and join a few minutes early with non-essential notifications muted.',
    actionLabel: 'Read Preparation Guide',
    actionPath: '/blog/preparing-for-a-live-online-workshop',
  },
  {
    id: 'dp-delivery',
    category: 'digital-guides',
    categoryLabel: 'Digital Guides',
    question: 'How do I receive my ₹99 digital remedy PDF guide?',
    answer:
      'After payment is verified at checkout, your digital PDF guide is delivered automatically to the email address you provided. You can buy a single guide via Express Checkout or bundle multiple guides in your cart.',
    actionLabel: 'Browse Digital Guides',
    actionPath: '/digital-products',
  },
  {
    id: 'dp-missing-email',
    category: 'digital-guides',
    categoryLabel: 'Digital Guides',
    question: 'I completed payment but cannot find my PDF email. What should I do?',
    answer:
      'First check your Spam, Junk, or Promotions folder and search for "DivyaShakti". If it still has not arrived after a few minutes, reach out through our Contact page with your payment ID and email address so our team can resend it promptly.',
    actionLabel: 'Contact Support',
    actionPath: '/contact',
  },
  {
    id: 'dp-device-access',
    category: 'digital-guides',
    categoryLabel: 'Digital Guides',
    question: 'Can I read the digital guides on my phone, tablet, or laptop?',
    answer:
      'Yes. All remedy guides are delivered as standard PDF files that open smoothly on smartphones, tablets, and desktop computers for personal reading and reference.',
  },
  {
    id: 'pay-methods',
    category: 'payments',
    categoryLabel: 'Payments & Refunds',
    question: 'Which payment methods are accepted at checkout?',
    answer:
      'Checkout is processed securely through Razorpay and supports UPI, debit and credit cards, NetBanking, and popular Indian wallets. Prices are listed in INR (₹).',
    actionLabel: 'View Digital Store',
    actionPath: '/digital-products',
  },
  {
    id: 'pay-duplicate',
    category: 'payments',
    categoryLabel: 'Payments & Refunds',
    question: 'What happens if I am charged twice or face a failed payment?',
    answer:
      'If an amount is debited for an incomplete transaction, banks typically reverse it automatically. For duplicate successful payments, contact us with both payment reference IDs so we can review and reconcile it under our Refund Policy.',
    actionLabel: 'Read Refund Policy',
    actionPath: '/refund-policy',
  },
  {
    id: 'pay-refunds',
    category: 'payments',
    categoryLabel: 'Payments & Refunds',
    question: 'What is the refund policy for digital guides and live workshops?',
    answer:
      'Because digital PDF guides are delivered immediately after purchase, they are generally non-refundable once delivered. Please review the full enrollment, transfer, and reconciliation terms in our Refund Policy before completing an order.',
    actionLabel: 'View Refund Policy',
    actionPath: '/refund-policy',
  },
  {
    id: 'portal-login',
    category: 'portal',
    categoryLabel: 'Student Portal',
    question: 'How do I access my Student Portal and enrolled courses?',
    answer:
      'Sign in with your registered email and password from the Login page. Once inside the dashboard, you can view enrolled courses, track lesson completion, take quizzes, and check earned certificates.',
    actionLabel: 'Go to Student Login',
    actionPath: '/login',
  },
  {
    id: 'portal-password',
    category: 'portal',
    categoryLabel: 'Student Portal',
    question: 'I forgot my password or cannot sign into the portal. How do I reset it?',
    answer:
      'Use the "Forgot password" option on the Sign In screen to request a password reset, or contact our support team if you need help locating the email address used for your account.',
    actionLabel: 'Reset Password',
    actionPath: '/auth?mode=forgot',
  },
  {
    id: 'cert-verify',
    category: 'certificates',
    categoryLabel: 'Certificates & Policies',
    question: 'How can I verify a DivyaShakti certificate ID?',
    answer:
      'Visit our public Verify Certificate page and enter the certificate ID printed on your document to check its authenticity and completion details.',
    actionLabel: 'Verify a Certificate',
    actionPath: '/verify-certificate',
  },
  {
    id: 'cert-rules-grievance',
    category: 'certificates',
    categoryLabel: 'Certificates & Policies',
    question: 'Where can I review community rules or submit a formal concern?',
    answer:
      'You can read session etiquette, privacy, and intellectual property guidelines on our Community Rules page. For unresolved service or enrollment concerns, submit a ticket through the Grievances page for transparent review.',
    actionLabel: 'Submit a Grievance',
    actionPath: '/grievances',
  },
];

export const HelpCenterPage: React.FC<HelpCenterPageProps> = ({ onNavigate }) => {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<HelpCategoryId>('all');
  const [openFaqId, setOpenFaqId] = useState<string | null>(HELP_FAQS[0].id);

  const whatsappUrl = getWhatsAppEnquiryUrl('Help Center Support');

  const filteredFaqs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return HELP_FAQS.filter((faq) => {
      if (selectedCategory !== 'all' && faq.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        faq.question.toLowerCase().includes(q) ||
        faq.answer.toLowerCase().includes(q) ||
        faq.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [query, selectedCategory]);

  const hasActiveFilters = query.trim() !== '' || selectedCategory !== 'all';

  const resetFilters = () => {
    setQuery('');
    setSelectedCategory('all');
  };

  const handleSelectTopic = (categoryId: Exclude<HelpCategoryId, 'all'>) => {
    setSelectedCategory(categoryId);
    setQuery('');
    const firstMatch = HELP_FAQS.find((f) => f.category === categoryId);
    if (firstMatch) setOpenFaqId(firstMatch.id);
    window.setTimeout(() => {
      const target = document.getElementById('help-faq-section');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 40);
  };

  return (
    <div className="ds-page">
      <PageHero
        kicker="Support & Guidance"
        title="Help Center"
        subtitle="Find clear answers about live workshops, digital remedy guides, payments, student portal access, and certificate verification."
        bgImage={SITE_CONFIG.assets.offerCelestialArt}
      />

      {/* Browse by Topic */}
      <section className="section-pad" aria-labelledby="help-topics-heading">
        <div className="container">
          <Reveal className="section-header-center">
            <span className="section-kicker">Browse Topics</span>
            <h2 className="section-title" id="help-topics-heading">
              How Can We Help You Today?
            </h2>
            <p className="section-lead">
              Select a category below to jump straight to relevant guides and answers.
            </p>
          </Reveal>

          <div className="ds-help-topics-grid">
            {HELP_TOPICS.map((topic, idx) => {
              const Icon = topic.icon;
              const isActive = selectedCategory === topic.id;
              return (
                <Reveal key={topic.id} delayMs={idx * 50}>
                  <button
                    type="button"
                    className={`ds-info-card ds-help-topic-card${isActive ? ' is-active' : ''}`}
                    onClick={() => handleSelectTopic(topic.id)}
                    aria-pressed={isActive}
                  >
                    <span className="ds-help-topic-icon" aria-hidden="true">
                      <Icon size={20} strokeWidth={1.9} />
                    </span>
                    <span className="ds-help-topic-content">
                      <strong className="ds-card-title">{topic.title}</strong>
                      <span className="ds-card-desc">{topic.description}</span>
                    </span>
                  </button>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Searchable FAQ Accordion */}
      <section
        className="section-pad ds-section-alt"
        id="help-faq-section"
        aria-labelledby="help-faq-heading"
      >
        <div className="container">
          <div className="ds-help-faq-wrap">
            <Reveal className="section-header-center">
              <span className="section-kicker">Frequently Asked Questions</span>
              <h2 className="section-title" id="help-faq-heading">
                Quick Answers
              </h2>
              <p className="section-lead">
                Search by keyword or filter by topic to resolve your question quickly.
              </p>
            </Reveal>

            <div className="ds-filter-bar" role="region" aria-label="Search and filter help articles">
              <div className="ds-search-wrap">
                <Search size={17} className="ds-search-icon" aria-hidden="true" />
                <input
                  type="search"
                  className="form-input ds-search-input"
                  placeholder="Search questions (e.g., PDF email, refund, certificate)..."
                  aria-label="Search help center questions"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>

              <div className="ds-filter-selects">
                <select
                  className="form-select ds-filter-select"
                  aria-label="Filter questions by topic"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value as HelpCategoryId)}
                >
                  <option value="all">All Topics</option>
                  {HELP_TOPICS.map((topic) => (
                    <option key={topic.id} value={topic.id}>
                      {topic.title}
                    </option>
                  ))}
                </select>
              </div>

              {hasActiveFilters && (
                <button type="button" className="ds-reset-btn" onClick={resetFilters}>
                  <X size={14} aria-hidden="true" />
                  <span>Clear filters</span>
                </button>
              )}
            </div>

            <div className="ds-results-meta">
              <span>
                Showing <strong className="tabular-nums">{filteredFaqs.length}</strong> of{' '}
                <strong className="tabular-nums">{HELP_FAQS.length}</strong> answers
              </span>
            </div>

            {filteredFaqs.length > 0 ? (
              <div className="ds-faq-stack">
                {filteredFaqs.map((faq) => {
                  const isOpen = openFaqId === faq.id;
                  return (
                    <div key={faq.id} className="faq-item">
                      <button
                        type="button"
                        className="faq-question"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                      >
                        <span className="ds-help-faq-qtext">
                          <small className="ds-help-faq-cat">{faq.categoryLabel}</small>
                          <span>{faq.question}</span>
                        </span>
                        <span className="faq-icon" aria-hidden="true">
                          <ChevronDown size={16} strokeWidth={2.2} />
                        </span>
                      </button>
                      {isOpen && (
                        <div className="faq-answer">
                          <p>{faq.answer}</p>
                          {faq.actionLabel && faq.actionPath && (
                            <a
                              href={faq.actionPath}
                              onClick={makeNavHandler(onNavigate, faq.actionPath)}
                              className="ds-help-faq-link"
                            >
                              <span>{faq.actionLabel}</span>
                              <ArrowRight size={14} aria-hidden="true" />
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="ds-empty-state">
                <HelpCircle size={28} aria-hidden="true" />
                <h3>No matching answers found.</h3>
                <p>Try a simpler keyword or reach out directly to our support team.</p>
                <div className="ds-help-empty-actions">
                  <button type="button" className="btn btn-outline-dark" onClick={resetFilters}>
                    Show All Answers
                  </button>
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
            )}
          </div>
        </div>
      </section>

      {/* Self-Service Tools */}
      <section className="section-pad" aria-labelledby="help-tools-heading">
        <div className="container">
          <Reveal className="section-header-center">
            <span className="section-kicker">Quick Links</span>
            <h2 className="section-title" id="help-tools-heading">
              Self-Service Resources
            </h2>
            <p className="section-lead">
              Access important tools, policies, and your learning account directly.
            </p>
          </Reveal>

          <div className="ds-three-col-grid">
            <Reveal delayMs={0}>
              <article className="ds-info-card ds-help-resource-card">
                <span className="ds-help-topic-icon" aria-hidden="true">
                  <ShieldCheck size={20} strokeWidth={1.9} />
                </span>
                <h3 className="ds-card-title">Verify a Certificate</h3>
                <p className="ds-card-desc">
                  Confirm the authenticity and completion details of any DivyaShakti certificate ID.
                </p>
                <a
                  href="/verify-certificate"
                  onClick={makeNavHandler(onNavigate, '/verify-certificate')}
                  className="ds-help-resource-link"
                >
                  <span>Open Verifier</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </a>
              </article>
            </Reveal>

            <Reveal delayMs={60}>
              <article className="ds-info-card ds-help-resource-card">
                <span className="ds-help-topic-icon" aria-hidden="true">
                  <GraduationCap size={20} strokeWidth={1.9} />
                </span>
                <h3 className="ds-card-title">Student Portal</h3>
                <p className="ds-card-desc">
                  Sign in to view enrolled courses, quizzes, learning progress, and certificates.
                </p>
                <a
                  href="/dashboard"
                  onClick={makeNavHandler(onNavigate, '/dashboard')}
                  className="ds-help-resource-link"
                >
                  <span>Open Portal</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </a>
              </article>
            </Reveal>

            <Reveal delayMs={120}>
              <article className="ds-info-card ds-help-resource-card">
                <span className="ds-help-topic-icon" aria-hidden="true">
                  <LifeBuoy size={20} strokeWidth={1.9} />
                </span>
                <h3 className="ds-card-title">Policies &amp; Grievances</h3>
                <p className="ds-card-desc">
                  Review our Refund Policy, Community Rules, or submit a formal grievance for review.
                </p>
                <a
                  href="/grievances"
                  onClick={makeNavHandler(onNavigate, '/grievances')}
                  className="ds-help-resource-link"
                >
                  <span>Visit Grievances</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </a>
              </article>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Still Need Help CTA */}
      <section className="section-pad ds-section-alt" aria-labelledby="help-contact-heading">
        <div className="container">
          <div className="ds-help-cta-box">
            <div>
              <span className="section-kicker">Direct Support</span>
              <h2 className="section-title ds-help-cta-title" id="help-contact-heading">
                Still Need Help?
              </h2>
              <p className="ds-help-cta-desc">
                Our support team at {SITE_CONFIG.brandName} is happy to assist with upcoming batch
                schedules, order delivery, or general guidance.
              </p>
            </div>

            <div className="ds-help-cta-actions">
              <a
                href="/contact"
                onClick={makeNavHandler(onNavigate, '/contact')}
                className="btn btn-primary"
              >
                <span>Contact Us</span>
                <ArrowRight size={15} aria-hidden="true" />
              </a>

              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline-dark"
                >
                  <MessageCircle size={15} aria-hidden="true" />
                  <span>WhatsApp Support</span>
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
              )}

              {SITE_CONFIG.integrations.supportEmail && (
                <a
                  href={`mailto:${SITE_CONFIG.integrations.supportEmail}`}
                  className="btn btn-outline-dark"
                >
                  <Mail size={15} aria-hidden="true" />
                  <span>Email Support</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
