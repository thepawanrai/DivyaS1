import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  GraduationCap,
  HandCoins,
  Mail,
  MessageCircleHeart,
  MonitorPlay,
  Share2,
  Star,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import { SITE_CONFIG, formatINR } from '../config/siteConfig';
import { DIGITAL_PRODUCTS, PROGRAMS } from '../data/siteData';
import { normalizeIndianPhone, submitEnquiry } from '../utils/enquiry';
import { makeNavHandler, Reveal, type NavigateFn } from '../components/SharedUI';

interface AffiliateProgramPageProps {
  onNavigate: NavigateFn;
}

const HERO_IMAGE = '/src/assets/images/affiliate_hero_cutout.png';

const HOW_IT_WORKS_STEPS = [
  {
    index: '01',
    title: 'Join',
    description:
      'Sign up for our free affiliate program in just one minute and start promoting DivyaShakti.',
    icon: UserCheck,
  },
  {
    index: '02',
    title: 'Share',
    description:
      'Use your Affiliate ID to generate referral links for live programs, courses, and ₹99 guides.',
    icon: Share2,
  },
  {
    index: '03',
    title: 'Earn',
    description:
      'Earn commissions on every eligible purchase and enrollment made by your referrals.',
    icon: HandCoins,
  },
];

const WHY_JOIN_BULLETS = [
  {
    lead: 'Attractive Commissions',
    text: 'Earn a percentage of every successful course, workshop, or digital guide enrollment you refer.',
  },
  {
    lead: 'Simple & Transparent',
    text: 'Easy sign-up, clear referral attribution, and timely UPI or bank transfer payouts.',
  },
  {
    lead: 'Empowering Content',
    text: 'Share authentic programs in Angel Reiki, Angel Nitika, Money Reiki, Swar Vigyan, Pendulum Dowsing, and remedy guides.',
  },
  {
    lead: 'Support & Resources',
    text: 'Get access to promotional materials, syllabus highlights, and ongoing partner guidance to maximize your impact.',
  },
];

const ACADEMY_OFFERS = [
  {
    icon: Award,
    titleStart: 'Experienced',
    titleAccent: 'Mentors',
    description:
      'Learn from dedicated practitioners who bring traditional insights and structured depth to every live online session.',
  },
  {
    icon: MonitorPlay,
    titleStart: 'Interactive',
    titleAccent: 'Learning',
    description:
      'Experience guided training through live interactive sessions, real-time Q&A, and group practice designed to deepen understanding.',
  },
  {
    icon: MessageCircleHeart,
    titleStart: '1 on 1',
    titleAccent: 'Guidance',
    description:
      'Receive attentive support and clear next steps, helping learners master occult science techniques with confidence.',
  },
  {
    icon: GraduationCap,
    titleStart: '100% Live',
    titleAccent: 'Online Classes',
    description:
      'Join 100% live online classes led by mentors, ensuring real-time interaction, accountability, and an immersive learning space.',
  },
];

interface ProgramBenefitRow {
  id: string;
  offering: string;
  category: string;
  format: string;
  feeLabel: string;
  commissionRate: number;
  rewardLabel: string;
  path: string;
}

const PROGRAM_BENEFIT_ROWS: ProgramBenefitRow[] = [
  {
    id: 'angel-nitika',
    offering: 'Angel Nitika Activation Masterclass',
    category: 'Short-Term',
    format: '1-Day Live Masterclass',
    feeLabel: formatINR(888),
    commissionRate: 20,
    rewardLabel: `${formatINR(Math.round(888 * 0.2))} / enrollment`,
    path: '/programs/angel-nitika-activation',
  },
  {
    id: 'angel-reiki',
    offering: 'Angel Reiki Healing Program',
    category: 'Mid-Term',
    format: '3-Day Live Group Program',
    feeLabel: formatINR(1555),
    commissionRate: 20,
    rewardLabel: `${formatINR(Math.round(1555 * 0.2))} / enrollment`,
    path: '/programs/angel-reiki-healing',
  },
  {
    id: 'swar-vigyan',
    offering: 'Swar Vigyan Live Course',
    category: 'Short-Term',
    format: '1-Day Live Course',
    feeLabel: 'Per batch',
    commissionRate: 20,
    rewardLabel: '20% of confirmed fee',
    path: '/programs/swar-vigyan',
  },
  {
    id: 'pendulum-dowsing',
    offering: 'Pendulum Dowsing Live Course',
    category: 'Mid-Term',
    format: '3-Day Live Course',
    feeLabel: 'Per batch',
    commissionRate: 20,
    rewardLabel: '20% of confirmed fee',
    path: '/programs/pendulum-dowsing',
  },
  {
    id: 'digital-guides',
    offering: `Digital Remedy Guides (${DIGITAL_PRODUCTS.length} titles)`,
    category: 'Digital',
    format: 'Instant PDF Download',
    feeLabel: `${formatINR(99)} each`,
    commissionRate: 25,
    rewardLabel: `${formatINR(Math.round(99 * 0.25))} / guide`,
    path: '/digital-products',
  },
  {
    id: 'self-paced',
    offering: 'Self-Paced Recorded Courses',
    category: 'Recorded',
    format: 'LMS Portal Access',
    feeLabel: 'Coming Soon',
    commissionRate: 25,
    rewardLabel: '25% upon launch',
    path: '/courses',
  },
  {
    id: 'long-term',
    offering: 'Long-Term & Advanced Tracks',
    category: 'Long-Term',
    format: '14+ Day Programs',
    feeLabel: 'Custom track fee',
    commissionRate: 20,
    rewardLabel: 'Up to 20% + milestone bonus',
    path: '/programs?duration=long-term',
  },
];

