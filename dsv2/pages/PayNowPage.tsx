import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  Landmark,
  Loader2,
  ShieldCheck,
  X,
} from 'lucide-react';
import { getWhatsAppEnquiryUrl, SITE_CONFIG } from '../config/siteConfig';
import { normalizeIndianPhone, submitEnquiry } from '../utils/enquiry';
import { makeNavHandler, type NavigateFn } from '../components/SharedUI';

interface PayNowPageProps {
  onNavigate: NavigateFn;
}

type TransferKind = 'local' | 'swift';

interface CurrencyOption {
  code: string;
  country: string;
  iso: string;
  transferType: TransferKind;
  fields: { label: string; value: string }[];
}

const LOCAL_CURRENCIES: CurrencyOption[] = [
  {
    code: 'USD',
    country: 'United States',
    iso: 'US',
    transferType: 'local',
    fields: [
      { label: 'Account holder', value: 'Shared on request' },
      { label: 'Routing number (ACH)', value: 'Shared on request' },
      { label: 'Account number', value: 'Shared on request' },
      { label: 'Account type', value: 'Shared on request' },
      { label: 'Bank name', value: 'Shared on request' },
      { label: 'Bank address', value: 'Shared on request' },
    ],
  },
  {
    code: 'EUR',
    country: 'Europe',
    iso: 'EU',
    transferType: 'local',
    fields: [
      { label: 'Account holder', value: 'Shared on request' },
      { label: 'IBAN', value: 'Shared on request' },
      { label: 'BIC / SWIFT', value: 'Shared on request' },
      { label: 'Bank name', value: 'Shared on request' },
      { label: 'Bank address', value: 'Shared on request' },
    ],
  },
  {
    code: 'GBP',
    country: 'United Kingdom',
    iso: 'GB',
    transferType: 'local',
    fields: [
      { label: 'Account holder', value: 'Shared on request' },
      { label: 'Sort code', value: 'Shared on request' },
      { label: 'Account number', value: 'Shared on request' },
      { label: 'IBAN', value: 'Shared on request' },
      { label: 'Bank name', value: 'Shared on request' },
    ],
  },
  {
    code: 'AUD',
    country: 'Australia',
    iso: 'AU',
    transferType: 'local',
    fields: [
      { label: 'Account holder', value: 'Shared on request' },
      { label: 'BSB code', value: 'Shared on request' },
      { label: 'Account number', value: 'Shared on request' },
      { label: 'Bank name', value: 'Shared on request' },
    ],
  },
  {
    code: 'NZD',
    country: 'New Zealand',
    iso: 'NZ',
    transferType: 'local',
    fields: [
      { label: 'Account holder', value: 'Shared on request' },
      { label: 'Account number', value: 'Shared on request' },
      { label: 'Bank name', value: 'Shared on request' },
    ],
  },
  {
    code: 'CAD',
    country: 'Canada',
    iso: 'CA',
    transferType: 'local',
    fields: [
      { label: 'Account holder', value: 'Shared on request' },
      { label: 'Institution number', value: 'Shared on request' },
      { label: 'Transit number', value: 'Shared on request' },
      { label: 'Account number', value: 'Shared on request' },
      { label: 'Bank name', value: 'Shared on request' },
    ],
  },
  {
    code: 'HKD',
    country: 'Hong Kong',
    iso: 'HK',
    transferType: 'local',
    fields: [
      { label: 'Account holder', value: 'Shared on request' },
      { label: 'Bank code', value: 'Shared on request' },
      { label: 'Account number', value: 'Shared on request' },
      { label: 'Bank name', value: 'Shared on request' },
    ],
  },
  {
    code: 'HUF',
    country: 'Hungary',
    iso: 'HU',
    transferType: 'local',
    fields: [
      { label: 'Account holder', value: 'Shared on request' },
      { label: 'Account number (GIRO)', value: 'Shared on request' },
      { label: 'Bank name', value: 'Shared on request' },
    ],
  },
  {
    code: 'PHP',
    country: 'Philippines',
    iso: 'PH',
    transferType: 'local',
    fields: [
      { label: 'Account holder', value: 'Shared on request' },
      { label: 'Account number', value: 'Shared on request' },
      { label: 'Bank name', value: 'Shared on request' },
    ],
  },
  {
    code: 'SGD',
    country: 'Singapore',
    iso: 'SG',
    transferType: 'local',
    fields: [
      { label: 'Account holder', value: 'Shared on request' },
      { label: 'Bank code', value: 'Shared on request' },
      { label: 'Account number', value: 'Shared on request' },
      { label: 'Bank name', value: 'Shared on request' },
    ],
  },
];

