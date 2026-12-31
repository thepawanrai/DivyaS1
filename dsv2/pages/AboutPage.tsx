import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  ChevronDown,
  Compass,
  ExternalLink,
  MessageSquareQuote,
  ShieldCheck,
  UserCheck,
  Users,
  Video,
} from 'lucide-react';
const aboutHeroImg = '/src/assets/images/about_hero_sanctuary_1798596834010.jpg';
const aboutCertificateImg = '/src/assets/images/about_certificate_showcase_1798596834418.jpg';
const aboutMentorshipImg = '/src/assets/images/about_live_mentorship_1798596833324.jpg';
import { SITE_CONFIG } from '../config/siteConfig';
import { RECOGNITION_LOGOS } from '../config/pressLogos';
import { ABOUT_SECTIONS, MODALITY_CATEGORIES } from '../data/siteData';
import { GlobalPresenceSection } from '../components/GlobalPresenceSection';
import {
  AdmissionFormSection,
  HappyToHelpSection,
} from '../components/HomeAdmissionSections';
import {
  BrandImage,
  makeNavHandler,
  PageHero,
  Reveal,
  type NavigateFn,
} from '../components/SharedUI';

interface AboutPageProps {
  onNavigate: NavigateFn;
}

const HIGHLIGHT_PILLARS = [
  {
    icon: Award,
    title: 'Verified Certificates',
    subtitle: 'Public verification tool',
  },
  {
    icon: Video,
    title: '100% Live Online Classes',
    subtitle: 'Interactive Q&A sessions',
  },
  {
    icon: Compass,
    title: '100+ Occult Modalities',
    subtitle: 'Rare & structured tracks',
  },
  {
    icon: Users,
    title: 'Mentor-Led Guidance',
    subtitle: 'Personal clarity & support',
  },
];

const CERTIFICATE_BENEFITS = [
  '100% live interactive online training across global time zones.',
  'Structured short-term, mid-term, and long-term learning paths.',
  'Dedicated Q&A and doubt-clearing segments inside live batches.',
  'Practical, grounded explanation of authentic spiritual traditions.',
  'Beginner-friendly curriculum - no prior experience required.',
  'Completion certificates verifiable through our public verification tool.',
];

const MENTOR_PROFILES = [
  {
    name: 'Acharya Kavita Menon',
    role: 'Angelic & Energy Healing Faculty',
    focus: 'Leads Angel Reiki Foundations and Money Reiki reflective study tracks inside our LMS.',
    initials: 'KM',
  },
  {
    name: 'Acharya Rohan Kulkarni',
    role: 'Archangel Studies Faculty',
    focus: 'Guides structured exploration of the 15 Archangels, symbolism, and contemplative practice.',
    initials: 'RK',
  },
  {
    name: 'Acharya Meera Deshmukh',
    role: 'Sacred Invocation Faculty',
    focus: 'Teaches Angel Nitika activation studies, intention setting, and mindful abundance practices.',
    initials: 'MD',
  },
];

const TRUST_STANDARDS = [
  {
    icon: UserCheck,
    title: 'Real Learners Only',
    description:
      'Every reflection we publish comes directly from verified participants of our live workshops, courses, or digital guides.',
  },
  {
    icon: ShieldCheck,
    title: 'No Fabricated Ratings',
    description:
      'We keep our reputation grounded in honesty, never inventing synthetic review counts or exaggerated promises.',
  },
  {
    icon: MessageSquareQuote,
    title: 'Shared With Consent',
    description:
      'Learner names and cities appear only with explicit permission, respecting privacy across our global community.',
  },
];

