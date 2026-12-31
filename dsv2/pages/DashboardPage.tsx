import React, { useEffect, useState } from 'react';
import {
  Award,
  Crown,
  GraduationCap,
  Lock,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { useLms } from '../context/LmsContext';
import type { LmsCertificate } from '../types/lms';
import { formatRoleLabel, getInitials } from '../utils/lmsCrypto';
import { StudentPanel } from '../components/lms/StudentPanel';
import { AdminPanel } from '../components/lms/AdminPanel';
import { SuperAdminPanel } from '../components/lms/SuperAdminPanel';
import { CertificateView } from '../components/lms/CertificateView';
import type { NavigateFn } from '../components/SharedUI';

interface DashboardPageProps {
  onNavigate: NavigateFn;
  initialCourseId?: string;
}

type ActivePortalView = 'student' | 'admin' | 'super_admin';

export const DashboardPage: React.FC<DashboardPageProps> = ({
  onNavigate,
  initialCourseId,
}) => {
  const { state, currentUser, signOut, demoSignIn } = useLms();
  const [view, setView] = useState<ActivePortalView>('student');
  const [previewCert, setPreviewCert] = useState<LmsCertificate | null>(null);

  useEffect(() => {
    if (!currentUser) return;
    if (initialCourseId) {
      setView('student');
    } else {
      setView(currentUser.role);
    }
  }, [currentUser?.id, currentUser?.role, initialCourseId]);

  if (!currentUser) {
    return (
      <div className="ds-page">
        <section className="section-pad">
          <div className="container">
            <div className="ds-lms-gate-card">
              <div className="ds-lms-gate-icon">
                <Lock size={28} />
              </div>
              <span className="section-kicker">DivyaShakti LMS Portal</span>
              <h1>Sign In to Access Your Learning Sanctuary</h1>
              <p>
                One unified portal for Students, Admins, and Super Admins. Enroll in self-paced programs, complete mastery quizzes, and download verifiable certificates.
              </p>

              <div className="ds-lms-gate-actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => onNavigate('/login')}
                >
                  <span>Sign In</span>
                </button>
                <button
                  type="button"
                  className="btn btn-outline-dark"
                  onClick={() => onNavigate('/signup')}
                >
                  <span>Create Account</span>
                </button>
                <button
                  type="button"
                  className="btn btn-outline-dark"
                  onClick={() => onNavigate('/verify-certificate')}
                >
                  <Award size={16} />
                  <span>Verify a Certificate</span>
                </button>
              </div>

              <div className="ds-lms-demo-box">
                <div className="ds-lms-demo-title">
                  <span>Instant Local Demo Access</span>
                </div>
                <div className="ds-lms-demo-grid">
                  <button
                    type="button"
                    className="ds-lms-demo-btn"
                    onClick={() => demoSignIn('student')}
                  >
                    <GraduationCap size={15} />
                    <span>Student</span>
                  </button>
                  <button
                    type="button"
                    className="ds-lms-demo-btn"
                    onClick={() => demoSignIn('admin')}
                  >
                    <ShieldCheck size={15} />
                    <span>Admin</span>
                  </button>
                  <button
                    type="button"
                    className="ds-lms-demo-btn"
                    onClick={() => demoSignIn('super_admin')}
                  >
                    <Crown size={15} />
                    <span>Super Admin</span>
                  </button>
                </div>
                <p className="ds-lms-demo-note">
                  Accounts and learning records are persisted locally in this browser.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  const canAccessAdmin = currentUser.role === 'admin' || currentUser.role === 'super_admin';
  const canAccessSuper = currentUser.role === 'super_admin';

  return (
    <div className="ds-page ds-lms-page">
      {state.settings.maintenanceNotice && (
        <div className="ds-lms-global-banner" role="status">
          {state.settings.maintenanceNotice}
        </div>
      )}

      <section className="ds-lms-portal-bar">
        <div className="container ds-lms-portal-bar-inner">
          <div className="ds-lms-portal-user">
            <span className="ds-lms-avatar">{getInitials(currentUser.name)}</span>
            <div>
              <strong>{currentUser.name}</strong>
              <small>
                {formatRoleLabel(currentUser.role)} &middot; {currentUser.email}
              </small>
            </div>
          </div>

          <div className="ds-lms-portal-controls">
            {canAccessAdmin && (
              <div className="ds-lms-switcher" role="tablist" aria-label="Switch portal panel">
                {canAccessSuper && (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={view === 'super_admin'}
                    className={view === 'super_admin' ? 'is-active' : ''}
                    onClick={() => setView('super_admin')}
                  >
                    <Crown size={14} />
                    <span>Super Admin</span>
                  </button>
                )}
                <button
                  type="button"
                  role="tab"
                  aria-selected={view === 'admin'}
                  className={view === 'admin' ? 'is-active' : ''}
                  onClick={() => setView('admin')}
                >
                  <ShieldCheck size={14} />
                  <span>Admin</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={view === 'student'}
                  className={view === 'student' ? 'is-active' : ''}
                  onClick={() => setView('student')}
                >
                  <GraduationCap size={14} />
                  <span>Student</span>
                </button>
              </div>
            )}

            <button
              type="button"
              className="btn btn-outline-dark ds-lms-btn-sm"
              onClick={() => {
                signOut();
                onNavigate('/');
              }}
            >
              <LogOut size={14} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </section>

      <section className="section-pad-sm">
        <div className="container">
          {view === 'super_admin' && canAccessSuper && <SuperAdminPanel />}
          {view === 'admin' && canAccessAdmin && (
            <AdminPanel onViewCertificate={(cert) => setPreviewCert(cert)} />
          )}
          {view === 'student' && (
            <StudentPanel
              initialCourseId={initialCourseId}
              onViewCertificate={(cert) => setPreviewCert(cert)}
            />
          )}
        </div>
      </section>

      {previewCert && (
        <div
          className="ds-lms-modal-backdrop ds-cert-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Certificate preview"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewCert(null);
          }}
        >
          <div className="ds-cert-modal-inner">
            <CertificateView
              certificate={previewCert}
              settings={state.settings}
              onClose={() => setPreviewCert(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
};
