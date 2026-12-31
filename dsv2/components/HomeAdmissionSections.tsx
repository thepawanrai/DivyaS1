import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Loader2, PhoneCall, X } from 'lucide-react';
const admissionGuideWomanCutout = '/src/assets/images/admission_guide_woman_cutout.png';
const expertCounsellorsPair = '/src/assets/images/expert_counsellors_pair_1798554486168.jpg';
const expertCounsellorsPairLight = '/src/assets/images/expert_counsellors_pair_light_1798560255261.jpg';
import { useLms } from '../context/LmsContext';
import { PROGRAMS } from '../data/siteData';
import { normalizeIndianPhone, submitEnquiry } from '../utils/enquiry';
import { makeNavHandler, Reveal, type NavigateFn } from './SharedUI';

const COUNTRY_CODES = [
  { code: '+91', label: 'IN', name: 'India' },
  { code: '+1', label: 'US', name: 'United States / Canada' },
  { code: '+44', label: 'UK', name: 'United Kingdom' },
  { code: '+971', label: 'AE', name: 'UAE' },
  { code: '+61', label: 'AU', name: 'Australia' },
  { code: '+65', label: 'SG', name: 'Singapore' },
] as const;

function CountryFlagDot({ code }: { code: string }) {
  if (code === '+91') {
    return (
      <svg
        width="18"
        height="12"
        viewBox="0 0 18 12"
        aria-hidden="true"
        className="ds-adm-flag"
      >
        <rect width="18" height="4" y="0" fill="#FF9933" />
        <rect width="18" height="4" y="4" fill="#FFFFFF" />
        <rect width="18" height="4" y="8" fill="#138808" />
        <circle cx="9" cy="6" r="1.4" fill="none" stroke="#000080" strokeWidth="0.6" />
      </svg>
    );
  }
  return <span className="ds-adm-flag-code" aria-hidden="true">{COUNTRY_CODES.find((c) => c.code === code)?.label || 'GL'}</span>;
}

interface AdmissionFormSectionProps {
  onNavigate: NavigateFn;
}