const ABOUT_FAQS = [
  {
    question: 'What is DivyaShakti Occult Sciences all about?',
    answer:
      'DivyaShakti Occult Sciences is a dedicated learning platform based in Noida, India, focused on bringing rare, authentic, and specialised occult modalities into a clear, structured, and modern online learning experience.',
  },
  {
    question: 'What courses and programs do you offer?',
    answer:
      'We offer 1-day masterclasses, 3–7 day specialised workshops, extended learning tracks, self-paced LMS courses, and instant ₹99 PDF remedy guides, covering Angel Nitika, Angel Reiki, Money Reiki, Swar Vigyan, Pendulum Dowsing, switch words, and more.',
  },
  {
    question: 'Are your programs suitable for beginners?',
    answer:
      'Yes. Every program is designed step by step so complete beginners with no prior background can learn comfortably alongside experienced seekers and practitioners.',
  },
  {
    question: 'Do I receive a certificate after completing a program?',
    answer:
      'Yes. Eligible live programs and LMS courses award a completion certificate from DivyaShakti Occult Sciences reflecting your participation and structured study.',
  },
  {
    question: 'Can my certificate be verified online?',
    answer:
      'Yes. Anyone can confirm the authenticity of a DivyaShakti-issued certificate through our public Verify Certificate page using its certificate ID.',
  },
  {
    question: 'How are the classes conducted?',
    answer:
      'Programs are delivered 100% live online with interactive teaching and Q&A sessions, complemented by self-paced recorded courses and downloadable digital guides inside our learning portal.',
  },
  {
    question: 'Can international students enroll?',
    answer:
      'Absolutely. Learners from 100+ countries study across the DivyaShakti ecosystem with accessible online enrollment, multi-time-zone live batches, and digital study resources.',
  },
  {
    question: 'Who can join DivyaShakti Occult Sciences?',
    answer:
      'Curious beginners, spiritual seekers, working professionals, homemakers, healers, and practicing students looking for structured occult science education are all welcome.',
  },
  {
    question: 'Do you provide mentorship or doubt-clearing support?',
    answer:
      'Yes. Our faculty and academic support team guide learners through live Q&A sessions, structured study material, and direct enquiry support before and after enrollment.',
  },
  {
    question: 'How can I enroll in a program or speak with your team?',
    answer:
      'Simply submit the course details form below, explore our Programs page, or click "Talk to an expert" at the bottom of this page to request a callback from our counselling team.',
  },
];

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  const [openFaqIdx, setOpenFaqIdx] = useState<number>(0);

  return (
    <div className="ds-page ds-about-page">
      {/* 1. Hero Banner */}
      <PageHero
        kicker={SITE_CONFIG.philosophy}
        title="About DivyaShakti Occult Sciences"
        subtitle="A dedicated Occult Sciences learning platform based in Noida, India, uniting ancient wisdom, rare modalities, and structured live online education for seekers across 100+ countries."
        bgImage={aboutHeroImg}
      >
        <a
          href="/programs"
          onClick={makeNavHandler(onNavigate, '/programs')}
          className="btn btn-primary btn-lg"
        >
          <span>Explore Programs</span>
          <ArrowRight size={16} aria-hidden="true" />
        </a>
        <a
          href="#admission-form"
          onClick={(e) => {
            e.preventDefault();
            document.getElementById('admission-form')?.scrollIntoView({ behavior: 'smooth' });
          }}
          className="btn btn-outline-dark btn-lg"
        >
          <span>Request Course Details</span>
        </a>
      </PageHero>

      {/* 2. What Do We Do? + 4 Highlight Cards */}
      <section className="section-pad ds-about-intro" aria-labelledby="about-what-we-do">
        <div className="container">
          <Reveal className="section-header-center">
            <span className="section-kicker">Who We Are</span>
            <h2 className="section-title" id="about-what-we-do">
              What Do We Do?
            </h2>
            <p className="ds-about-intro-copy">
              {ABOUT_SECTIONS.introduction} Propagating the vision of making rare spiritual knowledge accessible without confusion or hype, we offer structured masterclasses, workshops, self-paced LMS courses, and digital guides designed for beginners, seekers, and practitioners alike.
            </p>
            <p className="ds-about-intro-copy">
              Through 100% live, interactive online classes delivered across global time zones, learners study from the comfort of their homes, guided by experienced faculty committed to educating, enabling, and supporting authentic personal growth.
            </p>
          </Reveal>

          <div className="ds-about-highlights">
            {HIGHLIGHT_PILLARS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delayMs={idx * 55}>
                  <div className="ds-about-highlight-card">
                    <span className="ds-about-highlight-icon" aria-hidden="true">
                      <Icon size={26} strokeWidth={1.8} />
                    </span>
                    <h3 className="ds-about-highlight-title">{item.title}</h3>
                    <p className="ds-about-highlight-sub">{item.subtitle}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Featured on Top News Channels (Real DivyaShakti Press Logos) */}
      <section className="ds-about-press-section" aria-labelledby="about-press-heading">
        <div className="container">
          <Reveal className="section-header-center ds-about-press-head">
            <span className="section-kicker">Media &amp; Recognition</span>
            <h2 className="section-title" id="about-press-heading">
              Featured Across Leading Media Platforms
            </h2>
          </Reveal>
        </div>
        <div className="ds-recognition-viewport">
          <div className="ds-recognition-track">
            {[0, 1].map((dup) => (
              <div key={dup} className="ds-recognition-seq" aria-hidden={dup === 1}>
                {RECOGNITION_LOGOS.map((logo) => (
                  <div
                    key={`${dup}-${logo.id}`}
                    className={`ds-recognition-card${logo.wide ? ' is-wide' : ''}`}
                    title={dup === 0 ? logo.name : undefined}
                  >
                    <img
                      src={logo.src}
                      alt={dup === 0 ? logo.name : ''}
                      className="ds-recognition-logo"
                      loading="eager"
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Global Presence: 100+ Countries World Map */}
      <GlobalPresenceSection id="global-presence" altBackground />

      {/* 5. ISO 9001:2015 Certified Organisation */}
      <section
        id="credentials"
        className="section-pad ds-anchor-target"
        aria-labelledby="about-iso-heading"
      >
        <div className="container ds-about-cred-grid">
          <Reveal className="ds-about-cred-copy">
            <span className="section-kicker">Quality Standards</span>
            <h2 className="section-title ds-left-title" id="about-iso-heading">
              ISO 9001:2015 Certified Organisation
            </h2>
            <p className="ds-prose">
              DivyaShakti Occult Sciences operates with an ISO 9001:2015 certification, underscoring our commitment to structured educational delivery, clear documentation, and attentive learner support.
            </p>
            <p className="ds-prose">
              For our students, this means course schedules, program disclosures, certificate issuance, and support workflows are built around disciplined quality standards, not vague promises.
            </p>
            <div className="ds-about-cred-actions">
              <a
                href="/verify-certificate"
                onClick={makeNavHandler(onNavigate, '/verify-certificate')}
                className="btn btn-outline-dark"
              >
                <span>Verify a Certificate</span>
                <ArrowRight size={15} aria-hidden="true" />
              </a>
            </div>
          </Reveal>

          <Reveal delayMs={80} className="ds-about-cred-visual">
            <div className="ds-about-plaque" role="img" aria-label="ISO 9001:2015 Quality Standard credential plaque for DivyaShakti Occult Sciences">
              <div className="ds-about-plaque-inner">
                <span className="ds-about-plaque-eyebrow">Quality Management Commitment</span>
                <Award size={44} className="ds-about-plaque-icon" aria-hidden="true" />
                <strong className="ds-about-plaque-title tabular-nums">ISO 9001:2015</strong>
                <span className="ds-about-plaque-sub">Certified Organisation</span>
                <span className="ds-about-plaque-rule" aria-hidden="true" />
                <span className="ds-about-plaque-org">{SITE_CONFIG.brandName}</span>
                <span className="ds-about-plaque-loc">{SITE_CONFIG.location}</span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 6. MSME Registered Platform */}
      <section className="section-pad ds-section-alt" aria-labelledby="about-msme-heading">
        <div className="container ds-about-cred-grid ds-about-cred-reverse">
          <Reveal className="ds-about-cred-visual">
            <div className="ds-about-plaque is-msme" role="img" aria-label="MSME Registered enterprise credential plaque for DivyaShakti Occult Sciences, Noida, India">
              <div className="ds-about-plaque-inner">
                <span className="ds-about-plaque-eyebrow">Government of India Recognition</span>
                <ShieldCheck size={44} className="ds-about-plaque-icon" aria-hidden="true" />
                <strong className="ds-about-plaque-title">MSME Registered</strong>
                <span className="ds-about-plaque-sub">Micro, Small &amp; Medium Enterprises</span>
                <span className="ds-about-plaque-rule" aria-hidden="true" />
                <span className="ds-about-plaque-org">{SITE_CONFIG.brandName}</span>
                <span className="ds-about-plaque-loc">Serving Learners Globally</span>
              </div>
            </div>
          </Reveal>

          <Reveal delayMs={80} className="ds-about-cred-copy">
            <span className="section-kicker">Recognised Indian Platform</span>
            <h2 className="section-title ds-left-title" id="about-msme-heading">
              MSME Registered Learning Platform
            </h2>
            <p className="ds-prose">
              Recognised under Micro, Small and Medium Enterprises (MSME), India, {SITE_CONFIG.brandName} is rooted in Noida while welcoming curious minds, spiritual seekers, and practitioners across 100+ countries.
            </p>
            <p className="ds-prose">
              We publish transparent program status, clearly distinguishing confirmed live offerings from upcoming self-paced tracks, so every learner can enroll with clarity and confidence.
            </p>
          </Reveal>
        </div>
      </section>

      {/* 7. Verified Completion Certificate Showcase */}
      <section className="section-pad" aria-labelledby="about-cert-heading">
        <div className="container ds-about-diploma-grid">
          <Reveal className="ds-about-diploma-copy">
            <span className="section-kicker">Certification &amp; Recognition</span>
            <h2 className="section-title ds-left-title" id="about-cert-heading">
              Earn Your Verified Certificate of Completion
            </h2>
            <p className="ds-about-diploma-lead">
              Become a structured learner of authentic occult modalities with live guidance and verifiable credentials.
            </p>
            <ul className="ds-about-checklist">
              {CERTIFICATE_BENEFITS.map((point) => (
                <li key={point}>
                  <Check size={17} className="ds-about-check-icon" aria-hidden="true" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <div className="ds-about-cred-actions">
              <a
                href="/programs"
                onClick={makeNavHandler(onNavigate, '/programs')}
                className="btn btn-primary"
              >
                <span>Register for a Program</span>
                <ArrowRight size={16} aria-hidden="true" />
              </a>
            </div>
          </Reveal>

          <Reveal delayMs={80} className="ds-about-diploma-media">
            <div className="ds-framed-media">
              <BrandImage
                src={aboutCertificateImg}
                alt="Cream cotton certificate folio tied with an antique gold ribbon beside a brass seal and diya"
                className="ds-framed-img"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* 8. Vision, Mission & Philosophy */}
      <section
        id="vision-mission"
        className="section-pad ds-section-alt ds-anchor-target"
        aria-labelledby="about-pillars-heading"
      >
        <div className="container">
          <Reveal className="section-header-center">
            <span className="section-kicker">Guiding Principles</span>
            <h2 className="section-title" id="about-pillars-heading">
              Our Vision, Mission &amp; Philosophy
            </h2>
          </Reveal>

          <div className="ds-three-col-grid">
            <Reveal>
              <div className="ds-info-card">
                <span className="ds-meta-line">01. Our Vision</span>
                <h3 className="ds-card-title">Our Vision</h3>
                <p className="ds-prose">{ABOUT_SECTIONS.vision}</p>
              </div>
            </Reveal>
            <Reveal delayMs={60}>
              <div className="ds-info-card">
                <span className="ds-meta-line">02. Our Mission</span>
                <h3 className="ds-card-title">Our Mission</h3>
                <p className="ds-prose">{ABOUT_SECTIONS.mission}</p>
              </div>
            </Reveal>
            <Reveal delayMs={120}>
              <div className="ds-info-card">
                <span className="ds-meta-line">03. Our Philosophy</span>
                <h3 className="ds-card-title">Our Philosophy</h3>
                <p className="ds-prose">{ABOUT_SECTIONS.philosophy}</p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 9. Meet Our Faculty & Live Teaching Approach */}
      <section className="section-pad" aria-labelledby="about-faculty-heading">
        <div className="container">
          <div className="ds-about-faculty-split">
            <Reveal>
              <div className="ds-framed-media">
                <BrandImage
                  src={aboutMentorshipImg}
                  alt="DivyaShakti mentor guiding a live interactive online class from a warm study desk with brass diya and crystals"
                  className="ds-framed-img"
                />
              </div>
            </Reveal>
            <Reveal delayMs={80}>
              <span className="section-kicker">Meet Our Faculty</span>
              <h2 className="section-title ds-left-title" id="about-faculty-heading">
                Guided by Dedicated Mentors in Live Online Sessions
              </h2>
              <p className="ds-prose">
                Our programs combine respectful explanation of traditional knowledge with practical, structured modern delivery. Every batch emphasizes live dialogue, thoughtful Q&amp;A, and clarity over hype.
              </p>
              <div className="ds-about-cred-actions">
                <a
                  href="/courses"
                  onClick={makeNavHandler(onNavigate, '/courses')}
                  className="btn btn-outline-dark"
                >
                  <span>Browse Self-Paced Courses</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </a>
              </div>
            </Reveal>
          </div>

          <div className="ds-three-col-grid ds-about-mentor-grid">
            {MENTOR_PROFILES.map((mentor, idx) => (
              <Reveal key={mentor.name} delayMs={idx * 70}>
                <article className="ds-about-mentor-card">
                  <div className="ds-about-mentor-monogram" aria-hidden="true">
                    {mentor.initials}
                  </div>
                  <h3 className="ds-about-mentor-name">{mentor.name}</h3>
                  <p className="ds-about-mentor-role">{mentor.role}</p>
                  <p className="ds-prose">{mentor.focus}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 10. Our Specialised Learning Ecosystem */}
      <section className="section-pad ds-section-alt" aria-labelledby="about-eco-heading">
        <div className="container">
          <Reveal className="section-header-center">
            <span className="section-kicker">Our Specialised Learning Ecosystem</span>
            <h2 className="section-title" id="about-eco-heading">
              A World of 100+ Occult Modalities
            </h2>
            <p className="section-lead">
              Explore diverse spiritual traditions organised so you can discover rare modalities at your own pace.
            </p>
          </Reveal>

          <div className="ds-modality-cat-grid">
            {MODALITY_CATEGORIES.map((cat) => (
              <a
                key={cat.id}
                href={`/modalities?category=${cat.id}`}
                onClick={makeNavHandler(onNavigate, `/modalities?category=${cat.id}`)}
                className="ds-modality-cat-card"
              >
                <span className="ds-modality-cat-num tabular-nums">{cat.index}</span>
                <h3 className="ds-modality-cat-title">{cat.title}</h3>
                <p className="ds-modality-cat-desc">{cat.description}</p>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 11. Why Learners Trust Our Platform */}
      <section className="section-pad" aria-labelledby="about-trust-heading">
        <div className="container">
          <Reveal className="section-header-center">
            <span className="section-kicker">Community &amp; Transparency</span>
            <h2 className="section-title" id="about-trust-heading">
              Why Seekers Choose DivyaShakti
            </h2>
            <p className="section-lead">
              We earn learner trust through honest standards, real voices, and verifiable programs, never inflated numbers.
            </p>
          </Reveal>

          <div className="ds-three-col-grid">
            {TRUST_STANDARDS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delayMs={idx * 70}>
                  <div className="ds-info-card">
                    <span className="ds-about-trust-icon" aria-hidden="true">
                      <Icon size={22} strokeWidth={1.8} />
                    </span>
                    <h3 className="ds-card-title">{item.title}</h3>
                    <p className="ds-prose">{item.description}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>

          <div className="ds-about-trust-cta">
            <a
              href="/testimonials"
              onClick={makeNavHandler(onNavigate, '/testimonials')}
              className="btn btn-outline-dark"
            >
              <span>Visit Testimonials &amp; Share Feedback</span>
              <ArrowRight size={15} aria-hidden="true" />
            </a>
            {SITE_CONFIG.socials.googleBusiness && (
              <a
                href={SITE_CONFIG.socials.googleBusiness}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline-dark"
              >
                <span>Google Profile</span>
                <ExternalLink size={14} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </section>

      {/* 12. Take Your Next Step Towards Occult Sciences (Admission Form) */}
      <AdmissionFormSection onNavigate={onNavigate} />

      {/* 13. Frequently Asked Questions */}
      <section className="section-pad ds-section-alt" aria-labelledby="about-faq-heading">
        <div className="container ds-about-faq-wrap">
          <Reveal className="section-header-center">
            <span className="section-kicker">Clarity Before You Enroll</span>
            <h2 className="section-title" id="about-faq-heading">
              Frequently Asked Questions
            </h2>
          </Reveal>

          <div className="ds-about-faq-list">
            {ABOUT_FAQS.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={faq.question}
                  className={`ds-about-faq-item${isOpen ? ' is-open' : ''}`}
                >
                  <button
                    type="button"
                    className="ds-about-faq-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      size={18}
                      aria-hidden="true"
                      className={`ds-about-faq-chevron${isOpen ? ' is-rotated' : ''}`}
                    />
                  </button>
                  {isOpen && (
                    <div className="ds-about-faq-body">
                      <p>{faq.answer}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 14. Happy to Help You! Banner */}
      <HappyToHelpSection />
    </div>
  );
};
