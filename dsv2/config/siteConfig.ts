export interface SiteConfig {
  brandName: string;
  shortBrandName: string;
  tagline: string;
  philosophy: string;
  location: string;
  description: string;
  credentials: {
    label: string;
    detail: string;
  }[];
  assets: {
    logoUrl: string;
    logoUrlLight: string;
    socialLogoUrl: string;
    faviconUrl: string;
    heroMainArt: string;
    heroSecondaryArt: string;
    introAngelicArt: string;
    angelNitikaArt: string;
    moneyReikiArt: string;
    longTermWisdomArt: string;
    archangelMichaelArt: string;
    offerCelestialArt: string;
    finalCtaSanctuaryArt: string;
    remedyCuminSeeds: string;
    remedyNewYear: string;
    remedySwitchWords: string;
    remedyCamphor: string;
    remedyCoriander: string;
    remedyCinnamon: string;
    heroBookSwitchWords: string;
    heroBookNewYear: string;
    heroBookCuminSeeds: string;
    heroBookSwitchWordsLight: string;
    heroBookNewYearLight: string;
    heroBookCuminSeedsLight: string;
  };
  integrations: {
    whatsappNumber: string;
    whatsappCommunityUrl: string;
    supportEmail: string;
    businessPhone: string;
    businessAddress: string;
    metaPixelId: string;
    gaMeasurementId: string;
    gtmContainerId: string;
    paymentGatewayUrls: Record<string, string>;
    phonePeUrl: string;
    razorpayUrl: string;
    payuUrl: string;
    paypalUrl: string;
    upiId: string;
    upiQrImageUrl: string;
    bankDetails: {
      accountHolder: string;
      accountNumber: string;
      accountType: string;
      bankName: string;
      ifscCode: string;
      branch: string;
      swiftCode: string;
    };
  };
  socials: {
    facebook: string;
    instagram: string;
    youtube: string;
    googleBusiness: string;
  };
}