export const AdmissionFormSection: React.FC<AdmissionFormSectionProps> = ({ onNavigate }) => {
  const { state } = useLms();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [countryCode, setCountryCode] = useState<string>('+91');
  const [phone, setPhone] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedInfo, setSubmittedInfo] = useState<{
    fullName: string;
    course: string;
  } | null>(null);

  const courseOptions = useMemo(() => {
    const seen = new Set<string>();
    const livePrograms = PROGRAMS.map((p) => {
      seen.add(p.title.toLowerCase());
      return { value: p.title, label: `${p.title} (Live Workshop)` };
    });
    const selfPaced = state.courses
      .filter((c) => c.isPublished && !seen.has(c.title.toLowerCase()))
      .map((c) => {
        seen.add(c.title.toLowerCase());
        return { value: c.title, label: `${c.title} (Self-Paced Course)` };
      });
    return { livePrograms, selfPaced };
  }, [state.courses]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedFirst = firstName.trim();
    const trimmedLast = lastName.trim();
    const fullName = [trimmedFirst, trimmedLast].filter(Boolean).join(' ');
    const trimmedEmail = email.trim();
    const digitsOnly = phone.replace(/\D+/g, '');

    if (trimmedFirst.length < 2) {
      setError('Please enter your first name.');
      return;
    }

    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (countryCode === '+91') {
      const normalized = normalizeIndianPhone(digitsOnly);
      if (!/^[6-9]\d{9}$/.test(normalized)) {
        setError('Please enter a valid 10-digit Indian mobile number.');
        return;
      }
    } else if (digitsOnly.length < 7 || digitsOnly.length > 15) {
      setError('Please enter a valid phone number.');
      return;
    }

    if (!selectedCourse) {
      setError('Please select a course you are interested in.');
      return;
    }

    const locationParts = [city.trim(), country.trim()].filter(Boolean).join(', ');
    const phoneToSend = countryCode === '+91' ? normalizeIndianPhone(digitsOnly) : `${countryCode}${digitsOnly}`;

    setSubmitting(true);
    const result = await submitEnquiry({
      submissionType: 'enrollment',
      fullName,
      phone: phoneToSend,
      email: trimmedEmail || undefined,
      city: locationParts || undefined,
      program: selectedCourse,
      message: `Course details requested from homepage admission form (${countryCode} ${digitsOnly}).`,
      source: 'homepage-admission-form',
    });
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error || 'Could not submit your request. Please try again.');
      return;
    }

    setSubmittedInfo({ fullName, course: selectedCourse });
    setFirstName('');
    setLastName('');
    setEmail('');
    setPhone('');
    setSelectedCourse('');
    setCity('');
    setCountry('');
  };

  return (
    <section
      id="admission-form"
      className="ds-adm-section"
      aria-labelledby="ds-admission-heading"
    >
      <div className="container ds-adm-grid">
        {/* Left: Heading + DivyaShakti-branded guide portrait */}
        <Reveal className="ds-adm-visual-col">
          <h2 className="ds-adm-title" id="ds-admission-heading">
            Take Your Next Step Towards{' '}
            <span className="ds-adm-title-accent">Occult Sciences</span>
          </h2>
          <div className="ds-adm-portrait-wrap">
            <img
              src={admissionGuideWomanCutout}
              alt="Smiling Indian academic guide in an ivory kurta and maroon Bandhani dupatta pointing to the course details form"
              className="ds-adm-portrait"
            />
          </div>
        </Reveal>

        {/* Right: Course Details Admission Form Card */}
        <Reveal delayMs={80} className="ds-adm-card-col">
          <div className="ds-adm-card">
            <h3 className="ds-adm-card-title">Get the Course Details</h3>

            {submittedInfo ? (
              <div className="ds-adm-success" role="status" aria-live="polite">
                <div className="ds-adm-success-icon" aria-hidden="true">
                  <CheckCircle2 size={32} />
                </div>
                <h4 className="ds-adm-success-title">Request Received!</h4>
                <p className="ds-adm-success-desc">
                  Thank you, <strong>{submittedInfo.fullName}</strong>. Our team will share complete
                  details for <strong>{submittedInfo.course}</strong> shortly.
                </p>
                <button
                  type="button"
                  className="ds-adm-reset-btn"
                  onClick={() => setSubmittedInfo(null)}
                >
                  Request Details for Another Course
                </button>
              </div>
            ) : (
              <form className="ds-adm-form" onSubmit={handleSubmit} noValidate>
                <div className="ds-adm-row-2">
                  <div className="ds-adm-field">
                    <label htmlFor="adm-first-name" className="ds-sr-only">
                      First Name
                    </label>
                    <input
                      id="adm-first-name"
                      type="text"
                      placeholder="First Name"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      autoComplete="given-name"
                      required
                    />
                  </div>
                  <div className="ds-adm-field">
                    <label htmlFor="adm-last-name" className="ds-sr-only">
                      Last Name
                    </label>
                    <input
                      id="adm-last-name"
                      type="text"
                      placeholder="Last Name"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      autoComplete="family-name"
                    />
                  </div>
                </div>

                <div className="ds-adm-field">
                  <label htmlFor="adm-email" className="ds-sr-only">
                    Email
                  </label>
                  <input
                    id="adm-email"
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                  />
                </div>

                <div className="ds-adm-phone-group">
                  <div className="ds-adm-cc-wrap">
                    <CountryFlagDot code={countryCode} />
                    <label htmlFor="adm-country-code" className="ds-sr-only">
                      Country Code
                    </label>
                    <select
                      id="adm-country-code"
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      className="ds-adm-cc-select"
                    >
                      {COUNTRY_CODES.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.code}
                        </option>
                      ))}
                    </select>
                  </div>
                  <label htmlFor="adm-phone" className="ds-sr-only">
                    Phone Number
                  </label>
                  <input
                    id="adm-phone"
                    type="tel"
                    inputMode="tel"
                    placeholder="Phone Number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    autoComplete="tel"
                    required
                    className="ds-adm-phone-input"
                  />
                </div>

                <div className="ds-adm-field">
                  <label htmlFor="adm-course" className="ds-adm-label">
                    Course Interested In <span className="ds-adm-req">*</span>
                  </label>
                  <select
                    id="adm-course"
                    value={selectedCourse}
                    onChange={(e) => setSelectedCourse(e.target.value)}
                    required
                  >
                    <option value="">-Select-</option>
                    <optgroup label="Live Programs & Workshops">
                      {courseOptions.livePrograms.map((item) => (
                        <option key={item.value} value={item.value}>
                          {item.label}
                        </option>
                      ))}
                    </optgroup>
                    {courseOptions.selfPaced.length > 0 && (
                      <optgroup label="Self-Paced Courses">
                        {courseOptions.selfPaced.map((item) => (
                          <option key={item.value} value={item.value}>
                            {item.label}
                          </option>
                        ))}
                      </optgroup>
                    )}
                    <option value="General Course Guidance">General Course Guidance</option>
                  </select>
                </div>

                <div className="ds-adm-field">
                  <span className="ds-adm-label">City &amp; Country</span>
                  <div className="ds-adm-row-2">
                    <div>
                      <label htmlFor="adm-city" className="ds-sr-only">
                        Your City
                      </label>
                      <input
                        id="adm-city"
                        type="text"
                        placeholder="Your City"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        autoComplete="address-level2"
                      />
                    </div>
                    <div>
                      <label htmlFor="adm-country" className="ds-sr-only">
                        Your Country
                      </label>
                      <input
                        id="adm-country"
                        type="text"
                        placeholder="Your Country"
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        autoComplete="country-name"
                      />
                    </div>
                  </div>
                </div>

                <p className="ds-adm-consent">
                  By submitting this form, you acknowledge and agree to our{' '}
                  <a
                    href="/terms-and-conditions"
                    onClick={makeNavHandler(onNavigate, '/terms-and-conditions')}
                  >
                    Terms and Conditions
                  </a>
                  , and you consent to receiving course calls and SMS messages on the number
                  provided, which may be sent through a third-party platform.
                </p>

                {error && (
                  <p className="ds-adm-error" role="alert">
                    {error}
                  </p>
                )}

                <div className="ds-adm-submit-row">
                  <button type="submit" className="ds-adm-submit-btn" disabled={submitting}>
                    {submitting ? (
                      <>
                        <Loader2 size={17} className="ds-adm-spin" aria-hidden="true" />
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <span>Get Course Details</span>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
};

interface ExpertCallbackModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ExpertCallbackModal: React.FC<ExpertCallbackModalProps> = ({ isOpen, onClose }) => {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<{ fullName: string; phone: string; city: string } | null>(null);
  const firstInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => {
      firstInputRef.current?.focus();
    }, 60);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) {
      setError(null);
      setSubmitted(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = fullName.trim();
    const normalizedPhone = normalizeIndianPhone(phone);
    const trimmedCity = city.trim();

    if (trimmedName.length < 2) {
      setError('Please enter your full name.');
      return;
    }

    if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
      setError('Please enter a valid 10-digit Indian phone number.');
      return;
    }

    if (trimmedCity.length < 2) {
      setError('Please enter your city.');
      return;
    }

    setSubmitting(true);
    const result = await submitEnquiry({
      submissionType: 'callback',
      fullName: trimmedName,
      phone: normalizedPhone,
      city: trimmedCity,
      program: 'Expert Counselling Callback',
      message: `Callback requested via "Talk to an Expert" popup from ${trimmedCity}.`,
      source: 'homepage-talk-to-expert',
    });
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error || 'Unable to submit your callback request. Please try again.');
      return;
    }

    setSubmitted({ fullName: trimmedName, phone: normalizedPhone, city: trimmedCity });
    setFullName('');
    setPhone('');
    setCity('');
  };

  return (
    <div
      className="ds-expert-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ds-expert-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="ds-expert-dialog">
        <button
          type="button"
          className="ds-expert-close"
          onClick={onClose}
          aria-label="Close callback form"
        >
          <X size={18} />
        </button>

        <div className="ds-expert-head">
          <span className="ds-expert-icon" aria-hidden="true">
            <PhoneCall size={20} strokeWidth={2} />
          </span>
          <div>
            <h3 className="ds-expert-title" id="ds-expert-modal-title">
              Talk to an Expert
            </h3>
            <p className="ds-expert-sub">
              Share your details below and our academic counsellor will call you back shortly.
            </p>
          </div>
        </div>

        {submitted ? (
          <div className="ds-expert-success" role="status" aria-live="polite">
            <div className="ds-adm-success-icon" aria-hidden="true">
              <CheckCircle2 size={30} />
            </div>
            <h4>Callback Request Confirmed</h4>
            <p>
              Thank you, <strong>{submitted.fullName}</strong>. Our counsellor will reach out on{' '}
              <strong>+91 {submitted.phone}</strong> ({submitted.city}) soon.
            </p>
            <button type="button" className="ds-adm-submit-btn" onClick={onClose}>
              Done
            </button>
          </div>
        ) : (
          <form className="ds-expert-form" onSubmit={handleSubmit} noValidate>
            <div className="ds-adm-field">
              <label htmlFor="expert-full-name" className="ds-expert-label">
                Full Name <span className="ds-adm-req">*</span>
              </label>
              <input
                ref={firstInputRef}
                id="expert-full-name"
                type="text"
                placeholder="Enter your full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                autoComplete="name"
                required
              />
            </div>

            <div className="ds-adm-field">
              <label htmlFor="expert-phone" className="ds-expert-label">
                Phone Number <span className="ds-adm-req">*</span>
              </label>
              <input
                id="expert-phone"
                type="tel"
                inputMode="tel"
                placeholder="10-digit mobile number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                autoComplete="tel"
                required
              />
            </div>

            <div className="ds-adm-field">
              <label htmlFor="expert-city" className="ds-expert-label">
                City <span className="ds-adm-req">*</span>
              </label>
              <input
                id="expert-city"
                type="text"
                placeholder="Enter your city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                autoComplete="address-level2"
                required
              />
            </div>

            {error && (
              <p className="ds-adm-error" role="alert">
                {error}
              </p>
            )}

            <button type="submit" className="ds-adm-submit-btn ds-expert-submit" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 size={17} className="ds-adm-spin" aria-hidden="true" />
                  <span>Sending Request...</span>
                </>
              ) : (
                <span>Request a Callback</span>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export const HappyToHelpSection: React.FC = () => {
  const [modalOpen, setModalOpen] = useState(false);

  const handleScrollToAdmission = () => {
    const target = document.getElementById('admission-form');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.setTimeout(() => {
        document.getElementById('adm-first-name')?.focus({ preventScroll: true });
      }, 650);
    }
  };

  return (
    <section className="section-pad ds-help-section" aria-labelledby="ds-help-heading">
      <div className="container">
        <Reveal>
          <div className="ds-help-banner">
            <div className="ds-help-content">
              <h2 className="ds-help-title" id="ds-help-heading">
                Happy to help you!
              </h2>
              <p className="ds-help-desc">
                Need more details about our occult science courses? Our expert academic counsellors
                will be happy to patiently explain everything that you want to know.
              </p>

              <div className="ds-help-split-cta" role="group" aria-label="Counsellor actions">
                <button
                  type="button"
                  className="ds-help-btn-left"
                  onClick={() => setModalOpen(true)}
                >
                  <span>Talk to an expert</span>
                </button>
                <span className="ds-help-or" aria-hidden="true">
                  Or
                </span>
                <button
                  type="button"
                  className="ds-help-btn-right"
                  onClick={handleScrollToAdmission}
                >
                  <span>Admission Form</span>
                </button>
              </div>
            </div>

            <div className="ds-help-visual">
              <img
                src={expertCounsellorsPairLight}
                alt="Two smiling DivyaShakti academic counsellors wearing ivory DivyaShakti emblem T-shirts"
                className="ds-help-counsellors-img ds-theme-img-light"
              />
              <img
                src={expertCounsellorsPair}
                alt="Two smiling DivyaShakti academic counsellors wearing matching DivyaShakti emblem T-shirts"
                className="ds-help-counsellors-img ds-theme-img-dark"
              />
            </div>
          </div>
        </Reveal>
      </div>

      <ExpertCallbackModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
    </section>
  );
};