const SWIFT_CURRENCIES: CurrencyOption[] = [
  {
    code: 'AED',
    country: 'United Arab Emirates',
    iso: 'AE',
    transferType: 'swift',
    fields: [
      { label: 'Account holder', value: 'Shared on request' },
      { label: 'SWIFT / BIC', value: 'Shared on request' },
      { label: 'IBAN / Account number', value: 'Shared on request' },
      { label: 'Bank name', value: 'Shared on request' },
    ],
  },
  {
    code: 'CHF',
    country: 'Switzerland',
    iso: 'CH',
    transferType: 'swift',
    fields: [
      { label: 'Account holder', value: 'Shared on request' },
      { label: 'SWIFT / BIC', value: 'Shared on request' },
      { label: 'IBAN', value: 'Shared on request' },
      { label: 'Bank name', value: 'Shared on request' },
    ],
  },
  {
    code: 'CNY',
    country: 'China',
    iso: 'CN',
    transferType: 'swift',
    fields: [
      { label: 'Account holder', value: 'Shared on request' },
      { label: 'SWIFT / BIC', value: 'Shared on request' },
      { label: 'Account number', value: 'Shared on request' },
      { label: 'Bank name', value: 'Shared on request' },
    ],
  },
  {
    code: 'CZK',
    country: 'Czech Republic',
    iso: 'CZ',
    transferType: 'swift',
    fields: [
      { label: 'Account holder', value: 'Shared on request' },
      { label: 'SWIFT / BIC', value: 'Shared on request' },
      { label: 'IBAN', value: 'Shared on request' },
      { label: 'Bank name', value: 'Shared on request' },
    ],
  },
  {
    code: 'DKK',
    country: 'Denmark',
    iso: 'DK',
    transferType: 'swift',
    fields: [
      { label: 'Account holder', value: 'Shared on request' },
      { label: 'SWIFT / BIC', value: 'Shared on request' },
      { label: 'IBAN', value: 'Shared on request' },
      { label: 'Bank name', value: 'Shared on request' },
    ],
  },
  {
    code: 'ILS',
    country: 'Israel',
    iso: 'IL',
    transferType: 'swift',
    fields: [
      { label: 'Account holder', value: 'Shared on request' },
      { label: 'SWIFT / BIC', value: 'Shared on request' },
      { label: 'IBAN', value: 'Shared on request' },
      { label: 'Bank name', value: 'Shared on request' },
    ],
  },
  {
    code: 'JPY',
    country: 'Japan',
    iso: 'JP',
    transferType: 'swift',
    fields: [
      { label: 'Account holder', value: 'Shared on request' },
      { label: 'SWIFT / BIC', value: 'Shared on request' },
      { label: 'Account number', value: 'Shared on request' },
      { label: 'Bank name', value: 'Shared on request' },
    ],
  },
  {
    code: 'NOK',
    country: 'Norway',
    iso: 'NO',
    transferType: 'swift',
    fields: [
      { label: 'Account holder', value: 'Shared on request' },
      { label: 'SWIFT / BIC', value: 'Shared on request' },
      { label: 'IBAN', value: 'Shared on request' },
      { label: 'Bank name', value: 'Shared on request' },
    ],
  },
  {
    code: 'PLN',
    country: 'Poland',
    iso: 'PL',
    transferType: 'swift',
    fields: [
      { label: 'Account holder', value: 'Shared on request' },
      { label: 'SWIFT / BIC', value: 'Shared on request' },
      { label: 'IBAN', value: 'Shared on request' },
      { label: 'Bank name', value: 'Shared on request' },
    ],
  },
  {
    code: 'SEK',
    country: 'Sweden',
    iso: 'SE',
    transferType: 'swift',
    fields: [
      { label: 'Account holder', value: 'Shared on request' },
      { label: 'SWIFT / BIC', value: 'Shared on request' },
      { label: 'IBAN', value: 'Shared on request' },
      { label: 'Bank name', value: 'Shared on request' },
    ],
  },
  {
    code: 'UGX',
    country: 'Uganda',
    iso: 'UG',
    transferType: 'swift',
    fields: [
      { label: 'Account holder', value: 'Shared on request' },
      { label: 'SWIFT / BIC', value: 'Shared on request' },
      { label: 'Account number', value: 'Shared on request' },
      { label: 'Bank name', value: 'Shared on request' },
    ],
  },
  {
    code: 'ZAR',
    country: 'South Africa',
    iso: 'ZA',
    transferType: 'swift',
    fields: [
      { label: 'Account holder', value: 'Shared on request' },
      { label: 'SWIFT / BIC', value: 'Shared on request' },
      { label: 'Account number', value: 'Shared on request' },
      { label: 'Bank name', value: 'Shared on request' },
    ],
  },
];