export const SITE_CONFIG: SiteConfig = {
  brandName: 'DivyaShakti Occult Sciences',
  shortBrandName: 'DivyaShakti',
  tagline: 'Discover the Divine Power.',
  philosophy: 'Ancient Wisdom. Rare Modalities. Modern Learning.',
  location: 'Delhi, India',
  description:
    'A dedicated Occult Sciences learning platform bringing together rare, specialised and authentic Occult Modalities from different traditions.',
  credentials: [
    {
      label: 'MSME Registered',
      detail: 'Recognised under Micro, Small and Medium Enterprises, India.',
    },
    {
      label: 'ISO 9001:2015 Certified',
      detail: 'Committed to structured educational delivery and quality standards.',
    },
    {
      label: 'Based in Delhi, India',
      detail: 'Serving curious learners, spiritual seekers and practitioners online.',
    },
  ],
  assets: {
    logoUrl: process.env.NEXT_PUBLIC_DIVYASHAKTI_LOGO_URL || '/assets/images/divyashakti-logo.png?v=3',
    logoUrlLight: process.env.NEXT_PUBLIC_DIVYASHAKTI_LOGO_LIGHT_URL || '/assets/images/divyashakti-logo-light.png?v=1',
    socialLogoUrl: '/assets/images/divyashakti-social-logo.png',
    faviconUrl: '/assets/images/divyashakti-favicon.png',
    heroMainArt: '/src/assets/images/hero_three_angels_1798342683781.jpg',
    heroSecondaryArt: '/src/assets/images/hero_classical_angel_1798339626943.jpg',
    introAngelicArt: '/src/assets/images/intro_angelic_light_1798339625257.jpg',
    angelNitikaArt: '/src/assets/images/program_angel_nitika_1798359030378.jpg',
    moneyReikiArt: '/src/assets/images/program_money_reiki_1798359030558.jpg',
    longTermWisdomArt: '/src/assets/images/category_longterm_wisdom_1798359031126.jpg',
    archangelMichaelArt: '/src/assets/images/bonus_archangel_michael_1798339629037.jpg',
    offerCelestialArt: '/src/assets/images/offer_celestial_gold_1798339627661.jpg',
    finalCtaSanctuaryArt: '/src/assets/images/final_cta_sanctuary_1798339627700.jpg',
    remedyCuminSeeds: '/src/assets/images/remedy_cumin_seeds_1798366073013.jpg',
    remedyNewYear: '/src/assets/images/remedy_new_year_1798366072567.jpg',
    remedySwitchWords: '/src/assets/images/remedy_switch_words_1798366074299.jpg',
    remedyCamphor: '/src/assets/images/remedy_camphor_1798366073255.jpg',
    remedyCoriander: '/src/assets/images/remedy_coriander_1798366074058.jpg',
    remedyCinnamon: '/src/assets/images/remedy_cinnamon_1798366074986.jpg',
    heroBookSwitchWords: '/src/assets/images/hero_book_switch_words_1798429183697.jpg',
    heroBookNewYear: '/src/assets/images/hero_book_new_year_1798429184338.jpg',
    heroBookCuminSeeds: '/src/assets/images/hero_book_cumin_seeds_v2_1798429209202.jpg',
    heroBookSwitchWordsLight: '/src/assets/images/hero_book_switch_words_light_1798559409333.jpg',
    heroBookNewYearLight: '/src/assets/images/hero_book_new_year_light_1798559410138.jpg',
    heroBookCuminSeedsLight: '/src/assets/images/hero_book_cumin_seeds_light_1798559409532.jpg',
  },
  integrations: {
    whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '',
    whatsappCommunityUrl: process.env.NEXT_PUBLIC_WHATSAPP_COMMUNITY_URL || '',
    supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || '',
    businessPhone: process.env.NEXT_PUBLIC_BUSINESS_PHONE || '',
    businessAddress: '',
    metaPixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID || '',
    gaMeasurementId: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || '',
    gtmContainerId: process.env.NEXT_PUBLIC_GTM_CONTAINER_ID || '',
    paymentGatewayUrls: {
      'angel-nitika-activation': process.env.NEXT_PUBLIC_ANGEL_NITIKA_PAYMENT_URL || '',
      'angel-reiki-healing':
        process.env.NEXT_PUBLIC_ANGEL_REIKI_PAYMENT_URL ||
        process.env.NEXT_PUBLIC_PAYMENT_GATEWAY_URL ||
        '',
      'money-reiki': process.env.NEXT_PUBLIC_MONEY_REIKI_PAYMENT_URL || '',
      'swar-vigyan': process.env.NEXT_PUBLIC_SWAR_VIGYAN_PAYMENT_URL || '',
      'pendulum-dowsing': process.env.NEXT_PUBLIC_PENDULUM_DOWSING_PAYMENT_URL || '',
      'cumin-seeds-remedies': process.env.NEXT_PUBLIC_CUMIN_REMEDIES_PAYMENT_URL || '',
      'new-year-remedies': process.env.NEXT_PUBLIC_NEW_YEAR_REMEDIES_PAYMENT_URL || '',
      'magical-switch-words-codes-for-success':
        process.env.NEXT_PUBLIC_SWITCH_WORDS_PAYMENT_URL || '',
      'camphor-remedies': process.env.NEXT_PUBLIC_CAMPHOR_REMEDIES_PAYMENT_URL || '',
      'coriander-remedies': process.env.NEXT_PUBLIC_CORIANDER_REMEDIES_PAYMENT_URL || '',
      'cinnamon-wonders-remedies': process.env.NEXT_PUBLIC_CINNAMON_REMEDIES_PAYMENT_URL || '',
    },
    phonePeUrl: process.env.NEXT_PUBLIC_PHONEPE_PAYMENT_URL || '',
    razorpayUrl: process.env.NEXT_PUBLIC_RAZORPAY_PAYMENT_URL || '',
    payuUrl: process.env.NEXT_PUBLIC_PAYU_PAYMENT_URL || '',
    paypalUrl: process.env.NEXT_PUBLIC_PAYPAL_PAYMENT_URL || '',
    upiId: process.env.NEXT_PUBLIC_UPI_ID || '',
    upiQrImageUrl: process.env.NEXT_PUBLIC_UPI_QR_IMAGE_URL || '',
    bankDetails: {
      accountHolder: process.env.NEXT_PUBLIC_BANK_ACCOUNT_HOLDER || '',
      accountNumber: process.env.NEXT_PUBLIC_BANK_ACCOUNT_NUMBER || '',
      accountType: process.env.NEXT_PUBLIC_BANK_ACCOUNT_TYPE || '',
      bankName: process.env.NEXT_PUBLIC_BANK_NAME || '',
      ifscCode: process.env.NEXT_PUBLIC_BANK_IFSC || '',
      branch: process.env.NEXT_PUBLIC_BANK_BRANCH || '',
      swiftCode: process.env.NEXT_PUBLIC_BANK_SWIFT || '',
    },
  },
  socials: {
    facebook: 'https://www.facebook.com/discoverdivyashakti/',
    instagram: 'https://www.instagram.com/discoverdivyashakti/',
    youtube: 'https://www.youtube.com/@DiscoverDivyaShakti',
    googleBusiness: process.env.NEXT_PUBLIC_GOOGLE_BUSINESS_URL || '',
  },
};

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function getWhatsAppEnquiryUrl(subject?: string): string | null {
  const digits = SITE_CONFIG.integrations.whatsappNumber.replace(/\D+/g, '');
  if (digits.length < 10) return null;
  const fullNumber = digits.length === 10 ? `91${digits}` : digits;
  const topic = subject ? ` regarding ${subject}` : '';
  const message = encodeURIComponent(
    `Hello ${SITE_CONFIG.brandName}, I would like to enquire${topic}.`,
  );
  return `https://wa.me/${fullNumber}?text=${message}`;
}
