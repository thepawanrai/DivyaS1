import React, { useEffect, useMemo, useState } from 'react';
import { SITE_CONFIG } from './config/siteConfig';
import { DIGITAL_PRODUCTS, PROGRAMS } from './data/siteData';
import { BLOG_ARTICLES } from './data/blogData';
import { applyPageSeo } from './utils/seo';
import {
  captureAttribution,
  initOptionalTracking,
  trackPageView,
} from './utils/tracking';
import { SUBMISSION_STORAGE_KEY, type SubmissionSummary } from './utils/enquiry';
import { SiteLayout, SiteLoader } from './components/SiteLayout';
import { EnquiryModal } from './components/EnquiryModal';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ProgramsPage } from './pages/ProgramsPage';
import { ProgramDetailPage } from './pages/ProgramDetailPage';
import { ModalitiesPage } from './pages/ModalitiesPage';
import { CoursesPage } from './pages/CoursesPage';
import { DigitalProductsPage } from './pages/DigitalProductsPage';
import { DigitalProductDetailPage } from './pages/DigitalProductDetailPage';
import { OfferingsPage } from './pages/OfferingsPage';
import { LiveWorkshopsPage } from './pages/LiveWorkshopsPage';
import { BlogPage } from './pages/BlogPage';
import { BlogArticlePage } from './pages/BlogArticlePage';
import { CommunityRulesPage } from './pages/CommunityRulesPage';
import { GrievancesPage } from './pages/GrievancesPage';
import { HelpCenterPage } from './pages/HelpCenterPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { TermsAndConditionsPage } from './pages/TermsAndConditionsPage';
import { RefundPolicyPage } from './pages/RefundPolicyPage';
import { DisclaimerPage } from './pages/DisclaimerPage';
import { ReferAFriendPage } from './pages/ReferAFriendPage';
import { AffiliateProgramPage } from './pages/AffiliateProgramPage';
import { BecomeInstructorPage } from './pages/BecomeInstructorPage';
import { ResourcesPage } from './pages/ResourcesPage';
import { TestimonialsPage } from './pages/TestimonialsPage';
import { ContactPage } from './pages/ContactPage';
import { NotFoundView, ThankYouView } from './pages/UtilityPages';
import { FloatingActions } from './components/FloatingActions';
import { SocialProofToast } from './components/SocialProofToast';
import { CartProvider } from './context/CartContext';
import { LmsProvider, useLms } from './context/LmsContext';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { VerifyCertificatePage } from './pages/VerifyCertificatePage';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutPage } from './pages/CheckoutPage';
import { PayNowPage } from './pages/PayNowPage';

const LmsNavBridge: React.FC<{ onNavigate: (target: string) => void }> = ({ onNavigate }) => {
  const { pendingNavTarget, clearPendingNavTarget } = useLms();
  useEffect(() => {
    if (pendingNavTarget) {
      const target = pendingNavTarget;
      clearPendingNavTarget();
      onNavigate(target);
    }
  }, [pendingNavTarget, clearPendingNavTarget, onNavigate]);
  return null;
};

function getCurrentLocation(): { pathname: string; search: string } {
  if (typeof window === 'undefined') return { pathname: '/', search: '' };
  const cleanPath = window.location.pathname.replace(/\/+$/, '') || '/';
  return { pathname: cleanPath, search: window.location.search };
}

