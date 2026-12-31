import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Headphones,
  Loader2,
  MessageCircle,
  Sparkles,
  Users,
  Video,
  Wallet,
} from 'lucide-react';
const instructorHeroImg = '/src/assets/images/hero_instructor_cutout.png';
import { getWhatsAppEnquiryUrl, SITE_CONFIG } from '../config/siteConfig';
import { MODALITY_CATEGORIES } from '../data/siteData';
import { normalizeIndianPhone, submitEnquiry } from '../utils/enquiry';
import { BrandImage, makeNavHandler, type NavigateFn } from '../components/SharedUI';

interface BecomeInstructorPageProps {
  onNavigate: NavigateFn;
}

const REASONS = [
  {
    icon: Wallet,
    title: 'Share & Monetize Your Expertise',
    description:
      'Launch live masterclasses, multi-day workshops, or self-paced LMS courses that reach sincere learners across 100+ countries.',
  },
  {
    icon: Video,
    title: 'Built-In Live Classroom & LMS',
    description:
      'Deliver interactive live sessions, structured recordings, quizzes, and verifiable completion certificates inside the DivyaShakti platform.',
  },
  {
    icon: Users,
    title: 'You Focus on Teaching, We Handle the Rest',
    description:
      'Guide your learners with authenticity while our team manages marketing, enrollments, payments, CRM, operations, design, and learner support.',
  },
];

const IMPACT_STATS = [
  { value: '100+', label: 'Countries Reached' },
  { value: '100+', label: 'Occult Modalities' },
  { value: '100%', label: 'Live Online Delivery' },
  { value: 'ISO 9001:2015', label: 'Quality Standard' },
  { value: '4 Formats', label: 'Masterclasses to PDFs' },
];

const BEGIN_STEPS = [
  {
    id: 'get-started',
    step: '01',
    tab: 'Get Started',
    title: 'Click on "Get Started"',
    description:
      'Begin your journey with DivyaShakti by opening the application form below. Share your contact information and preferred way for our onboarding team to reach you.',
  },
  {
    id: 'select-category',
    step: '02',
    tab: 'Select Category',
    title: 'Select Your Teaching Category',
    description:
      'Choose the occult modality or spiritual discipline you specialise in, from Angelic and Healing modalities to Vedic traditions, Divination, and practical remedies.',
  },
  {
    id: 'provide-details',
    step: '03',
    tab: 'Provide Details',
    title: 'Share Your Experience & Format',
    description:
      'Tell us the topic you want to teach, whether you prefer a 1-day masterclass, multi-day workshop, recorded LMS course, or PDF guide, and link your social profile or portfolio.',
  },
  {
    id: 'connect',
    step: '04',
    tab: 'We Will Connect You',
    title: 'Our Onboarding Team Reaches Out',
    description:
      'We review every instructor profile carefully for authenticity and clarity. Expect a personal call or message within 5–7 working days to plan your curriculum and launch date.',
  },
];

const TEACHING_FORMATS = [
  '1-Day Live Masterclass',
  '3–7 Day Live Workshop',
  'Self-Paced Recorded LMS Course',
  'Digital Remedy Guide (PDF)',
  'Open to Discussion',
];

