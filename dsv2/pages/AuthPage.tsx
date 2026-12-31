import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  NotebookPen,
} from 'lucide-react';
import { useLms } from '../context/LmsContext';
import { formatINR, SITE_CONFIG } from '../config/siteConfig';
import { formatRoleLabel, getInitials } from '../utils/lmsCrypto';
import { makeNavHandler, type NavigateFn } from '../components/SharedUI';

interface AuthPageProps {
  initialMode?: 'signin' | 'signup' | 'forgot';
  enrollCourseId?: string;
  onNavigate: NavigateFn;
}

export const AuthPage: React.FC<AuthPageProps> = ({
  initialMode = 'signin',
  enrollCourseId,
  onNavigate,
}) => {
  const {
    state,
    currentUser,
    signIn,
    signUp,
    signOut,
    resetPasswordLocally,
    enrollInCourse,
    getTotalLessons,
  } = useLms();

  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setMode(initialMode);
    setError('');
    setSuccess('');
  }, [initialMode]);

  const enrollCourse = useMemo(
    () =>
      enrollCourseId
        ? state.courses.find((c) => c.id === enrollCourseId) || null
        : null,
    [enrollCourseId, state.courses],
  );

  const switchMode = (nextMode: 'signin' | 'signup' | 'forgot') => {
    setMode(nextMode);
    setError('');
    setSuccess('');
    const targetPath = nextMode === 'signup' ? '/signup' : '/login';
    const params = new URLSearchParams();
    if (enrollCourseId) params.set('enroll', enrollCourseId);
    if (nextMode === 'forgot') params.set('mode', 'forgot');
    const qs = params.toString();
    window.history.replaceState({}, '', qs ? `${targetPath}?${qs}` : targetPath);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (mode === 'signup') {
      if (password !== confirmPassword) {
        setError('Passwords do not match. Please re-enter them.');
        return;
      }
      setBusy(true);
      try {
        const res = await signUp({
          name,
          email,
          password,
          phone,
          city,
          enrollCourseId: enrollCourse?.id,
        });
        if (!res.ok) {
          setError(res.error || 'Could not create your account.');
        }
      } finally {
        setBusy(false);
      }
      return;
    }

    if (mode === 'forgot') {
      if (password !== confirmPassword) {
        setError('New passwords do not match.');
        return;
      }
      setBusy(true);
      try {
        const res = await resetPasswordLocally(email, password);
        if (!res.ok) {
          setError(res.error || 'Could not reset password.');
        } else {
          setSuccess('Password updated! You can now sign in with your new password.');
          setMode('signin');
          setConfirmPassword('');
        }
      } finally {
        setBusy(false);
      }
      return;
    }

    setBusy(true);
    try {
      const res = await signIn(email, password, enrollCourse?.id);
      if (!res.ok) {
        setError(res.error || 'Unable to sign in.');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="ds-page ds-auth-page">
      <section className="ds-auth-page-section">
        <div className="container">
          <div className="ds-auth-split">
            {/* Left Sanctuary Showcase Column */}
            <aside className="ds-auth-brand-panel">
              <img
                src={SITE_CONFIG.assets.finalCtaSanctuaryArt}
                alt=""
                className="ds-auth-brand-bg"
                aria-hidden="true"
              />
              <div className="ds-auth-brand-overlay">
                <span className="section-kicker">DivyaShakti LMS Portal</span>
                <h1 className="ds-auth-hero-title">
                  Your Sacred Space for Self-Paced Occult Learning
                </h1>
                <p className="ds-auth-hero-lead">
                  One unified portal for Students, Faculty Admins, and Super Admins, built to guide every step from enrollment to certified completion.
                </p>

                <ul className="ds-auth-perks">
                  <li>
                    <BookOpen size={18} aria-hidden="true" />
                    <span>
                      <strong>Structured Self-Paced Courses</strong>
                      <small>Learn module by module with guided video, audio, and reading lessons.</small>
                    </span>
                  </li>
                  <li>
                    <NotebookPen size={18} aria-hidden="true" />
                    <span>
                      <strong>Personal Notes &amp; Worksheets</strong>
                      <small>Bookmark key insights, save private reflections, and download study guides.</small>
                    </span>
                  </li>
                  <li>
                    <Award size={18} aria-hidden="true" />
                    <span>
                      <strong>Mastery Quizzes &amp; Certificates</strong>
                      <small>Complete assessments to unlock verifiable, printable completion certificates.</small>
                    </span>
                  </li>
                </ul>
              </div>
            </aside>

            {/* Right Dynamic Auth Form Column */}
            <div className="ds-auth-form-panel">
              {currentUser ? (
                <div className="ds-auth-signedin-card">
                  <div className="ds-lms-avatar ds-auth-signedin-avatar">
                    {getInitials(currentUser.name)}
                  </div>
                  <span className="ds-lms-pill">{formatRoleLabel(currentUser.role)}</span>
                  <h2>Welcome back, {currentUser.name}</h2>
                  <p>
                    You are currently signed in as <strong>{currentUser.email}</strong>. Continue straight into your dashboard to pick up where you left off.
                  </p>

                  {enrollCourse && (
                    <div className="ds-auth-course-preview">
                      <img src={enrollCourse.image} alt={enrollCourse.imageAlt} />
                      <div>
                        <small>Selected Course</small>
                        <strong>{enrollCourse.title}</strong>
                      </div>
                    </div>
                  )}

                  <div className="ds-auth-signedin-actions">
                    <button
                      type="button"
                      className="btn btn-primary btn-block"
                      onClick={() => {
                        if (enrollCourse) {
                          enrollInCourse(enrollCourse.id);
                          onNavigate(`/dashboard?course=${encodeURIComponent(enrollCourse.id)}`);
                        } else {
                          onNavigate('/dashboard');
                        }
                      }}
                    >
                      <span>{enrollCourse ? 'Enroll & Open Dashboard' : 'Go to My Dashboard'}</span>
                      <ArrowRight size={16} aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      className="btn btn-outline-dark btn-block"
                      onClick={() => onNavigate('/courses')}
                    >
                      Browse Self-Paced Courses
                    </button>

                    <button
                      type="button"
                      className="ds-lms-text-danger ds-auth-signout-link"
                      onClick={() => signOut()}
                    >
                      <LogOut size={14} aria-hidden="true" />
                      <span>Sign Out &amp; Switch Account</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="ds-auth-form-card">
                  <div className="ds-auth-card-head">
                    <h2>
                      {mode === 'signin'
                        ? 'Sign In to Your Portal'
                        : mode === 'signup'
                          ? 'Create Student Account'
                          : 'Reset Local Password'}
                    </h2>
                    <p>
                      {mode === 'signin'
                        ? 'Enter your credentials to enter your Student, Admin, or Super Admin dashboard.'
                        : mode === 'signup'
                          ? 'Register in under a minute to enroll in self-paced programs and earn certificates.'
                          : 'Enter your registered email address and set a new password to regain access.'}
                    </p>
                  </div>

                  {enrollCourse && (
                    <div className="ds-auth-course-preview">
                      <img src={enrollCourse.image} alt={enrollCourse.imageAlt} />
                      <div>
                        <small>Enrolling After Sign-In</small>
                        <strong>{enrollCourse.title}</strong>
                        <span>
                          {getTotalLessons(enrollCourse)} lessons &middot;{' '}
                          {enrollCourse.price === 0 ? 'Free' : formatINR(enrollCourse.price)}
                        </span>
                      </div>
                    </div>
                  )}

                  {mode !== 'forgot' && (
                    <div className="ds-lms-auth-tabs" role="tablist" aria-label="Choose authentication mode">
                      <button
                        type="button"
                        role="tab"
                        aria-selected={mode === 'signin'}
                        className={`ds-lms-auth-tab${mode === 'signin' ? ' is-active' : ''}`}
                        onClick={() => switchMode('signin')}
                      >
                        Sign In
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={mode === 'signup'}
                        className={`ds-lms-auth-tab${mode === 'signup' ? ' is-active' : ''}`}
                        onClick={() => switchMode('signup')}
                      >
                        Create Account
                      </button>
                    </div>
                  )}

                  {error && (
                    <div className="ds-lms-alert is-error" role="alert">
                      {error}
                    </div>
                  )}

                  {success && (
                    <div className="ds-lms-alert is-success" role="status">
                      <CheckCircle2 size={16} aria-hidden="true" />
                      <span>{success}</span>
                    </div>
                  )}

                  {mode === 'signup' && !state.settings.allowSelfRegistration ? (
                    <div className="ds-lms-alert is-warn">
                      Public student registration is currently paused by the administrator. Please sign in with an existing account.
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="ds-lms-auth-form">
                      {mode === 'signup' && (
                        <div className="ds-lms-field">
                          <label htmlFor="authpage-name">Full Name *</label>
                          <input
                            id="authpage-name"
                            type="text"
                            required
                            className="form-input"
                            placeholder="Enter your full name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                          />
                        </div>
                      )}

                      <div className="ds-lms-field">
                        <label htmlFor="authpage-email">Email Address *</label>
                        <input
                          id="authpage-email"
                          type="email"
                          required
                          className="form-input"
                          placeholder="you@example.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                        />
                      </div>

                      <div className="ds-lms-field">
                        <div className="ds-auth-label-row">
                          <label htmlFor="authpage-password">
                            {mode === 'forgot' ? 'New Password *' : 'Password *'}
                          </label>
                          {mode === 'signin' && (
                            <button
                              type="button"
                              className="ds-auth-forgot-link"
                              onClick={() => switchMode('forgot')}
                            >
                              Forgot password?
                            </button>
                          )}
                        </div>
                        <div className="ds-lms-password-wrap">
                          <input
                            id="authpage-password"
                            type={showPassword ? 'text' : 'password'}
                            required
                            minLength={mode === 'signin' ? 1 : 6}
                            className="form-input"
                            placeholder={mode === 'signin' ? 'Enter your password' : 'Minimum 6 characters'}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                          />
                          <button
                            type="button"
                            className="ds-lms-eye-btn"
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                            onClick={() => setShowPassword((p) => !p)}
                          >
                            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </div>

                      {(mode === 'signup' || mode === 'forgot') && (
                        <div className="ds-lms-field">
                          <label htmlFor="authpage-confirm">Confirm Password *</label>
                          <input
                            id="authpage-confirm"
                            type={showPassword ? 'text' : 'password'}
                            required
                            minLength={6}
                            className="form-input"
                            placeholder="Re-enter password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                          />
                        </div>
                      )}

                      {mode === 'signup' && (
                        <div className="ds-lms-field-row">
                          <div className="ds-lms-field">
                            <label htmlFor="authpage-phone">Phone (Optional)</label>
                            <input
                              id="authpage-phone"
                              type="tel"
                              className="form-input"
                              placeholder="+91 98XXX XXXXX"
                              value={phone}
                              onChange={(e) => setPhone(e.target.value)}
                            />
                          </div>
                          <div className="ds-lms-field">
                            <label htmlFor="authpage-city">City (Optional)</label>
                            <input
                              id="authpage-city"
                              type="text"
                              className="form-input"
                              placeholder="e.g. Jaipur"
                              value={city}
                              onChange={(e) => setCity(e.target.value)}
                            />
                          </div>
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={busy}
                        className="btn btn-primary btn-block ds-lms-auth-submit"
                      >
                        {mode === 'forgot' && <KeyRound size={15} aria-hidden="true" />}
                        <span>
                          {busy
                            ? 'Please wait...'
                            : mode === 'signin'
                              ? enrollCourse
                                ? 'Sign In & Enroll'
                                : 'Sign In to Dashboard'
                              : mode === 'signup'
                                ? enrollCourse
                                  ? 'Create Account & Enroll'
                                  : 'Create Account & Enter Dashboard'
                                : 'Update Password'}
                        </span>
                        <ArrowRight size={16} aria-hidden="true" />
                      </button>

                      {mode === 'forgot' && (
                        <button
                          type="button"
                          className="btn btn-outline-dark btn-block"
                          onClick={() => switchMode('signin')}
                        >
                          Back to Sign In
                        </button>
                      )}
                    </form>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