export default function App() {
  const [loc, setLoc] = useState(getCurrentLocation);
  const [lastSubmission, setLastSubmission] = useState<SubmissionSummary | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = window.sessionStorage.getItem(SUBMISSION_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SubmissionSummary) : null;
    } catch {
      return null;
    }
  });
  const [enquiryModal, setEnquiryModal] = useState<{
    open: boolean;
    program?: string;
    source?: string;
  }>({ open: false });

  useEffect(() => {
    initOptionalTracking();
    captureAttribution();
    const onPopState = () => {
      setLoc(getCurrentLocation());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (target: string) => {
    const url = new URL(target, window.location.origin);
    const nextPath = url.pathname.replace(/\/+$/, '') || '/';
    const nextSearch = url.search;
    const nextHash = url.hash;
    if (nextPath !== loc.pathname || nextSearch !== loc.search || nextHash !== window.location.hash) {
      window.history.pushState({}, '', `${nextPath}${nextSearch}${nextHash}`);
    }
    setLoc({ pathname: nextPath, search: nextSearch });
    if (nextHash) {
      const targetId = nextHash.slice(1);
      window.setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const openEnquiry = (programTitle: string, source: string) => {
    setEnquiryModal({ open: true, program: programTitle, source });
  };

  const handleEnquirySuccess = (summary: SubmissionSummary) => {
    setLastSubmission(summary);
    setEnquiryModal({ open: false });
    navigate('/thank-you');
  };

  const searchParams = useMemo(() => new URLSearchParams(loc.search), [loc.search]);

  const matchedProgram = useMemo(() => {
    if (!loc.pathname.startsWith('/programs/')) return null;
    const slug = loc.pathname.slice('/programs/'.length);
    return PROGRAMS.find((p) => p.slug === slug) || null;
  }, [loc.pathname]);

  const matchedDigitalProduct = useMemo(() => {
    if (!loc.pathname.startsWith('/digital-products/')) return null;
    const slug = loc.pathname.slice('/digital-products/'.length);
    return DIGITAL_PRODUCTS.find((p) => p.slug === slug) || null;
  }, [loc.pathname]);

  const matchedBlogArticle = useMemo(() => {
    if (!loc.pathname.startsWith('/blog/')) return null;
    const slug = loc.pathname.slice('/blog/'.length);
    return BLOG_ARTICLES.find((a) => a.slug === slug) || null;
  }, [loc.pathname]);

  useEffect(() => {
    let title = `${SITE_CONFIG.brandName} – ${SITE_CONFIG.tagline}`;
    let description = SITE_CONFIG.description;
    let noindex = false;
    let jsonLd: Record<string, unknown> | undefined;

    if (loc.pathname === '/') {
      title = 'DivyaShakti Occult Sciences – Discover the Divine Power';
      description =
        'Explore ancient wisdom, rare occult modalities, live masterclasses and structured spiritual learning programs with DivyaShakti Occult Sciences, Noida, India.';
      jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'EducationalOrganization',
        name: SITE_CONFIG.brandName,
        slogan: SITE_CONFIG.tagline,
        description: SITE_CONFIG.description,
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Noida',
          addressCountry: 'IN',
        },
        sameAs: [
          SITE_CONFIG.socials.instagram,
          SITE_CONFIG.socials.facebook,
          SITE_CONFIG.socials.youtube,
        ],
      };
    } else if (loc.pathname === '/about' || loc.pathname === '/about-us') {
      title = 'About Us | DivyaShakti Occult Sciences';
      description =
        'Learn about DivyaShakti Occult Sciences - our vision, mission, philosophy, ISO 9001:2015 and MSME credentials, live online faculty, and learners across 100+ countries.';
    } else if (loc.pathname === '/offerings') {
      title = 'Our Offerings | DivyaShakti Occult Sciences';
      description =
        'Explore all DivyaShakti Occult Sciences offerings in one place: live workshops, self-paced courses, ₹99 digital remedy guides, and short-term, mid-term, and long-term programs.';
    } else if (loc.pathname === '/programs') {
      title = 'Explore Programs | DivyaShakti Occult Sciences';
      description =
        'Browse short-term masterclasses, 3–7 day specialised workshops, and upcoming occult sciences learning programs including Angel Nitika, Angel Reiki and Money Reiki.';
    } else if (matchedProgram) {
      title = matchedProgram.seoTitle;
      description = matchedProgram.seoDescription;
      jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'Course',
        name: matchedProgram.title,
        description: matchedProgram.shortDescription,
        provider: {
          '@type': 'EducationalOrganization',
          name: SITE_CONFIG.brandName,
        },
        ...(typeof matchedProgram.price === 'number'
          ? {
              offers: {
                '@type': 'Offer',
                price: String(matchedProgram.price),
                priceCurrency: 'INR',
              },
            }
          : {}),
      };
    } else if (loc.pathname === '/courses') {
      title = 'Self-Paced Courses | DivyaShakti Occult Sciences';
      description =
        'Explore upcoming self-paced recorded courses from DivyaShakti Occult Sciences across Angel Reiki, Archangel studies, Angel Nitika and Money Reiki.';
    } else if (loc.pathname === '/digital-products') {
      title = 'Digital Products & Remedy Guides | DivyaShakti Occult Sciences';
      description =
        'Explore ₹99 digital remedy guides from DivyaShakti Occult Sciences: Cumin Seeds Remedies, New Year Remedies, Magical Switch Words & Codes for Success, Camphor Remedies, Coriander Remedies and Cinnamon Wonders Remedies.';
    } else if (matchedDigitalProduct) {
      title = `${matchedDigitalProduct.title} (₹${matchedDigitalProduct.price}) | DivyaShakti Occult Sciences`;
      description = matchedDigitalProduct.summary;
      jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: matchedDigitalProduct.title,
        description: matchedDigitalProduct.summary,
        category: matchedDigitalProduct.category,
        brand: {
          '@type': 'Brand',
          name: SITE_CONFIG.brandName,
        },
        offers: {
          '@type': 'Offer',
          price: String(matchedDigitalProduct.price),
          priceCurrency: 'INR',
          availability: 'https://schema.org/InStock',
        },
      };
    } else if (loc.pathname === '/modalities') {
      title = 'Our Modalities | DivyaShakti Occult Sciences';
      description =
        'Explore the diverse categories and documented entries within the DivyaShakti Occult Sciences learning ecosystem of 100+ specialised modalities.';
    } else if (loc.pathname === '/live-workshops') {
      title = 'Live Workshops & Learning Events | DivyaShakti Occult Sciences';
      description =
        'View live online masterclasses, multi-day group workshops, batch flexibility and upcoming learning events at DivyaShakti Occult Sciences.';
    } else if (loc.pathname === '/resources' || loc.pathname === '/resource') {
      title = 'Resources & Blog Hub | DivyaShakti Occult Sciences';
      description =
        'Explore the DivyaShakti Blog & Learning Journal, all programs, modalities, digital guides, Affiliate Program, Help Center, certificate verification, and policies in one hub.';
      jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'DivyaShakti Occult Sciences Resources',
        description:
          'Central hub linking to the DivyaShakti Blog, programs, modalities, digital remedy guides, partner pages, and learner support tools.',
      };
    } else if (loc.pathname === '/blog') {
      title = 'Blog & Learning Journal | DivyaShakti Occult Sciences';
      description =
        'Read educational articles on Angel Reiki, Angel Nitika traditions, switch words, traditional household remedies, and structured spiritual learning.';
    } else if (matchedBlogArticle) {
      title = `${matchedBlogArticle.title} | DivyaShakti Blog`;
      description = matchedBlogArticle.excerpt;
      jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: matchedBlogArticle.title,
        description: matchedBlogArticle.excerpt,
        articleSection: matchedBlogArticle.category,
        publisher: {
          '@type': 'Organization',
          name: SITE_CONFIG.brandName,
        },
      };
    } else if (loc.pathname === '/community-rules') {
      title = 'Community Rules | DivyaShakti Occult Sciences';
      description =
        'Review our community standards, live session etiquette, privacy expectations, and intellectual property guidelines for DivyaShakti learning spaces.';
    } else if (loc.pathname === '/grievances') {
      title = 'Grievances & Concerns | DivyaShakti Occult Sciences';
      description =
        'Submit a grievance or service concern to DivyaShakti Occult Sciences for fair, respectful, and transparent review.';
    } else if (loc.pathname === '/help-center') {
      title = 'Help Center | DivyaShakti Occult Sciences';
      description =
        'Find answers about live workshops, ₹99 digital remedy guides, Razorpay payments, student portal access, refunds, and certificate verification.';
    } else if (loc.pathname === '/refer-a-friend') {
      title = 'Refer a Friend | DivyaShakti Occult Sciences';
      description =
        'Share DivyaShakti Occult Sciences with friends and family interested in live masterclasses, workshops, and traditional remedy guides.';
    } else if (
      loc.pathname === '/affiliate-program' ||
      loc.pathname === '/affiliate' ||
      loc.pathname === '/partners'
    ) {
      title = 'Affiliate Program | DivyaShakti Occult Sciences';
      description =
        'Join the DivyaShakti Occult Sciences Affiliate Partner Program. Share authentic live masterclasses, workshops, and ₹99 digital remedy guides and earn up to 25% referral commissions.';
      jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: 'DivyaShakti Occult Sciences Affiliate Program',
        description:
          'Partner with DivyaShakti Occult Sciences to share structured occult sciences programs and earn referral commissions on eligible enrollments.',
      };
    } else if (
      loc.pathname === '/become-instructor' ||
      loc.pathname === '/become-an-instructor' ||
      loc.pathname === '/teach-with-us'
    ) {
      title = 'Become an Instructor | DivyaShakti Occult Sciences';
      description =
        'Come teach with DivyaShakti Occult Sciences. Share authentic occult modalities through live masterclasses, workshops, LMS courses, or PDF guides with learners across 100+ countries.';
      jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: 'Become an Instructor - DivyaShakti Occult Sciences',
        description:
          'Apply to teach live occult sciences masterclasses, workshops, and recorded courses with DivyaShakti Occult Sciences.',
      };
    } else if (loc.pathname === '/testimonials') {
      title = 'Testimonials | DivyaShakti Occult Sciences';
      description =
        'Explore our verification standards and share your honest learning reflection with DivyaShakti Occult Sciences.';
    } else if (loc.pathname === '/contact') {
      title = 'Contact Us | DivyaShakti Occult Sciences';
      description =
        'Connect with DivyaShakti Occult Sciences in Noida, India for program enquiries, upcoming live batch details and spiritual learning guidance.';
    } else if (loc.pathname === '/thank-you') {
      title = 'Thank You | DivyaShakti Occult Sciences';
      noindex = true;
    } else if (loc.pathname === '/privacy-policy') {
      title = 'Privacy Policy | DivyaShakti Occult Sciences';
      description =
        'Read how DivyaShakti Occult Sciences collects, uses, and safeguards personal information submitted through our website.';
    } else if (loc.pathname === '/terms-and-conditions') {
      title = 'Terms and Conditions | DivyaShakti Occult Sciences';
      description =
        'Review the terms and conditions governing the DivyaShakti Occult Sciences website, courses, workshops, and digital offerings.';
    } else if (loc.pathname === '/login' || loc.pathname === '/signup' || loc.pathname === '/auth') {
      title =
        loc.pathname === '/signup'
          ? 'Create Student Account | DivyaShakti Occult Sciences'
          : 'Sign In | DivyaShakti Occult Sciences';
      description =
        'Sign in or create your student account to access self-paced courses, quizzes, certificates, and role-based LMS dashboards.';
      noindex = true;
    } else if (loc.pathname === '/dashboard' || loc.pathname === '/portal') {
      title = 'LMS Portal | DivyaShakti Occult Sciences';
      description = 'Access your Student, Admin, or Super Admin dashboard, self-paced courses, quizzes, and certificates.';
      noindex = true;
    } else if (loc.pathname === '/checkout') {
      title = 'Secure Checkout | DivyaShakti Occult Sciences';
      description = 'Complete your order securely via Razorpay with instant email delivery.';
      noindex = true;
    } else if (loc.pathname === '/pay-now' || loc.pathname === '/pay' || loc.pathname === '/payment') {
      title = 'Pay Now - Official Course Fee Payment | DivyaShakti Occult Sciences';
      description =
        'Pay your DivyaShakti Occult Sciences course fee via Online Payment, Direct Bank Transfer (NEFT/IMPS/RTGS), or UPI and confirm your receipt.';
    } else if (loc.pathname === '/verify-certificate') {
      title = 'Verify Certificate | DivyaShakti Occult Sciences';
      description = 'Verify the authenticity of a DivyaShakti Occult Sciences certificate ID.';
    } else if (loc.pathname === '/refund-policy') {
      title = 'Refund Policy | DivyaShakti Occult Sciences';
      description =
        'Understand enrollment, digital product, and duplicate transaction reconciliation terms at DivyaShakti Occult Sciences.';
    } else if (loc.pathname === '/disclaimer') {
      title = 'Disclaimer | DivyaShakti Occult Sciences';
      description =
        'Read the educational, spiritual practice, certification scope, and general reliance disclaimer for DivyaShakti Occult Sciences.';
    } else {
      title = 'Page Not Found | DivyaShakti Occult Sciences';
      noindex = true;
    }

    applyPageSeo({ title, description, path: loc.pathname, noindex, jsonLd });
    trackPageView(loc.pathname, title);
  }, [loc.pathname, matchedProgram, matchedDigitalProduct, matchedBlogArticle]);

  let content: React.ReactNode;

  if (loc.pathname === '/') {
    content = <HomePage onNavigate={navigate} onOpenEnquiry={openEnquiry} />;
  } else if (loc.pathname === '/about' || loc.pathname === '/about-us') {
    content = <AboutPage onNavigate={navigate} />;
  } else if (loc.pathname === '/offerings') {
    content = <OfferingsPage onNavigate={navigate} onOpenEnquiry={openEnquiry} />;
  } else if (loc.pathname === '/programs') {
    content = (
      <ProgramsPage
        onNavigate={navigate}
        initialDuration={searchParams.get('duration') || undefined}
      />
    );
  } else if (matchedProgram) {
    content = (
      <ProgramDetailPage
        program={matchedProgram}
        onNavigate={navigate}
        onOpenEnquiry={openEnquiry}
      />
    );
  } else if (loc.pathname === '/courses') {
    content = <CoursesPage onNavigate={navigate} onOpenEnquiry={openEnquiry} />;
  } else if (loc.pathname === '/digital-products') {
    content = <DigitalProductsPage onNavigate={navigate} onOpenEnquiry={openEnquiry} />;
  } else if (matchedDigitalProduct) {
    content = (
      <DigitalProductDetailPage
        product={matchedDigitalProduct}
        onNavigate={navigate}
      />
    );
  } else if (loc.pathname === '/modalities') {
    content = (
      <ModalitiesPage
        onNavigate={navigate}
        initialCategory={searchParams.get('category') || undefined}
      />
    );
  } else if (loc.pathname === '/live-workshops') {
    content = <LiveWorkshopsPage onNavigate={navigate} onOpenEnquiry={openEnquiry} />;
  } else if (loc.pathname === '/resources' || loc.pathname === '/resource') {
    content = <ResourcesPage onNavigate={navigate} />;
  } else if (loc.pathname === '/blog') {
    content = <BlogPage onNavigate={navigate} />;
  } else if (matchedBlogArticle) {
    content = <BlogArticlePage article={matchedBlogArticle} onNavigate={navigate} />;
  } else if (loc.pathname === '/community-rules') {
    content = <CommunityRulesPage onNavigate={navigate} />;
  } else if (loc.pathname === '/grievances') {
    content = <GrievancesPage />;
  } else if (loc.pathname === '/help-center') {
    content = <HelpCenterPage onNavigate={navigate} />;
  } else if (loc.pathname === '/refer-a-friend') {
    content = <ReferAFriendPage onNavigate={navigate} />;
  } else if (
    loc.pathname === '/affiliate-program' ||
    loc.pathname === '/affiliate' ||
    loc.pathname === '/partners'
  ) {
    content = <AffiliateProgramPage onNavigate={navigate} />;
  } else if (
    loc.pathname === '/become-instructor' ||
    loc.pathname === '/become-an-instructor' ||
    loc.pathname === '/teach-with-us'
  ) {
    content = <BecomeInstructorPage onNavigate={navigate} />;
  } else if (loc.pathname === '/testimonials') {
    content = <TestimonialsPage onNavigate={navigate} />;
  } else if (loc.pathname === '/contact') {
    content = <ContactPage onNavigate={navigate} onSuccess={handleEnquirySuccess} />;
  } else if (loc.pathname === '/thank-you') {
    content = <ThankYouView summary={lastSubmission} onNavigate={navigate} />;
  } else if (loc.pathname === '/privacy-policy') {
    content = <PrivacyPolicyPage onNavigate={navigate} />;
  } else if (loc.pathname === '/terms-and-conditions') {
    content = <TermsAndConditionsPage onNavigate={navigate} />;
  } else if (loc.pathname === '/login' || loc.pathname === '/signup' || loc.pathname === '/auth') {
    const modeParam = searchParams.get('mode');
    const resolvedMode =
      modeParam === 'forgot'
        ? 'forgot'
        : loc.pathname === '/signup' || modeParam === 'signup'
          ? 'signup'
          : 'signin';
    content = (
      <AuthPage
        initialMode={resolvedMode}
        enrollCourseId={searchParams.get('enroll') || undefined}
        onNavigate={navigate}
      />
    );
  } else if (loc.pathname === '/dashboard' || loc.pathname === '/portal') {
    content = (
      <DashboardPage
        onNavigate={navigate}
        initialCourseId={searchParams.get('course') || undefined}
      />
    );
  } else if (loc.pathname === '/checkout') {
    const modeParam = searchParams.get('mode') === 'express' ? 'express' : 'cart';
    const qtyParam = Number(searchParams.get('qty') || '1');
    content = (
      <CheckoutPage
        onNavigate={navigate}
        mode={modeParam}
        expressSlug={searchParams.get('item') || undefined}
        expressQty={Number.isFinite(qtyParam) && qtyParam > 0 ? qtyParam : 1}
      />
    );
  } else if (loc.pathname === '/pay-now' || loc.pathname === '/pay' || loc.pathname === '/payment') {
    content = <PayNowPage onNavigate={navigate} />;
  } else if (loc.pathname === '/verify-certificate') {
    content = <VerifyCertificatePage />;
  } else if (loc.pathname === '/refund-policy') {
    content = <RefundPolicyPage onNavigate={navigate} />;
  } else if (loc.pathname === '/disclaimer') {
    content = <DisclaimerPage onNavigate={navigate} />;
  } else {
    content = <NotFoundView onNavigate={navigate} />;
  }

  return (
    <LmsProvider>
      <CartProvider>
        <LmsNavBridge onNavigate={navigate} />
        <SiteLoader />
        <SiteLayout currentPath={loc.pathname} onNavigate={navigate}>
          {content}
        </SiteLayout>
        <FloatingActions onNavigate={navigate} />
        <SocialProofToast
          currentPath={loc.pathname}
          matchedProgram={matchedProgram}
          matchedDigitalProduct={matchedDigitalProduct}
          onNavigate={navigate}
        />
        <CartDrawer onNavigate={navigate} />
        <EnquiryModal
          open={enquiryModal.open}
          initialProgram={enquiryModal.program}
          source={enquiryModal.source}
          onClose={() => setEnquiryModal({ open: false })}
          onSuccess={handleEnquirySuccess}
        />
      </CartProvider>
    </LmsProvider>
  );
}