const ESTIMATOR_PRESETS = [
  { id: 'nitika', label: 'Angel Nitika (₹888)', fee: 888, rate: 20 },
  { id: 'reiki', label: 'Angel Reiki (₹1,555)', fee: 1555, rate: 20 },
  { id: 'bundle', label: 'Workshop Bundle (₹5,000)', fee: 5000, rate: 20 },
  { id: 'guide', label: 'Digital Guide (₹99)', fee: 99, rate: 25 },
];

/* Top 10 Earners Showcase matching the reference podium + 4-10 table layout.
   Marked clearly as illustrative sample figures until verified quarterly data is published. */
const PODIUM_EARNERS = [
  { rank: 2 as const, name: 'Pooja Bisht', amount: 69000 },
  { rank: 1 as const, name: 'Tanya Tripathi', amount: 80000 },
  { rank: 3 as const, name: 'Aditya Bose', amount: 42000 },
];

const RANKED_EARNERS = [
  { rank: 4, name: 'Rohan Malhotra', amount: 35000 },
  { rank: 5, name: 'Sakshi Pal', amount: 22000 },
  { rank: 6, name: 'Vasant Rana', amount: 20000 },
  { rank: 7, name: 'Shiva Chaurasia', amount: 19000 },
  { rank: 8, name: 'K. Bala Krishnan', amount: 17000 },
  { rank: 9, name: 'Mohit Tawde', amount: 14500 },
  { rank: 10, name: 'Vihan Shinde', amount: 12000 },
];

const REFERRER_TESTIMONIALS = [
  {
    name: 'Tanya Tripathi',
    role: 'Student Partner',
    quote:
      'As a student at DivyaShakti, I was already recommending the live workshops to friends and family. Joining the Affiliate Program was the natural next step - it was free, quick to join, and effortless to share. It feels meaningful to be rewarded for recommending structured spiritual learning I genuinely value.',
  },
  {
    name: 'Aditya Bose',
    role: 'Wellness Content Creator',
    quote:
      'I run a blog on spiritual wellness and mindful traditions. The DivyaShakti Affiliate Program fits my readers naturally because the courses and ₹99 remedy guides are thoughtfully organized. Payouts are clear, transparent, and professional, making it a reliable partnership.',
  },
  {
    name: 'Sakshi Pal',
    role: 'Community Referrer',
    quote:
      'What I appreciate most is that everyone benefits. My cousin enrolled using my referral link and had an amazing experience in the Angel Reiki workshop, and our partner coordinator confirmed my reward right on schedule. It feels like helping others start a genuine learning journey.',
  },
  {
    name: 'K. Bala Krishnan',
    role: 'Independent Partner',
    quote:
      'I was new to affiliate marketing and expected it to be complicated. DivyaShakti made the process completely straightforward: apply, receive your personal referral link, and share with your circle. Verification and payout confirmation were clear from day one.',
  },
];

type FaqTabKey = 'eligibility' | 'how_to_use' | 'payouts';

const FAQ_TABS: { key: FaqTabKey; label: string }[] = [
  { key: 'eligibility', label: 'Eligibility' },
  { key: 'how_to_use', label: 'How to Use' },
  { key: 'payouts', label: 'Payouts' },
];

