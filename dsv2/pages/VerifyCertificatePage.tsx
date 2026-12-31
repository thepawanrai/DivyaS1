import React, { useState } from 'react';
import { Award, CheckCircle2, Search, ShieldAlert } from 'lucide-react';
import { useLms } from '../context/LmsContext';
import type { LmsCertificate } from '../types/lms';
import { CertificateView } from '../components/lms/CertificateView';
import { PageHero } from '../components/SharedUI';
import { SITE_CONFIG } from '../config/siteConfig';
import { formatDateShort } from '../utils/lmsCrypto';

export const VerifyCertificatePage: React.FC = () => {
  const { state, verifyCertificate } = useLms();
  const [code, setCode] = useState('');
  const [result, setResult] = useState<LmsCertificate | 'not_found' | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const match = verifyCertificate(code);
    setResult(match || 'not_found');
  };

  return (
    <div className="ds-page">
      <PageHero
        kicker="Credential Verification"
        title="Verify a Certificate"
        subtitle="Enter a DivyaShakti Occult Sciences certificate ID to confirm authenticity and completion details."
        bgImage={SITE_CONFIG.assets.offerCelestialArt}
      />

      <section className="section-pad">
        <div className="container">
          <div className="ds-lms-panel-card ds-verify-box">
            <form onSubmit={handleSubmit} className="ds-lms-inline-form">
              <div className="ds-search-wrap" style={{ flex: 1 }}>
                <Search size={17} className="ds-search-icon" aria-hidden="true" />
                <input
                  type="text"
                  required
                  className="form-input ds-search-input"
                  placeholder="Enter certificate ID (e.g. DSOS-2026-AR-8412)"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary ds-lms-btn-sm">
                <Award size={15} />
                <span>Verify Credential</span>
              </button>
            </form>

            <p className="ds-lms-demo-note">
              Sample issued certificate ID in local demo data: <strong>DSOS-2026-AR-8412</strong>
            </p>

            {result === 'not_found' && (
              <div className="ds-lms-alert is-error">
                <ShieldAlert size={16} />
                <span>No matching certificate was found in the local registry. Check the ID and try again.</span>
              </div>
            )}

            {result && result !== 'not_found' && (
              <div className="ds-lms-stack-sm" style={{ marginTop: 18 }}>
                <div
                  className={`ds-lms-alert ${result.verifiedStatus === 'valid' ? 'is-success' : 'is-error'}`}
                >
                  {result.verifiedStatus === 'valid' ? (
                    <CheckCircle2 size={16} />
                  ) : (
                    <ShieldAlert size={16} />
                  )}
                  <span>
                    <strong>
                      {result.verifiedStatus === 'valid' ? 'Verified Valid' : 'Revoked Credential'}
                    </strong>{' '}
                    Awarded to <strong>{result.studentName}</strong> for{' '}
                    {result.courseTitle} on {formatDateShort(result.issuedAt)} (Score: {result.score}%).
                  </span>
                </div>
                <CertificateView certificate={result} settings={state.settings} />
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