const ALL_CURRENCIES = [...LOCAL_CURRENCIES, ...SWIFT_CURRENCIES];

function CircularFlag({ iso }: { iso: string }) {
  return (
    <span className="ds-pn-flag" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="18" height="18">
        {iso === 'US' && (
          <>
            <rect width="24" height="24" fill="#B22234" />
            <rect y="3" width="24" height="2" fill="#FFFFFF" />
            <rect y="7" width="24" height="2" fill="#FFFFFF" />
            <rect y="11" width="24" height="2" fill="#FFFFFF" />
            <rect y="15" width="24" height="2" fill="#FFFFFF" />
            <rect y="19" width="24" height="2" fill="#FFFFFF" />
            <rect width="12" height="13" fill="#3C3B6E" />
            <circle cx="3" cy="3.5" r="0.9" fill="#FFF" />
            <circle cx="6.5" cy="3.5" r="0.9" fill="#FFF" />
            <circle cx="9.5" cy="3.5" r="0.9" fill="#FFF" />
            <circle cx="4.8" cy="6.8" r="0.9" fill="#FFF" />
            <circle cx="8.2" cy="6.8" r="0.9" fill="#FFF" />
            <circle cx="3" cy="10" r="0.9" fill="#FFF" />
            <circle cx="6.5" cy="10" r="0.9" fill="#FFF" />
            <circle cx="9.5" cy="10" r="0.9" fill="#FFF" />
          </>
        )}
        {iso === 'EU' && (
          <>
            <rect width="24" height="24" fill="#003399" />
            <circle cx="12" cy="6" r="1.1" fill="#FFCC00" />
            <circle cx="16.2" cy="7.8" r="1.1" fill="#FFCC00" />
            <circle cx="18" cy="12" r="1.1" fill="#FFCC00" />
            <circle cx="16.2" cy="16.2" r="1.1" fill="#FFCC00" />
            <circle cx="12" cy="18" r="1.1" fill="#FFCC00" />
            <circle cx="7.8" cy="16.2" r="1.1" fill="#FFCC00" />
            <circle cx="6" cy="12" r="1.1" fill="#FFCC00" />
            <circle cx="7.8" cy="7.8" r="1.1" fill="#FFCC00" />
          </>
        )}
        {iso === 'GB' && (
          <>
            <rect width="24" height="24" fill="#012169" />
            <path d="M0 0L24 24M24 0L0 24" stroke="#FFF" strokeWidth="4.2" />
            <path d="M0 0L24 24M24 0L0 24" stroke="#C8102E" strokeWidth="2" />
            <path d="M12 0V24M0 12H24" stroke="#FFF" strokeWidth="6" />
            <path d="M12 0V24M0 12H24" stroke="#C8102E" strokeWidth="3.2" />
          </>
        )}
        {iso === 'AU' && (
          <>
            <rect width="24" height="24" fill="#012169" />
            <rect width="12" height="12" fill="#012169" />
            <path d="M6 0V12M0 6H12" stroke="#FFF" strokeWidth="3" />
            <path d="M6 0V12M0 6H12" stroke="#C8102E" strokeWidth="1.6" />
            <circle cx="18" cy="8" r="1.2" fill="#FFF" />
            <circle cx="16" cy="15" r="1.4" fill="#FFF" />
            <circle cx="20" cy="14" r="1" fill="#FFF" />
            <circle cx="7" cy="18" r="1.7" fill="#FFF" />
          </>
        )}
        {iso === 'NZ' && (
          <>
            <rect width="24" height="24" fill="#012169" />
            <path d="M6 0V12M0 6H12" stroke="#FFF" strokeWidth="3" />
            <path d="M6 0V12M0 6H12" stroke="#C8102E" strokeWidth="1.6" />
            <circle cx="18" cy="7" r="1.4" fill="#CC142B" stroke="#FFF" strokeWidth="0.6" />
            <circle cx="16" cy="12" r="1.3" fill="#CC142B" stroke="#FFF" strokeWidth="0.6" />
            <circle cx="20" cy="12" r="1.3" fill="#CC142B" stroke="#FFF" strokeWidth="0.6" />
            <circle cx="18" cy="18" r="1.5" fill="#CC142B" stroke="#FFF" strokeWidth="0.6" />
          </>
        )}
        {iso === 'CA' && (
          <>
            <rect width="24" height="24" fill="#FFFFFF" />
            <rect width="6" height="24" fill="#D80621" />
            <rect x="18" width="6" height="24" fill="#D80621" />
            <path d="M12 6L13.5 10L16 9.5L14.5 12L16.5 14L13 13.8L12.5 17H11.5L11 13.8L7.5 14L9.5 12L8 9.5L10.5 10Z" fill="#D80621" />
          </>
        )}
        {iso === 'HK' && (
          <>
            <rect width="24" height="24" fill="#DE2910" />
            <circle cx="12" cy="12" r="4.8" fill="#FFFFFF" />
            <circle cx="12" cy="12" r="1.8" fill="#DE2910" />
          </>
        )}
        {iso === 'HU' && (
          <>
            <rect width="24" height="8" y="0" fill="#CE2939" />
            <rect width="24" height="8" y="8" fill="#FFFFFF" />
            <rect width="24" height="8" y="16" fill="#477050" />
          </>
        )}
        {iso === 'PH' && (
          <>
            <rect width="24" height="12" y="0" fill="#0038A8" />
            <rect width="24" height="12" y="12" fill="#CE1126" />
            <polygon points="0,0 11,12 0,24" fill="#FFFFFF" />
            <circle cx="4.2" cy="12" r="2" fill="#FCD116" />
          </>
        )}
        {iso === 'SG' && (
          <>
            <rect width="24" height="12" y="0" fill="#EF3340" />
            <rect width="24" height="12" y="12" fill="#FFFFFF" />
            <circle cx="8" cy="6.2" r="3.4" fill="#FFFFFF" />
            <circle cx="9.2" cy="6.2" r="2.8" fill="#EF3340" />
          </>
        )}
        {iso === 'AE' && (
          <>
            <rect width="24" height="8" y="0" fill="#00732F" />
            <rect width="24" height="8" y="8" fill="#FFFFFF" />
            <rect width="24" height="8" y="16" fill="#000000" />
            <rect width="7" height="24" x="0" fill="#FF0000" />
          </>
        )}
        {iso === 'CH' && (
          <>
            <rect width="24" height="24" fill="#D52B1E" />
            <rect x="10" y="5" width="4" height="14" fill="#FFFFFF" />
            <rect x="5" y="10" width="14" height="4" fill="#FFFFFF" />
          </>
        )}
        {iso === 'CN' && (
          <>
            <rect width="24" height="24" fill="#DE2910" />
            <circle cx="7.5" cy="8.5" r="3" fill="#FFDE00" />
            <circle cx="13" cy="6" r="1" fill="#FFDE00" />
            <circle cx="14.5" cy="9.5" r="1" fill="#FFDE00" />
            <circle cx="12.5" cy="12.5" r="1" fill="#FFDE00" />
          </>
        )}
        {iso === 'CZ' && (
          <>
            <rect width="24" height="12" y="0" fill="#FFFFFF" />
            <rect width="24" height="12" y="12" fill="#D7141A" />
            <polygon points="0,0 12,12 0,24" fill="#11457E" />
          </>
        )}
        {iso === 'DK' && (
          <>
            <rect width="24" height="24" fill="#C60C30" />
            <rect x="8" width="3.5" height="24" fill="#FFFFFF" />
            <rect y="10.2" width="24" height="3.5" fill="#FFFFFF" />
          </>
        )}
        {iso === 'IL' && (
          <>
            <rect width="24" height="24" fill="#FFFFFF" />
            <rect y="3" width="24" height="3" fill="#0038B8" />
            <rect y="18" width="24" height="3" fill="#0038B8" />
            <polygon points="12,7.5 16,14.5 8,14.5" fill="none" stroke="#0038B8" strokeWidth="1.2" />
            <polygon points="12,16.5 16,9.5 8,9.5" fill="none" stroke="#0038B8" strokeWidth="1.2" />
          </>
        )}
        {iso === 'JP' && (
          <>
            <rect width="24" height="24" fill="#FFFFFF" />
            <circle cx="12" cy="12" r="5.6" fill="#BC002D" />
          </>
        )}
        {iso === 'NO' && (
          <>
            <rect width="24" height="24" fill="#BA0C2F" />
            <rect x="7" width="5" height="24" fill="#FFFFFF" />
            <rect y="9.5" width="24" height="5" fill="#FFFFFF" />
            <rect x="8.2" width="2.6" height="24" fill="#00205B" />
            <rect y="10.7" width="24" height="2.6" fill="#00205B" />
          </>
        )}
        {iso === 'PL' && (
          <>
            <rect width="24" height="12" y="0" fill="#FFFFFF" />
            <rect width="24" height="12" y="12" fill="#DC143C" />
          </>
        )}
        {iso === 'SE' && (
          <>
            <rect width="24" height="24" fill="#006AA7" />
            <rect x="8" width="3.8" height="24" fill="#FECC00" />
            <rect y="10.1" width="24" height="3.8" fill="#FECC00" />
          </>
        )}
        {iso === 'UG' && (
          <>
            <rect width="24" height="4" y="0" fill="#000000" />
            <rect width="24" height="4" y="4" fill="#FCDC04" />
            <rect width="24" height="4" y="8" fill="#D90000" />
            <rect width="24" height="4" y="12" fill="#000000" />
            <rect width="24" height="4" y="16" fill="#FCDC04" />
            <rect width="24" height="4" y="20" fill="#D90000" />
            <circle cx="12" cy="12" r="3.6" fill="#FFFFFF" />
          </>
        )}
        {iso === 'ZA' && (
          <>
            <rect width="24" height="12" y="0" fill="#E03C31" />
            <rect width="24" height="12" y="12" fill="#001489" />
            <path d="M0 0L12 12L0 24" fill="none" stroke="#007749" strokeWidth="6" />
            <path d="M12 12H24" stroke="#007749" strokeWidth="4.6" />
            <polygon points="0,4 8,12 0,20" fill="#000000" />
          </>
        )}
      </svg>
    </span>
  );
}