const FAQ_ITEMS: Record<FaqTabKey, { question: string; answer: string }[]> = {
  eligibility: [
    {
      question: 'What are the exact conditions for receiving a referral bonus?',
      answer:
        'To receive your referral commission, your referred learner must use your Affiliate ID or referral link during registration, pay the program fees in full, and commence their batch while completing the verification window without refund or cancellation.',
    },
    {
      question: 'Do I need to be a DivyaShakti student to refer friends?',
      answer:
        'No. Anyone interested in authentic occult education (students, alumni, spiritual practitioners, bloggers, or creators) can join the DivyaShakti Affiliate Program free of charge.',
    },
    {
      question: 'What if my friend forgot to use my referral code?',
      answer:
        'Using the referral link or code during sign-up is mandatory for attribution. If the code is not applied at enrollment, the referral cannot be added retroactively.',
    },
  ],
  how_to_use: [
    {
      question: 'How do I refer my friends and followers?',
      answer:
        'Submit the Affiliate Program Registration form above. Once onboarded, you receive your unique Affiliate ID and custom referral links for live programs, courses, and ₹99 digital remedy guides.',
    },
    {
      question: 'Where can I find my DivyaShakti referral code?',
      answer:
        'Approved partners receive their official Affiliate ID and share kit directly via email and WhatsApp from our partner coordination desk. You can also preview your preferred handle using the link builder below.',
    },
    {
      question: 'Are promotional creatives and WhatsApp messages provided?',
      answer:
        'Yes. Approved partners receive brand-compliant posters, verified batch schedules, and ready-to-share message templates so every recommendation stays accurate.',
    },
  ],
  payouts: [
    {
      question: 'When and how will I receive my affiliate commission?',
      answer:
        'Once your referred learner meets all eligibility criteria, our team emails a brief verification form (including PAN details where required). Verified payouts are disbursed via UPI or bank transfer (NEFT/IMPS) within 7–10 working days.',
    },
    {
      question: 'Why might my referral payout still be pending?',
      answer:
        'A payout may be pending if your referred learner did not apply your code correctly, has not paid full program fees, has not yet started their batch, or if the transaction was refunded or posted as coupon spam.',
    },
    {
      question: 'Are referral payouts subject to TDS or tax deductions?',
      answer:
        'Yes. Eligible payouts comply with applicable Indian tax guidelines and TDS rules. Clear calculation summaries are shared privately before transfer. Reward rates depend on the specific offering your referral enrolls in.',
    },
  ],
};

function slugifyPartnerId(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
}

/* Metallic 1st / 2nd / 3rd rank medal badge for the Top 10 Earners podium */
const PodiumMedal: React.FC<{ rank: 1 | 2 | 3 }> = ({ rank }) => (
  <div className={`ds-aff-medal is-rank-${rank}`} aria-label={`Rank ${rank}`}>
    <span className="ds-aff-medal-inner tabular-nums">{rank}</span>
  </div>
);