export const BecomeInstructorPage: React.FC<BecomeInstructorPageProps> = ({
  onNavigate,
}) => {
  const [activeStepId, setActiveStepId] = useState<string>(BEGIN_STEPS[0].id);

  // Application form state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [topic, setTopic] = useState('');
  const [format, setFormat] = useState(TEACHING_FORMATS[0]);
  const [socialLink, setSocialLink] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedName, setSubmittedName] = useState<string | null>(null);

  const activeStep =
    BEGIN_STEPS.find((item) => item.id === activeStepId) || BEGIN_STEPS[0];
  const whatsappUrl = getWhatsAppEnquiryUrl('becoming an instructor at DivyaShakti');

  const scrollToForm = () => {
    const el = document.getElementById('instructor-apply');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.setTimeout(() => {
        document.getElementById('inst-full-name')?.focus({ preventScroll: true });
      }, 600);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const digitsOnly = mobile.replace(/\D+/g, '');
    const normalizedPhone = normalizeIndianPhone(digitsOnly);

    if (trimmedName.length < 2) {
      setError('Please enter your full name.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (
      !/^[6-9]\d{9}$/.test(normalizedPhone) &&
      (digitsOnly.length < 8 || digitsOnly.length > 15)
    ) {
      setError('Please enter a valid mobile number.');
      return;
    }

    if (!topic) {
      setError('Please select the topic you want to teach.');
      return;
    }

    const messageParts = [
      `Instructor Application`,
      `Topic: ${topic}`,
      `Preferred Format: ${format}`,
      socialLink.trim() ? `Social / Portfolio: ${socialLink.trim()}` : '',
      notes.trim() ? `Details: ${notes.trim()}` : '',
    ]
      .filter(Boolean)
      .join(' | ');

    setSubmitting(true);
    const result = await submitEnquiry({
      submissionType: 'contact',
      fullName: trimmedName,
      email: trimmedEmail,
      phone: /^[6-9]\d{9}$/.test(normalizedPhone) ? normalizedPhone : digitsOnly,
      program: `Instructor Application: ${topic}`,
      message: messageParts,
      source: 'become-instructor-page',
    });
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error || 'Could not submit your application. Please try again.');
      return;
    }

    setSubmittedName(trimmedName);
    setFullName('');
    setEmail('');
    setMobile('');
    setTopic('');
    setFormat(TEACHING_FORMATS[0]);
    setSocialLink('');
    setNotes('');
  };

  return (
    <div className="ds-page ds-inst-page">
      {/* 1. Hero Section */}
      <section className="ds-inst-hero" aria-labelledby="inst-hero-title">
        <div className="container">
          <div className="ds-inst-hero-grid">
            <div className="ds-inst-hero-copy">
              <span className="section-kicker">Teach With DivyaShakti</span>
              <h1 className="ds-inst-hero-title" id="inst-hero-title">
                Come teach with us
              </h1>
              <p className="ds-inst-hero-lead">
                Become an instructor and change lives - including your own. Share rare, authentic occult sciences with eager learners across 100+ countries.
              </p>
              <div className="ds-inst-hero-actions">
                <button
                  type="button"
                  className="btn btn-primary btn-lg"
                  onClick={scrollToForm}
                >
                  <span>Get started</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
                <a
                  href="/courses"
                  onClick={makeNavHandler(onNavigate, '/courses')}
                  className="btn btn-outline-dark btn-lg"
                >
                  <span>Explore Existing Courses</span>
                </a>
              </div>
            </div>

            <div className="ds-inst-hero-media">
              <div className="ds-hero-cutout-wrap ds-inst-hero-cutout">
                <BrandImage
                  src={instructorHeroImg}
                  alt="Warm Indian spiritual sciences mentor welcoming aspiring instructors"
                  className="ds-hero-cutout-img"
                  objectPosition="center bottom"
                  loading="eager"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. So Many Reasons to Start */}
      <section className="section-pad ds-section-alt" aria-labelledby="inst-reasons-heading">
        <div className="container">
          <div className="section-header-center">
            <span className="section-kicker">Why Teach Here</span>
            <h2 className="section-title" id="inst-reasons-heading">
              So many reasons to start
            </h2>
          </div>

          <div className="ds-inst-reasons-grid">
            {REASONS.map((item) => {
              const Icon = item.icon;
              return (
                <article key={item.title} className="ds-inst-reason-card">
                  <span className="ds-inst-reason-icon" aria-hidden="true">
                    <Icon size={24} strokeWidth={1.8} />
                  </span>
                  <h3 className="ds-inst-reason-title">{item.title}</h3>
                  <p className="ds-inst-reason-desc">{item.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Creating Impact Around the World */}
      <section className="ds-inst-impact" aria-labelledby="inst-impact-heading">
        <div className="container">
          <h2 className="ds-inst-impact-title" id="inst-impact-heading">
            Creating impact around the world
          </h2>
          <dl className="ds-inst-impact-grid">
            {IMPACT_STATS.map((stat) => (
              <div key={stat.label} className="ds-inst-impact-item">
                <dd className="tabular-nums">{stat.value}</dd>
                <dt>{stat.label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 4. How to Begin? (4-Step Interactive Tabs) */}
      <section className="section-pad" aria-labelledby="inst-begin-heading">
        <div className="container ds-inst-begin-wrap">
          <div className="section-header-center">
            <span className="section-kicker">Onboarding Journey</span>
            <h2 className="section-title" id="inst-begin-heading">
              How to begin?
            </h2>
          </div>

          <div
            className="ds-inst-tabs"
            role="tablist"
            aria-label="Steps to become an instructor"
          >
            {BEGIN_STEPS.map((step) => {
              const isActive = step.id === activeStep.id;
              return (
                <button
                  key={step.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`ds-inst-tab${isActive ? ' is-active' : ''}`}
                  onClick={() => setActiveStepId(step.id)}
                >
                  <span className="ds-inst-tab-num tabular-nums">{step.step}.</span>
                  <span>{step.tab}</span>
                </button>
              );
            })}
          </div>

          <div className="ds-inst-step-panel" role="tabpanel">
            <div className="ds-inst-step-content">
              <span className="ds-inst-step-label tabular-nums">
                Step {activeStep.step} of 04
              </span>
              <h3 className="ds-inst-step-title">{activeStep.title}</h3>
              <p className="ds-inst-step-desc">{activeStep.description}</p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={scrollToForm}
              >
                <span>Open Application Form</span>
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            </div>
            <div className="ds-inst-step-visual" aria-hidden="true">
              <Compass size={56} strokeWidth={1.3} className="ds-inst-step-icon" />
              <span className="ds-inst-step-watermark-num tabular-nums">
                {activeStep.step}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 5. You Won't Have to Do It Alone (Support Callout) */}
      <section className="section-pad ds-section-alt" aria-labelledby="inst-support-heading">
        <div className="container">
          <div className="ds-inst-support-card">
            <span className="ds-inst-support-icon" aria-hidden="true">
              <Headphones size={28} strokeWidth={1.7} />
            </span>
            <div className="ds-inst-support-copy">
              <h2 className="ds-inst-support-title" id="inst-support-heading">
                You won&apos;t have to do it alone
              </h2>
              <p className="ds-inst-support-desc">
                Our Instructor Support Team is here to address your questions at every step. After you apply, our onboarding team reviews your profile and reaches out within <strong>5–7 working days</strong>.
              </p>
            </div>
            <div className="ds-inst-support-actions">
              {whatsappUrl ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                >
                  <MessageCircle size={16} aria-hidden="true" />
                  <span>Chat on WhatsApp</span>
                </a>
              ) : (
                <a
                  href="/contact"
                  onClick={makeNavHandler(onNavigate, '/contact')}
                  className="btn btn-primary"
                >
                  <span>Contact Our Team</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Become an Instructor Today - Application Form */}
      <section
        id="instructor-apply"
        className="section-pad ds-anchor-target"
        aria-labelledby="inst-form-heading"
      >
        <div className="container ds-inst-form-grid">
          <div className="ds-inst-form-intro">
            <span className="section-kicker">Instructor Application</span>
            <h2 className="section-title ds-left-title" id="inst-form-heading">
              Become an instructor today
            </h2>
            <p className="ds-prose">
              Join {SITE_CONFIG.brandName} and bring authentic, structured occult science education to dedicated learners around the world.
            </p>
            <ul className="ds-inst-perks">
              <li>
                <Sparkles size={16} aria-hidden="true" />
                <span>Reach curious seekers across 100+ countries</span>
              </li>
              <li>
                <Sparkles size={16} aria-hidden="true" />
                <span>Dedicated marketing, payment &amp; learner support</span>
              </li>
              <li>
                <Sparkles size={16} aria-hidden="true" />
                <span>Verifiable completion certificates for your cohorts</span>
              </li>
            </ul>
          </div>

          <div className="ds-inst-form-card">
            <h3 className="ds-inst-form-card-title">Please enter your details</h3>

            {submittedName ? (
              <div className="ds-inst-success" role="status" aria-live="polite">
                <CheckCircle2 size={38} className="ds-inst-success-icon" aria-hidden="true" />
                <h4>Application Received</h4>
                <p>
                  Thank you, <strong>{submittedName}</strong>. Our Instructor Onboarding Team will review your profile and connect with you within 5–7 working days.
                </p>
                <button
                  type="button"
                  className="btn btn-outline-dark"
                  onClick={() => setSubmittedName(null)}
                >
                  Submit Another Application
                </button>
              </div>
            ) : (
              <form className="ds-inst-form" onSubmit={handleSubmit} noValidate>
                <div className="ds-inst-field">
                  <label htmlFor="inst-full-name">
                    Full Name <span className="ds-inst-req">*</span>
                  </label>
                  <input
                    id="inst-full-name"
                    type="text"
                    placeholder="Enter your name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    autoComplete="name"
                    required
                  />
                </div>

                <div className="ds-inst-row-2">
                  <div className="ds-inst-field">
                    <label htmlFor="inst-email">
                      Email <span className="ds-inst-req">*</span>
                    </label>
                    <input
                      id="inst-email"
                      type="email"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      autoComplete="email"
                      required
                    />
                  </div>
                  <div className="ds-inst-field">
                    <label htmlFor="inst-mobile">
                      Mobile Number <span className="ds-inst-req">*</span>
                    </label>
                    <input
                      id="inst-mobile"
                      type="tel"
                      inputMode="tel"
                      placeholder="Enter your mobile number"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      autoComplete="tel"
                      required
                    />
                  </div>
                </div>

                <div className="ds-inst-row-2">
                  <div className="ds-inst-field">
                    <label htmlFor="inst-topic">
                      Topic you want to teach <span className="ds-inst-req">*</span>
                    </label>
                    <select
                      id="inst-topic"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      required
                    >
                      <option value="">Select topic of your choice</option>
                      {MODALITY_CATEGORIES.map((cat) => (
                        <option key={cat.id} value={cat.title}>
                          {cat.title}
                        </option>
                      ))}
                      <option value="Other Occult / Spiritual Modality">
                        Other Occult / Spiritual Modality
                      </option>
                    </select>
                  </div>
                  <div className="ds-inst-field">
                    <label htmlFor="inst-format">Preferred Format</label>
                    <select
                      id="inst-format"
                      value={format}
                      onChange={(e) => setFormat(e.target.value)}
                    >
                      {TEACHING_FORMATS.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="ds-inst-field">
                  <label htmlFor="inst-social">Social Media / Portfolio Link</label>
                  <input
                    id="inst-social"
                    type="url"
                    placeholder="Enter your social link (Instagram, YouTube, website)"
                    value={socialLink}
                    onChange={(e) => setSocialLink(e.target.value)}
                  />
                </div>

                <div className="ds-inst-field">
                  <label htmlFor="inst-notes">Brief Background (Optional)</label>
                  <textarea
                    id="inst-notes"
                    rows={3}
                    placeholder="Share your teaching experience, lineage, or proposed program outline..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>

                {error && (
                  <p className="ds-inst-error" role="alert">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="btn btn-primary btn-block ds-inst-submit"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <Loader2 size={16} className="ds-adm-spin" aria-hidden="true" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <span>Register now</span>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* 7. Bottom CTA Strip */}
      <section className="ds-inst-final" aria-labelledby="inst-final-heading">
        <div className="container ds-inst-final-inner">
          <h2 className="ds-inst-final-title" id="inst-final-heading">
            Become an instructor today
          </h2>
          <p className="ds-inst-final-sub">
            Share timeless wisdom and build a global learning community with {SITE_CONFIG.shortBrandName}.
          </p>
          <button
            type="button"
            className="btn btn-primary btn-lg"
            onClick={scrollToForm}
          >
            <span>Get started</span>
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
};