interface RequestModalState {
  open: boolean;
  methodTitle: string;
  currencyNote?: string;
}

const PaymentRequestModal: React.FC<{
  modal: RequestModalState;
  onClose: () => void;
}> = ({ modal, onClose }) => {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [courseName, setCourseName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const nameRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!modal.open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const t = window.setTimeout(() => nameRef.current?.focus(), 50);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [modal.open, onClose]);

  useEffect(() => {
    if (!modal.open) {
      setError(null);
      setSent(false);
    }
  }, [modal.open]);

  if (!modal.open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const name = fullName.trim();
    const rawDigits = phone.replace(/\D+/g, '');
    const isIntl = phone.trim().startsWith('+') && !phone.trim().startsWith('+91');

    if (name.length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (isIntl) {
      if (rawDigits.length < 7 || rawDigits.length > 15) {
        setError('Please enter a valid phone number.');
        return;
      }
    } else if (!/^[6-9]\d{9}$/.test(normalizeIndianPhone(phone))) {
      setError('Please enter a valid 10-digit Indian mobile number (or include +country code).');
      return;
    }

    setSubmitting(true);
    const result = await submitEnquiry({
      submissionType: 'enrollment',
      fullName: name,
      phone: isIntl ? `+${rawDigits}` : normalizeIndianPhone(phone),
      program: courseName.trim() || 'Course Fee Payment',
      message: `Requested payment details for: ${modal.methodTitle}${
        modal.currencyNote ? ` (${modal.currencyNote})` : ''
      }.`,
      source: 'pay-now-modal',
    });
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error || 'Could not submit your request. Please try again.');
      return;
    }
    setSent(true);
    setFullName('');
    setPhone('');
    setCourseName('');
  };

  return (
    <div
      className="ds-expert-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ds-pn-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="ds-expert-dialog">
        <button
          type="button"
          className="ds-expert-close"
          onClick={onClose}
          aria-label="Close payment request modal"
        >
          <X size={18} />
        </button>

        <div className="ds-expert-head">
          <div>
            <h3 className="ds-expert-title" id="ds-pn-modal-title">
              {modal.methodTitle}
            </h3>
            <p className="ds-expert-sub">
              {modal.currencyNote
                ? `Request verified ${modal.currencyNote} payment instructions from our admissions desk.`
                : 'Share your details and our team will send your verified payment link or instructions.'}
            </p>
          </div>
        </div>

        {sent ? (
          <div className="ds-expert-success" role="status" aria-live="polite">
            <div className="ds-adm-success-icon" aria-hidden="true">
              <CheckCircle2 size={30} />
            </div>
            <h4>Request Received</h4>
            <p>
              Our team will share the official payment link / details for{' '}
              <strong>{modal.currencyNote || modal.methodTitle}</strong> shortly.
            </p>
            <button type="button" className="ds-adm-submit-btn" onClick={onClose}>
              Done
            </button>
          </div>
        ) : (
          <form className="ds-expert-form" onSubmit={handleSubmit} noValidate>
            <div className="ds-adm-field">
              <label htmlFor="pn-name" className="ds-expert-label">
                Full Name <span className="ds-adm-req">*</span>
              </label>
              <input
                ref={nameRef}
                id="pn-name"
                type="text"
                placeholder="Enter your full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>

            <div className="ds-adm-field">
              <label htmlFor="pn-phone" className="ds-expert-label">
                Phone / WhatsApp Number <span className="ds-adm-req">*</span>
              </label>
              <input
                id="pn-phone"
                type="tel"
                inputMode="tel"
                placeholder="10-digit number or +country code"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>

            <div className="ds-adm-field">
              <label htmlFor="pn-course" className="ds-expert-label">
                Course Name
              </label>
              <input
                id="pn-course"
                type="text"
                placeholder="e.g., Angel Reiki, Money Reiki"
                value={courseName}
                onChange={(e) => setCourseName(e.target.value)}
              />
            </div>

            {error && (
              <p className="ds-adm-error" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="ds-adm-submit-btn ds-expert-submit"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <Loader2 size={17} className="ds-adm-spin" aria-hidden="true" />
                  <span>Sending...</span>
                </>
              ) : (
                <span>Request Payment Link</span>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export const PayNowPage: React.FC<PayNowPageProps> = ({ onNavigate }) => {
  const [selectedCode, setSelectedCode] = useState<string>('USD');
  const [modal, setModal] = useState<RequestModalState>({
    open: false,
    methodTitle: '',
  });

  const selectedCurrency =
    ALL_CURRENCIES.find((c) => c.code === selectedCode) || LOCAL_CURRENCIES[0];

  const supportEmail = SITE_CONFIG.integrations.supportEmail;
  const waUrl = getWhatsAppEnquiryUrl('Course Fee Payment');
  const waReceiptUrl = getWhatsAppEnquiryUrl('Payment Receipt Confirmation');

  const scrollToIntlBank = () => {
    const el = document.getElementById('international-bank-transfer');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const openGatewayOrRequest = (url: string, title: string, currencyNote?: string) => {
    if (url) {
      window.location.assign(url);
      return;
    }
    setModal({ open: true, methodTitle: title, currencyNote });
  };

  return (
    <div className="ds-pn-page">
      {/* TOP BANNER HERO */}
      <section className="ds-pn-hero" aria-labelledby="pay-now-heading">
        <div className="container ds-pn-hero-inner">
          <h1 className="ds-pn-title" id="pay-now-heading">
            Pay Your Course Fee
          </h1>
          <p className="ds-pn-subtitle">
            Complete your {SITE_CONFIG.shortBrandName} course fee payment securely online. Choose
            the option that suits you best.
          </p>
        </div>
      </section>

      {/* OVERLAPPING 2-COLUMN PAYMENT CARDS */}
      <section className="ds-pn-content">
        <div className="container ds-pn-container">
          <div className="ds-pn-cards-grid">
            {/* LEFT CARD: PAYMENT INDIA */}
            <div className="ds-pn-card">
              <div className="ds-pn-card-head">
                <h2 className="ds-pn-card-title">
                  Payment <span className="ds-pn-tag">INDIA</span>
                </h2>
                <p className="ds-pn-card-sub">UPI, cards, net banking and wallets</p>
              </div>

              <div className="ds-pn-options">
                <button
                  type="button"
                  className="ds-pn-option-row"
                  onClick={() =>
                    openGatewayOrRequest(
                      SITE_CONFIG.integrations.phonePeUrl,
                      'PhonePe / UPI Payment',
                    )
                  }
                >
                  <span className="ds-pn-icon-box" aria-hidden="true">
                    <span className="ds-pn-mark ds-pn-mark-upi">UPI</span>
                  </span>
                  <span className="ds-pn-opt-text">
                    <strong>PhonePe / UPI Payment</strong>
                    <small>Scan and pay with any UPI app</small>
                  </span>
                  <ArrowRight size={17} className="ds-pn-arrow" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  className="ds-pn-option-row"
                  onClick={() =>
                    openGatewayOrRequest(
                      SITE_CONFIG.integrations.razorpayUrl,
                      'Pay with Razorpay',
                    )
                  }
                >
                  <span className="ds-pn-icon-box" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="20" height="20">
                      <path d="M14.8 3L7 19.5h4.3L19 3h-4.2z" fill="#0C2451" />
                      <path d="M11.6 9.6L6.2 21h4.1l3.7-7.8-2.4-3.6z" fill="#3395FF" />
                    </svg>
                  </span>
                  <span className="ds-pn-opt-text">
                    <strong>Pay with Razorpay</strong>
                    <small>Secure payment gateway</small>
                  </span>
                  <ArrowRight size={17} className="ds-pn-arrow" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  className="ds-pn-option-row"
                  onClick={() =>
                    openGatewayOrRequest(SITE_CONFIG.integrations.payuUrl, 'Pay with PayU')
                  }
                >
                  <span className="ds-pn-icon-box" aria-hidden="true">
                    <span className="ds-pn-mark ds-pn-mark-payu">PayU</span>
                  </span>
                  <span className="ds-pn-opt-text">
                    <strong>Pay with PayU</strong>
                    <small>Secure payment gateway</small>
                  </span>
                  <ArrowRight size={17} className="ds-pn-arrow" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  className="ds-pn-option-row"
                  onClick={() =>
                    setModal({
                      open: true,
                      methodTitle: 'Bank Transfer (India)',
                      currencyNote: 'NEFT / IMPS / RTGS (INR)',
                    })
                  }
                >
                  <span className="ds-pn-icon-box" aria-hidden="true">
                    <Landmark size={19} strokeWidth={1.8} />
                  </span>
                  <span className="ds-pn-opt-text">
                    <strong>Bank Transfer</strong>
                    <small>NEFT, IMPS, RTGS or UPI to our bank account</small>
                  </span>
                  <ArrowRight size={17} className="ds-pn-arrow" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* RIGHT CARD: PAYMENT INTERNATIONAL */}
            <div className="ds-pn-card">
              <div className="ds-pn-card-head">
                <h2 className="ds-pn-card-title">
                  Payment <span className="ds-pn-tag">INTERNATIONAL</span>
                </h2>
                <p className="ds-pn-card-sub">For students paying from outside India</p>
              </div>

              <div className="ds-pn-options">
                <button
                  type="button"
                  className="ds-pn-option-row"
                  onClick={() =>
                    openGatewayOrRequest(
                      SITE_CONFIG.integrations.paypalUrl,
                      'Pay with PayPal',
                      'International PayPal',
                    )
                  }
                >
                  <span className="ds-pn-icon-box" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="20" height="20">
                      <path
                        d="M7.5 20H4.6c-.4 0-.7-.4-.6-.8l2.5-15c.1-.4.4-.7.8-.7h6.3c2.8 0 4.6 1.5 4.1 4.4-.4 2.8-2.3 4.3-5.2 4.3H9.8l-1.1 7.1c-.1.4-.4.7-1.2.7z"
                        fill="#003087"
                      />
                      <path
                        d="M10.8 19.6l1.1-6.9h2.2c2.8 0 4.7-1.4 5.1-4.1.2-1.4-.1-2.5-.8-3.2 1.2.8 1.8 2.2 1.5 4.1-.5 3.1-2.6 4.7-5.7 4.7h-1.8l-.9 5.5c-.1.3-.3.5-.7.5h-1.1"
                        fill="#0079C1"
                      />
                    </svg>
                  </span>
                  <span className="ds-pn-opt-text">
                    <strong>Pay with PayPal</strong>
                    <small>International payment for {SITE_CONFIG.shortBrandName} courses</small>
                  </span>
                  <ArrowRight size={17} className="ds-pn-arrow" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  className="ds-pn-option-row"
                  onClick={scrollToIntlBank}
                >
                  <span className="ds-pn-icon-box" aria-hidden="true">
                    <Landmark size={19} strokeWidth={1.8} />
                  </span>
                  <span className="ds-pn-opt-text">
                    <strong>Direct Bank Transfer</strong>
                    <small>22 currencies including USD, EUR, GBP, AUD, CAD and AED</small>
                  </span>
                  <ArrowDown size={17} className="ds-pn-arrow" aria-hidden="true" />
                </button>

                <div className="ds-pn-help-box">
                  <p>
                    Need an invoice or help choosing a payment method? Write to{' '}
                    {supportEmail ? (
                      <a href={`mailto:${supportEmail}`}>{supportEmail}</a>
                    ) : (
                      <a href="/contact" onClick={makeNavHandler(onNavigate, '/contact')}>
                        Contact Us
                      </a>
                    )}{' '}
                    or{' '}
                    {waUrl ? (
                      <a href={waUrl} rel="noopener noreferrer">
                        WhatsApp us
                      </a>
                    ) : (
                      <a href="/contact" onClick={makeNavHandler(onNavigate, '/contact')}>
                        message our team
                      </a>
                    )}
                    .
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* FULL-WIDTH DIRECT BANK TRANSFER (INTERNATIONAL) CARD */}
          <div className="ds-pn-intl-card" id="international-bank-transfer">
            <div className="ds-pn-card-head">
              <h2 className="ds-pn-card-title">
                Direct Bank Transfer <span className="ds-pn-tag">INTERNATIONAL</span>
              </h2>
              <p className="ds-pn-card-sub">
                Pay from your bank in your own currency. Choose your country below. Local transfers
                are fastest and usually free.
              </p>
            </div>

            <div className="ds-pn-group">
              <span className="ds-pn-group-label">LOCAL BANK TRANSFER · 10 CURRENCIES</span>
              <div className="ds-pn-pills">
                {LOCAL_CURRENCIES.map((cur) => {
                  const active = cur.code === selectedCode;
                  return (
                    <button
                      key={cur.code}
                      type="button"
                      className={`ds-pn-pill${active ? ' is-active' : ''}`}
                      onClick={() => setSelectedCode(cur.code)}
                      aria-pressed={active}
                    >
                      <CircularFlag iso={cur.iso} />
                      <span className="ds-pn-pill-name">{cur.country}</span>
                      <span className="ds-pn-pill-code">{cur.code}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="ds-pn-group">
              <span className="ds-pn-group-label">SWIFT INTERNATIONAL TRANSFER · 12 CURRENCIES</span>
              <div className="ds-pn-pills">
                {SWIFT_CURRENCIES.map((cur) => {
                  const active = cur.code === selectedCode;
                  return (
                    <button
                      key={cur.code}
                      type="button"
                      className={`ds-pn-pill${active ? ' is-active' : ''}`}
                      onClick={() => setSelectedCode(cur.code)}
                      aria-pressed={active}
                    >
                      <CircularFlag iso={cur.iso} />
                      <span className="ds-pn-pill-name">{cur.country}</span>
                      <span className="ds-pn-pill-code">{cur.code}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="ds-pn-detail-grid">
              {/* LEFT: Selected currency table (no banking numbers hardcoded) */}
              <div className="ds-pn-detail-left">
                <div className="ds-pn-detail-header">
                  <CircularFlag iso={selectedCurrency.iso} />
                  <strong>
                    {selectedCurrency.country} · {selectedCurrency.code}
                  </strong>
                  <span
                    className={`ds-pn-transfer-badge${
                      selectedCurrency.transferType === 'swift' ? ' is-swift' : ''
                    }`}
                  >
                    {selectedCurrency.transferType === 'local'
                      ? 'Local transfer'
                      : 'SWIFT transfer'}
                  </span>
                </div>

                <div className="ds-pn-table">
                  {selectedCurrency.fields.map((row) => (
                    <div key={row.label} className="ds-pn-table-row">
                      <span className="ds-pn-table-label">{row.label}</span>
                      <span className="ds-pn-table-value">{row.value}</span>
                      <button
                        type="button"
                        className="ds-pn-req-btn"
                        onClick={() =>
                          setModal({
                            open: true,
                            methodTitle: 'Request Bank Transfer Details',
                            currencyNote: `${selectedCurrency.country} · ${selectedCurrency.code}`,
                          })
                        }
                      >
                        Request
                      </button>
                    </div>
                  ))}
                </div>

                <p className="ds-pn-detail-note">
                  Always send in the currency shown for your country. Verified receiving details are
                  shared directly by our admissions desk upon request.
                </p>
              </div>

              {/* RIGHT: How to Pay by Bank Transfer box */}
              <div className="ds-pn-howto-box">
                <h3 className="ds-pn-howto-title">How to Pay by Bank Transfer</h3>
                <ol className="ds-pn-howto-list">
                  <li>Choose your currency and request the verified details for your country.</li>
                  <li>Add a new payee in your bank app and send the course fee.</li>
                  <li>
                    Put <strong>your full name and course name</strong> in the payment reference.
                  </li>
                  <li>Send us the payment screenshot so we can confirm your enrolment.</li>
                </ol>

                {waReceiptUrl ? (
                  <a
                    href={waReceiptUrl}
                    rel="noopener noreferrer"
                    className="ds-pn-whatsapp-btn"
                  >
                    Send Receipt on WhatsApp
                  </a>
                ) : (
                  <button
                    type="button"
                    className="ds-pn-whatsapp-btn"
                    onClick={() =>
                      setModal({
                        open: true,
                        methodTitle: 'Send Payment Receipt',
                        currencyNote: `${selectedCurrency.country} · ${selectedCurrency.code}`,
                      })
                    }
                  >
                    Send Receipt on WhatsApp
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* BOTTOM TRUST LINE */}
          <p className="ds-pn-secure-foot">
            <ShieldCheck size={16} aria-hidden="true" />
            <span>All transactions are secure and encrypted</span>
          </p>
        </div>
      </section>

      <PaymentRequestModal
        modal={modal}
        onClose={() => setModal((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
};