export const AffiliateProgramPage: React.FC<AffiliateProgramPageProps> = ({ onNavigate }) => {
  // Inline Affiliate Program Registration form state
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [isStudent, setIsStudent] = useState<'yes' | 'no'>('yes');
  const [botcheck, setBotcheck] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<{ name: string; partnerId: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Earnings Estimator state
  const [selectedPresetId, setSelectedPresetId] = useState('reiki');
  const [monthlyCount, setMonthlyCount] = useState(10);

  // Testimonials carousel page (shows 2 cards at a time like screenshot)
  const [testimonialPage, setTestimonialPage] = useState(0);
  const totalTestimonialPages = Math.ceil(REFERRER_TESTIMONIALS.length / 2);
  const visibleTestimonials = REFERRER_TESTIMONIALS.slice(
    testimonialPage * 2,
    testimonialPage * 2 + 2,
  );

  // Link Preview Builder state
  const [draftHandle, setDraftHandle] = useState('your-name');
  const [linkTargetPath, setLinkTargetPath] = useState('/offerings');
  const [linkCopied, setLinkCopied] = useState(false);

  // Vertical Tabbed FAQ state
  const [activeFaqTab, setActiveFaqTab] = useState<FaqTabKey>('eligibility');
  const [openFaqIdx, setOpenFaqIdx] = useState<number>(-1);

  const selectedPreset = useMemo(
    () => ESTIMATOR_PRESETS.find((p) => p.id === selectedPresetId) || ESTIMATOR_PRESETS[1],
    [selectedPresetId],
  );
  const perReferralEstimate = Math.round((selectedPreset.fee * selectedPreset.rate) / 100);
  const monthlyEstimate = perReferralEstimate * monthlyCount;
  const quarterlyEstimate = monthlyEstimate * 3;

  const normalizedHandle = slugifyPartnerId(draftHandle) || 'partner';
  const generatedShareUrl = useMemo(() => {
    const base =
      typeof window !== 'undefined' && window.location?.origin
        ? window.location.origin
        : 'https://divyashaktioccultsciences.com';
    return `${base}${linkTargetPath}?ref=${encodeURIComponent(normalizedHandle)}`;
  }, [linkTargetPath, normalizedHandle]);

  const shareText = `Explore authentic live occult sciences programs, workshops, and ₹99 remedy guides at ${SITE_CONFIG.brandName}: ${generatedShareUrl}`;
  const whatsappShareHref = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  const emailShareHref = `mailto:?subject=${encodeURIComponent(
    `Recommended: ${SITE_CONFIG.brandName}`,
  )}&body=${encodeURIComponent(shareText)}`;

  const scrollToApply = () => {
    const el = document.getElementById('affiliate-apply');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(generatedShareUrl);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 2400);
    } catch {
      setLinkCopied(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitError(null);
    setSubmittedRef(null);

    const nextErrors: Record<string, string> = {};
    if (firstName.trim().length < 2) {
      nextErrors.firstName = 'Please enter your first name.';
    }
    if (lastName.trim().length < 1) {
      nextErrors.lastName = 'Please enter your last name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    const normPhone = normalizeIndianPhone(phone);
    if (!/^[6-9]\d{9}$/.test(normPhone)) {
      nextErrors.phone = 'Please enter a valid 10-digit Indian mobile number.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
    const assignedDraftId = `DS-${slugifyPartnerId(fullName).slice(0, 12).toUpperCase() || 'PARTNER'}`;
    const compiledMessage = [
      'Affiliate Program Registration',
      `Draft Partner ID: ${assignedDraftId}`,
      `Existing DivyaShakti Student: ${isStudent === 'yes' ? 'Yes' : 'No'}`,
    ].join(' | ');

    setSubmitting(true);
    const result = await submitEnquiry({
      submissionType: 'contact',
      fullName,
      email: email.trim(),
      phone: normPhone,
      program: 'Affiliate Partner Program Registration',
      message: compiledMessage,
      source: 'affiliate_program_page',
      botcheck,
    });
    setSubmitting(false);

    if (!result.ok) {
      setSubmitError(
        result.error || 'Unable to submit your registration right now. Please try again.',
      );
      return;
    }

    setDraftHandle(slugifyPartnerId(fullName) || 'partner');
    setFirstName('');
    setLastName('');
    setEmail('');
    setPhone('');
    setErrors({});
    setSubmittedRef({ name: fullName, partnerId: assignedDraftId });
  };

  const activeFaqs = FAQ_ITEMS[activeFaqTab];

  return (
    <div className="ds-page ds-aff-page">
      {/* 1. HERO SECTION (matches screenshot bold gold earnings callout + visual right) */}
      <section className="ds-aff-hero" aria-labelledby="affiliate-hero-heading">
        <div className="container ds-aff-container">
          <div className="ds-aff-hero-grid">
            <Reveal className="ds-aff-hero-copy">
              <p className="ds-aff-hero-eyebrow">Become a DivyaShakti Partner And</p>
              <h1 className="ds-aff-hero-title" id="affiliate-hero-heading">
                <span className="ds-aff-hero-accent tabular-nums">Earn Up to ₹1,00,000/-</span>
                <span className="ds-aff-hero-subline">
                  for every circle of learners you refer!
                </span>
              </h1>
              <p className="ds-aff-hero-lead">
                Sign up for our DivyaShakti Affiliate Program and earn up to 25% commission on every friend, follower, or family member who successfully enrolls in our live masterclasses, courses, or digital guides.
              </p>

              <div className="ds-aff-hero-actions">
                <button
                  type="button"
                  className="btn btn-primary btn-lg ds-aff-gold-btn"
                  onClick={scrollToApply}
                >
                  <span>Start Referring</span>
                </button>
              </div>
            </Reveal>

            <Reveal delayMs={80} className="ds-aff-hero-media-col">
              <div className="ds-aff-hero-cutout-wrap">
                <img
                  src={HERO_IMAGE}
                  alt="Smiling DivyaShakti learners emerging from smartphones surrounded by golden rupee coins"
                  className="ds-aff-hero-cutout-img"
                  referrerPolicy="no-referrer"
                />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 2. HOW TO EARN REFERRAL BENEFITS + START REFERRING + TRUST CHECKS */}
      <section className="ds-aff-band ds-aff-band-alt" aria-labelledby="how-to-earn-heading">
        <div className="container ds-aff-container">
          <Reveal className="ds-aff-section-head">
            <h2 className="ds-aff-heading" id="how-to-earn-heading">
              How to Earn <span className="ds-aff-heading-gold">Referral Benefits</span>
            </h2>
          </Reveal>

          <div className="ds-aff-steps-grid">
            {HOW_IT_WORKS_STEPS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delayMs={idx * 65}>
                  <article className="ds-aff-step-card">
                    <div className="ds-aff-step-icon" aria-hidden="true">
                      <Icon size={24} />
                    </div>
                    <h3 className="ds-aff-step-title">{item.title}</h3>
                    <p className="ds-aff-step-desc">{item.description}</p>
                  </article>
                </Reveal>
              );
            })}
          </div>

          <div className="ds-aff-center-cta">
            <button
              type="button"
              className="btn btn-primary ds-aff-gold-btn"
              onClick={scrollToApply}
            >
              <span>Start Referring</span>
            </button>
          </div>

          <div className="ds-aff-trust-inline" aria-label="Institution trust highlights">
            <span className="ds-aff-trust-pill-item">
              <Check size={16} aria-hidden="true" />
              <span>MSME Registered &amp; ISO 9001:2015 Certified</span>
            </span>
            <span className="ds-aff-trust-pill-item">
              <Check size={16} aria-hidden="true" />
              <span>100+ Authentic Occult Modalities · Live Online</span>
            </span>
          </div>

          {/* 3. JOIN THE AFFILIATE PROGRAM + INLINE REGISTRATION FORM CARD */}
          <div id="affiliate-apply" className="ds-aff-join-grid ds-aff-spaced-top">
            <Reveal className="ds-aff-join-copy">
              <h2 className="ds-aff-join-title">
                Join the {SITE_CONFIG.brandName} Affiliate Program
              </h2>
              <p className="ds-aff-join-sub">Share Ancient Wisdom. Earn Rewards.</p>
              <p className="ds-aff-join-para">
                At {SITE_CONFIG.brandName}, we believe that the timeless knowledge of authentic occult sciences deserves to reach every seeker across the world. Now, you can be a part of this mission and get rewarded for it. When you join our Affiliate Partner Program, you&apos;ll earn a commission every time someone enrolls in our courses through your unique referral link. Whether you&apos;re a student, teacher, influencer, or simply a believer in holistic wisdom, this is your opportunity to inspire others while creating a meaningful stream of income.
              </p>

              <h3 className="ds-aff-why-heading">Why Join?</h3>
              <ul className="ds-aff-why-list">
                {WHY_JOIN_BULLETS.map((bullet) => (
                  <li key={bullet.lead}>
                    <strong>{bullet.lead}</strong> &ndash; {bullet.text}
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal delayMs={80}>
              <div className="ds-aff-reg-card" role="region" aria-labelledby="aff-reg-heading">
                <h2 className="ds-aff-reg-title" id="aff-reg-heading">
                  Affiliate Program Registration
                </h2>

                <form onSubmit={handleRegisterSubmit} noValidate className="ds-aff-reg-form">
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

                  <div className="ds-aff-reg-row">
                    <div className="ds-aff-reg-field">
                      <label htmlFor="aff-first-name" className="sr-only">
                        First Name
                      </label>
                      <input
                        id="aff-first-name"
                        type="text"
                        placeholder="First Name"
                        className={`ds-aff-reg-input${errors.firstName ? ' is-invalid' : ''}`}
                        value={firstName}
                        onChange={(e) => {
                          setFirstName(e.target.value);
                          if (errors.firstName) setErrors((prev) => ({ ...prev, firstName: '' }));
                        }}
                      />
                      {errors.firstName && (
                        <span className="ds-aff-reg-error">{errors.firstName}</span>
                      )}
                    </div>

                    <div className="ds-aff-reg-field">
                      <label htmlFor="aff-last-name" className="sr-only">
                        Last Name
                      </label>
                      <input
                        id="aff-last-name"
                        type="text"
                        placeholder="Last Name"
                        className={`ds-aff-reg-input${errors.lastName ? ' is-invalid' : ''}`}
                        value={lastName}
                        onChange={(e) => {
                          setLastName(e.target.value);
                          if (errors.lastName) setErrors((prev) => ({ ...prev, lastName: '' }));
                        }}
                      />
                      {errors.lastName && (
                        <span className="ds-aff-reg-error">{errors.lastName}</span>
                      )}
                    </div>
                  </div>

                  <div className="ds-aff-reg-field">
                    <label htmlFor="aff-reg-email" className="sr-only">
                      Email Address
                    </label>
                    <input
                      id="aff-reg-email"
                      type="email"
                      placeholder="Email"
                      className={`ds-aff-reg-input${errors.email ? ' is-invalid' : ''}`}
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                      }}
                    />
                    {errors.email && <span className="ds-aff-reg-error">{errors.email}</span>}
                  </div>

                  <div className="ds-aff-reg-field">
                    <div
                      className={`ds-aff-phone-group${errors.phone ? ' is-invalid' : ''}`}
                    >
                      <span className="ds-aff-phone-code" aria-label="India country code +91">
                        IN +91
                      </span>
                      <label htmlFor="aff-reg-phone" className="sr-only">
                        Phone Number
                      </label>
                      <input
                        id="aff-reg-phone"
                        type="tel"
                        placeholder="Phone Number"
                        className="ds-aff-phone-input"
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          if (errors.phone) setErrors((prev) => ({ ...prev, phone: '' }));
                        }}
                      />
                    </div>
                    {errors.phone && <span className="ds-aff-reg-error">{errors.phone}</span>}
                  </div>

                  <fieldset className="ds-aff-student-fieldset">
                    <legend className="ds-aff-student-legend">
                      Are you a student of {SITE_CONFIG.brandName}?
                    </legend>
                    <div className="ds-aff-student-options">
                      <label className="ds-aff-radio-label">
                        <input
                          type="radio"
                          name="aff-is-student"
                          value="yes"
                          checked={isStudent === 'yes'}
                          onChange={() => setIsStudent('yes')}
                        />
                        <span>Yes</span>
                      </label>
                      <label className="ds-aff-radio-label">
                        <input
                          type="radio"
                          name="aff-is-student"
                          value="no"
                          checked={isStudent === 'no'}
                          onChange={() => setIsStudent('no')}
                        />
                        <span>No</span>
                      </label>
                    </div>
                  </fieldset>

                  {submitError && (
                    <div className="form-alert form-alert-error" role="alert">
                      {submitError}
                    </div>
                  )}

                  {submittedRef && (
                    <div className="ds-aff-reg-success" role="status">
                      <CheckCircle2 size={16} aria-hidden="true" />
                      <span>
                        Registered <strong>{submittedRef.name}</strong>! Draft Partner ID:{' '}
                        <strong className="tabular-nums">{submittedRef.partnerId}</strong>. Our team will share your referral link shortly.
                      </span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="ds-aff-reg-submit"
                    disabled={submitting}
                  >
                    {submitting ? 'Registering...' : 'Register Now'}
                  </button>
                </form>
              </div>
            </Reveal>
          </div>

          {/* 4. WHAT OUR ACADEMY OFFERS (2x2 horizontal cards with icon LEFT + centered button) */}
          <Reveal className="ds-aff-section-head ds-aff-spaced-top">
            <h2 className="ds-aff-heading">
              What Our <span className="ds-aff-heading-gold">Academy Offers</span>
            </h2>
          </Reveal>

          <div className="ds-aff-offers-2x2">
            {ACADEMY_OFFERS.map((offer, idx) => {
              const Icon = offer.icon;
              return (
                <Reveal key={offer.titleAccent} delayMs={idx * 55}>
                  <article className="ds-aff-offer-row-card">
                    <div className="ds-aff-offer-row-icon" aria-hidden="true">
                      <Icon size={34} strokeWidth={1.6} />
                    </div>
                    <div className="ds-aff-offer-row-copy">
                      <h3 className="ds-aff-offer-row-title">
                        {offer.titleStart}{' '}
                        <span className="ds-aff-heading-gold">{offer.titleAccent}</span>
                      </h3>
                      <p className="ds-aff-offer-row-desc">{offer.description}</p>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>

          <div className="ds-aff-center-cta">
            <button
              type="button"
              className="btn btn-primary ds-aff-gold-btn"
              onClick={scrollToApply}
            >
              <span>Start Referring</span>
            </button>
          </div>

          {/* 5. THE PROGRAM WISE BENEFITS + TOP 10 EARNERS LAST QUARTER (PODIUM + 4-10 TABLE) */}
          <Reveal className="ds-aff-section-head ds-aff-spaced-top">
            <h2 className="ds-aff-heading">
              The Program <span className="ds-aff-heading-gold">Wise Benefits</span>
            </h2>
          </Reveal>

          {/* Top 10 Earners Last Quarter Showcase Box */}
          <Reveal>
            <div className="ds-aff-leaderboard-card" aria-labelledby="top-earners-heading">
              <h3 className="ds-aff-leaderboard-title" id="top-earners-heading">
                Top 10 <span className="ds-aff-heading-gold">Earners Last Quarter</span>
              </h3>

              <div className="ds-aff-leaderboard-grid">
                {/* Left: 2nd / 1st / 3rd Podium */}
                <div className="ds-aff-podium" role="list" aria-label="Top 3 referral earners">
                  {PODIUM_EARNERS.map((earner) => (
                    <div
                      key={earner.rank}
                      className={`ds-aff-podium-col is-rank-${earner.rank}`}
                      role="listitem"
                    >
                      <PodiumMedal rank={earner.rank} />
                      <strong className="ds-aff-podium-name">{earner.name}</strong>
                      <span className="ds-aff-podium-amount tabular-nums">
                        {formatINR(earner.amount)}
                      </span>
                      <div className="ds-aff-podium-pillar" aria-hidden="true" />
                    </div>
                  ))}
                </div>

                {/* Right: Ranked Table 4 to 10 */}
                <div className="ds-aff-rank-table-wrap">
                  <table className="ds-aff-rank-table">
                    <thead>
                      <tr>
                        <th scope="col">No.</th>
                        <th scope="col">Name</th>
                        <th scope="col" className="ds-aff-col-right">
                          Referral Amount Earned (₹)
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {RANKED_EARNERS.map((row) => (
                        <tr key={row.rank}>
                          <td className="tabular-nums">{row.rank}.</td>
                          <td>{row.name}</td>
                          <td className="tabular-nums ds-aff-col-right">
                            {formatINR(row.amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <p className="ds-aff-sample-note">
                Illustrative quarterly earnings benchmark shown for demonstration. Verified partner payout totals update each quarter.
              </p>
            </div>
          </Reveal>

          {/* Program-Wise Commission Table */}
          <Reveal delayMs={60}>
            <div className="ds-aff-table-wrap ds-aff-table-spaced">
              <table className="ds-aff-table">
                <thead>
                  <tr>
                    <th scope="col">Offering</th>
                    <th scope="col">Format</th>
                    <th scope="col">Learner Fee</th>
                    <th scope="col">Partner Rate</th>
                    <th scope="col">Estimated Reward</th>
                  </tr>
                </thead>
                <tbody>
                  {PROGRAM_BENEFIT_ROWS.map((row) => (
                    <tr key={row.id}>
                      <td>
                        <a
                          href={row.path}
                          onClick={makeNavHandler(onNavigate, row.path)}
                          className="ds-aff-table-link"
                        >
                          {row.offering}
                        </a>
                        <div className="ds-aff-table-sub">{row.category}</div>
                      </td>
                      <td>{row.format}</td>
                      <td className="tabular-nums">{row.feeLabel}</td>
                      <td className="tabular-nums ds-aff-rate-cell">{row.commissionRate}%</td>
                      <td className="tabular-nums ds-aff-reward-cell">{row.rewardLabel}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Reveal>

          {/* Interactive Earnings Estimator */}
          <Reveal delayMs={90}>
            <div className="ds-aff-estimator" aria-labelledby="estimator-heading">
              <div className="ds-aff-estimator-controls">
                <h3 className="ds-aff-estimator-title" id="estimator-heading">
                  Estimate Your Partner Earnings
                </h3>
                <p className="ds-aff-muted-copy">
                  Select an offering tier and monthly enrollment volume to preview potential commission income.
                </p>

                <div className="ds-aff-preset-group" role="group" aria-label="Select offering tier">
                  {ESTIMATOR_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      className={`ds-aff-preset-btn${selectedPresetId === preset.id ? ' is-active' : ''}`}
                      onClick={() => setSelectedPresetId(preset.id)}
                      aria-pressed={selectedPresetId === preset.id}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <div className="ds-aff-slider-block">
                  <div className="ds-aff-slider-head">
                    <label htmlFor="aff-monthly-slider" className="ds-label">
                      Estimated Referrals per Month
                    </label>
                    <strong className="ds-aff-slider-count tabular-nums">
                      {monthlyCount} {monthlyCount === 1 ? 'enrollment' : 'enrollments'}
                    </strong>
                  </div>
                  <input
                    id="aff-monthly-slider"
                    type="range"
                    min={1}
                    max={50}
                    step={1}
                    value={monthlyCount}
                    onChange={(e) => setMonthlyCount(Number(e.target.value))}
                    className="ds-aff-range"
                  />
                  <div className="ds-aff-slider-scale tabular-nums" aria-hidden="true">
                    <span>1</span>
                    <span>10</span>
                    <span>25</span>
                    <span>50</span>
                  </div>
                </div>
              </div>

              <div className="ds-aff-estimator-results">
                <div className="ds-aff-result-primary">
                  <span className="ds-aff-result-label">Estimated Monthly Earnings</span>
                  <strong className="ds-aff-result-value tabular-nums">
                    {formatINR(monthlyEstimate)}
                  </strong>
                  <span className="ds-aff-result-meta tabular-nums">
                    {formatINR(perReferralEstimate)} per enrollment · {selectedPreset.rate}% tier
                  </span>
                </div>

                <div className="ds-aff-result-divider" aria-hidden="true" />

                <div className="ds-aff-result-row">
                  <div>
                    <span className="ds-aff-result-sublabel">Quarterly (3 Months)</span>
                    <strong className="ds-aff-result-subval tabular-nums">
                      {formatINR(quarterlyEstimate)}
                    </strong>
                  </div>
                  <div>
                    <span className="ds-aff-result-sublabel">Fee Basis</span>
                    <strong className="ds-aff-result-subval tabular-nums">
                      {formatINR(selectedPreset.fee)}
                    </strong>
                  </div>
                </div>

                <button
                  type="button"
                  className="btn btn-primary btn-block ds-aff-gold-btn"
                  onClick={scrollToApply}
                >
                  <span>Unlock Your Affiliate Link</span>
                  <TrendingUp size={16} aria-hidden="true" />
                </button>
              </div>
            </div>
          </Reveal>

          {/* 6. WHAT OUR REFERRERS HAVE TO SAY (2-card 5-star carousel) */}
          <div className="ds-aff-testimonials-section" aria-labelledby="referrers-heading">
            <Reveal className="ds-aff-section-head">
              <h2 className="ds-aff-heading" id="referrers-heading">
                What Our <span className="ds-aff-heading-gold">Referrers Have To Say</span>
              </h2>
            </Reveal>

            <div className="ds-aff-testimonials-grid">
              {visibleTestimonials.map((item) => (
                <article key={item.name} className="ds-aff-testimonial-card">
                  <div className="ds-aff-stars" aria-label="5 out of 5 stars">
                    {Array.from({ length: 5 }).map((_, starIdx) => (
                      <Star
                        key={starIdx}
                        size={16}
                        fill="currentColor"
                        strokeWidth={1.4}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <p className="ds-aff-testimonial-quote">{item.quote}</p>
                  <div className="ds-aff-testimonial-author">
                    <strong>{item.name}</strong>
                    <span>{item.role}</span>
                  </div>
                </article>
              ))}
            </div>

            <div className="ds-aff-testimonial-nav">
              <button
                type="button"
                className="ds-aff-carousel-btn"
                aria-label="Previous referrer stories"
                onClick={() =>
                  setTestimonialPage(
                    (prev) => (prev - 1 + totalTestimonialPages) % totalTestimonialPages,
                  )
                }
              >
                <ChevronLeft size={18} aria-hidden="true" />
              </button>
              <span className="ds-aff-carousel-count tabular-nums">
                {testimonialPage + 1} / {totalTestimonialPages}
              </span>
              <button
                type="button"
                className="ds-aff-carousel-btn"
                aria-label="Next referrer stories"
                onClick={() =>
                  setTestimonialPage((prev) => (prev + 1) % totalTestimonialPages)
                }
              >
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </div>
            <p className="ds-aff-sample-note">
              Sample partner testimonials shown as layout examples. Visit our{' '}
              <a
                href="/testimonials"
                onClick={makeNavHandler(onNavigate, '/testimonials')}
                className="ds-aff-inline-link"
              >
                Testimonials page
              </a>{' '}
              to read our verification standards or submit your own reflection.
            </p>
          </div>

          {/* Interactive Custom Referral Link Builder strip */}
          <Reveal delayMs={60}>
            <div className="ds-aff-builder-strip" aria-labelledby="link-builder-heading">
              <div className="ds-aff-builder-strip-head">
                <div>
                  <h3 className="ds-aff-builder-strip-title" id="link-builder-heading">
                    Preview Your Custom <span className="ds-aff-heading-gold">Referral Link</span>
                  </h3>
                  <p className="ds-aff-muted-copy">
                    Try your preferred Affiliate ID and pick any DivyaShakti offering page to preview how your link shares.
                  </p>
                </div>
                <Users size={22} className="ds-aff-heading-gold" aria-hidden="true" />
              </div>

              <div className="ds-aff-builder-controls">
                <input
                  type="text"
                  className="form-input"
                  value={draftHandle}
                  onChange={(e) => setDraftHandle(e.target.value)}
                  placeholder="your-name"
                  aria-label="Preferred partner handle"
                />
                <select
                  className="form-select"
                  value={linkTargetPath}
                  onChange={(e) => setLinkTargetPath(e.target.value)}
                  aria-label="Destination page"
                >
                  <option value="/offerings">All Offerings Hub</option>
                  {PROGRAMS.map((prog) => (
                    <option key={prog.slug} value={`/programs/${prog.slug}`}>
                      {prog.title}
                    </option>
                  ))}
                  <option value="/digital-products">₹99 Digital Remedy Guides</option>
                  <option value="/live-workshops">Live Workshops Schedule</option>
                </select>
                <div className="ds-aff-link-copy-wrap">
                  <input
                    type="text"
                    readOnly
                    value={generatedShareUrl}
                    className="form-input ds-aff-link-input"
                    aria-label="Generated preview referral link"
                  />
                  <button
                    type="button"
                    className="btn btn-primary ds-aff-gold-btn"
                    onClick={handleCopyLink}
                  >
                    {linkCopied ? (
                      <Check size={16} aria-hidden="true" />
                    ) : (
                      <Copy size={16} aria-hidden="true" />
                    )}
                    <span>{linkCopied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>

              <div className="ds-aff-share-row">
                <a
                  href={whatsappShareHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline-dark btn-sm"
                >
                  <Share2 size={14} aria-hidden="true" />
                  <span>Preview WhatsApp Share</span>
                </a>
                <a href={emailShareHref} className="btn btn-outline-dark btn-sm">
                  <Mail size={14} aria-hidden="true" />
                  <span>Share via Email</span>
                </a>
              </div>
            </div>
          </Reveal>

          {/* 7. FAQs: LEFT VERTICAL TABS + RIGHT UNDERLINED ACCORDION */}
          <div className="ds-aff-faq-section ds-aff-spaced-top" aria-labelledby="aff-faq-heading">
            <Reveal className="ds-aff-section-head">
              <h2 className="ds-aff-heading" id="aff-faq-heading">
                FAQs:{' '}
                <span className="ds-aff-heading-gold">
                  Here&apos;s everything you might ask...
                </span>
              </h2>
            </Reveal>

            <div className="ds-aff-faq-layout">
              <div className="ds-aff-faq-sidebar" role="tablist" aria-label="FAQ categories">
                {FAQ_TABS.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={activeFaqTab === tab.key}
                    className={`ds-aff-faq-vtab${activeFaqTab === tab.key ? ' is-active' : ''}`}
                    onClick={() => {
                      setActiveFaqTab(tab.key);
                      setOpenFaqIdx(-1);
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="ds-aff-faq-accordion" role="tabpanel">
                {activeFaqs.map((faq, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div
                      key={faq.question}
                      className={`ds-aff-faq-row${isOpen ? ' is-open' : ''}`}
                    >
                      <button
                        type="button"
                        className="ds-aff-faq-row-trigger"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                      >
                        <span className="ds-aff-faq-row-q">{faq.question}</span>
                        <ChevronDown
                          size={18}
                          className={`ds-aff-faq-chevron${isOpen ? ' is-rotated' : ''}`}
                          aria-hidden="true"
                        />
                      </button>
                      {isOpen && (
                        <div className="ds-aff-faq-row-body">
                          <p>{faq.answer}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="ds-aff-faq-bottom-link">
              <button
                type="button"
                className="btn btn-primary ds-aff-gold-btn"
                onClick={scrollToApply}
              >
                <span>Register Now</span>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
              <a
                href="/contact"
                onClick={makeNavHandler(onNavigate, '/contact')}
                className="ds-aff-inline-link"
              >
                Contact our Partner Desk
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
