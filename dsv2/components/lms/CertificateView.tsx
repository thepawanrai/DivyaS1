import React, { useRef, useState } from 'react';
import { Award, CheckCircle2, Download, Printer, ShieldAlert, X } from 'lucide-react';
import type { LmsCertificate, LmsSettings } from '../../types/lms';
import { SITE_CONFIG } from '../../config/siteConfig';
import { formatDateShort } from '../../utils/lmsCrypto';

interface CertificateViewProps {
  certificate: LmsCertificate;
  settings: LmsSettings;
  onClose?: () => void;
}

export const CertificateView: React.FC<CertificateViewProps> = ({
  certificate,
  settings,
  onClose,
}) => {
  const [downloading, setDownloading] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPng = async () => {
    setDownloading(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1600;
      canvas.height = 1131;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Obsidian luxury parchment gradient
      const bg = ctx.createRadialGradient(800, 420, 120, 800, 565, 950);
      bg.addColorStop(0, '#1B160E');
      bg.addColorStop(0.65, '#0D0B08');
      bg.addColorStop(1, '#050403');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Outer gold frame
      ctx.strokeStyle = '#D9AF45';
      ctx.lineWidth = 6;
      ctx.strokeRect(42, 42, 1516, 1047);

      // Inner champagne filigree frame
      ctx.strokeStyle = 'rgba(243, 215, 123, 0.52)';
      ctx.lineWidth = 2;
      ctx.strokeRect(64, 64, 1472, 1003);

      // Corner ornaments
      const corners = [
        [64, 64],
        [1536, 64],
        [64, 1067],
        [1536, 1067],
      ];
      ctx.fillStyle = '#F3D77B';
      corners.forEach(([cx, cy]) => {
        ctx.beginPath();
        ctx.arc(cx, cy, 8, 0, Math.PI * 2);
        ctx.fill();
      });

      // Top brand title
      ctx.textAlign = 'center';
      ctx.fillStyle = '#F3D77B';
      ctx.font = '700 26px Georgia, serif';
      ctx.fillText(settings.brandTitle.toUpperCase(), 800, 162);

      ctx.fillStyle = 'rgba(243, 215, 123, 0.78)';
      ctx.font = '600 18px Inter, Arial, sans-serif';
      ctx.fillText(settings.instituteCredentials, 800, 200);

      // Gold divider line
      ctx.strokeStyle = 'rgba(217, 175, 69, 0.6)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(520, 232);
      ctx.lineTo(1080, 232);
      ctx.stroke();

      // Main Certificate heading
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 56px Georgia, serif';
      ctx.fillText('Certificate of Completion', 800, 326);

      ctx.fillStyle = '#C8C8C8';
      ctx.font = '400 24px Inter, Arial, sans-serif';
      ctx.fillText('This proudly certifies that', 800, 396);

      // Student name
      ctx.fillStyle = '#F3D77B';
      ctx.font = 'italic 700 72px Georgia, serif';
      ctx.fillText(certificate.studentName, 800, 492);

      // Underline beneath name
      ctx.strokeStyle = 'rgba(243, 215, 123, 0.48)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(390, 520);
      ctx.lineTo(1210, 520);
      ctx.stroke();

      ctx.fillStyle = '#E5E5E5';
      ctx.font = '400 24px Inter, Arial, sans-serif';
      ctx.fillText('has successfully completed all lessons and mastery assessment for', 800, 582);

      // Course title
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 38px Georgia, serif';
      ctx.fillText(certificate.courseTitle, 800, 646);

      // Score & Credential subtitle
      ctx.fillStyle = '#D9AF45';
      ctx.font = '600 22px Inter, Arial, sans-serif';
      ctx.fillText(
        `${certificate.certificateTitle}  •  Assessment Score: ${certificate.score}%`,
        800,
        702,
      );

      // Bottom signature & verification row
      ctx.strokeStyle = 'rgba(217, 175, 69, 0.4)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(180, 880);
      ctx.lineTo(540, 880);
      ctx.moveTo(1060, 880);
      ctx.lineTo(1420, 880);
      ctx.stroke();

      ctx.fillStyle = '#F3D77B';
      ctx.font = 'italic 600 28px Georgia, serif';
      ctx.fillText(settings.signatoryName, 360, 862);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '600 18px Inter, Arial, sans-serif';
      ctx.fillText(settings.signatoryTitle, 360, 916);

      // Seal badge in centre
      ctx.strokeStyle = '#D9AF45';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(800, 885, 76, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(243, 215, 123, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(800, 885, 64, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#F3D77B';
      ctx.font = '700 16px Inter, Arial, sans-serif';
      ctx.fillText(
        certificate.verifiedStatus === 'valid' ? 'VERIFIED' : 'REVOKED',
        800,
        880,
      );
      ctx.fillStyle = '#D9AF45';
      ctx.font = '600 13px Inter, Arial, sans-serif';
      ctx.fillText(certificate.certificateCode, 800, 904);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '600 22px Inter, Arial, sans-serif';
      ctx.fillText(formatDateShort(certificate.issuedAt), 1240, 862);
      ctx.fillStyle = '#C8C8C8';
      ctx.font = '600 18px Inter, Arial, sans-serif';
      ctx.fillText('Date of Issuance', 1240, 916);

      // Verification footer line
      ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
      ctx.font = '500 16px Inter, Arial, sans-serif';
      ctx.fillText(`Certificate ID: ${certificate.certificateCode}  •  Faculty: ${certificate.instructorName}`, 800, 1020);

      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `${certificate.certificateCode}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="ds-cert-overlay-wrap">
      <div className="ds-cert-toolbar ds-no-print">
        <div className="ds-cert-status-pill">
          {certificate.verifiedStatus === 'valid' ? (
            <>
              <CheckCircle2 size={15} />
              <span>Verified Certificate · {certificate.certificateCode}</span>
            </>
          ) : (
            <>
              <ShieldAlert size={15} />
              <span>Revoked Certificate · {certificate.certificateCode}</span>
            </>
          )}
        </div>
        <div className="ds-cert-actions">
          <button
            type="button"
            className="btn btn-primary ds-lms-btn-sm"
            onClick={handleDownloadPng}
            disabled={downloading}
          >
            <Download size={15} />
            <span>{downloading ? 'Preparing...' : 'Download PNG'}</span>
          </button>
          <button
            type="button"
            className="btn btn-outline-dark ds-lms-btn-sm"
            onClick={handlePrint}
          >
            <Printer size={15} />
            <span>Print / PDF</span>
          </button>
          {onClose && (
            <button
              type="button"
              className="ds-lms-icon-btn"
              onClick={onClose}
              aria-label="Close certificate preview"
            >
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      <div ref={cardRef} className="ds-cert-sheet ds-print-area">
        <div className="ds-cert-inner-frame">
          <span className="ds-cert-corner is-tl" aria-hidden="true" />
          <span className="ds-cert-corner is-tr" aria-hidden="true" />
          <span className="ds-cert-corner is-bl" aria-hidden="true" />
          <span className="ds-cert-corner is-br" aria-hidden="true" />

          <div className="ds-cert-header">
            <img
              src={SITE_CONFIG.assets.faviconUrl}
              alt=""
              className="ds-cert-crest"
              width={56}
              height={56}
            />
            <span className="ds-cert-brand">{settings.brandTitle}</span>
            <span className="ds-cert-creds">{settings.instituteCredentials}</span>
          </div>

          <div className="ds-cert-body">
            <span className="ds-cert-ribbon">Official Academic Credential</span>
            <h2 className="ds-cert-heading">Certificate of Completion</h2>
            <p className="ds-cert-pre">This is to proudly certify that</p>
            <div className="ds-cert-student-name">{certificate.studentName}</div>
            <p className="ds-cert-desc">
              has successfully completed all curriculum modules, contemplative exercises, and the final mastery assessment for
            </p>
            <div className="ds-cert-course-title">{certificate.courseTitle}</div>
            <div className="ds-cert-meta-row">
              <span>{certificate.certificateTitle}</span>
              <span aria-hidden="true">&middot;</span>
              <span>Score: {certificate.score}%</span>
              <span aria-hidden="true">&middot;</span>
              <span>Faculty: {certificate.instructorName}</span>
            </div>
          </div>

          <div className="ds-cert-footer">
            <div className="ds-cert-sign">
              <div className="ds-cert-sign-script">{settings.signatoryName}</div>
              <div className="ds-cert-sign-line" />
              <div className="ds-cert-sign-role">{settings.signatoryTitle}</div>
            </div>

            <div className={`ds-cert-seal${certificate.verifiedStatus === 'revoked' ? ' is-revoked' : ''}`}>
              <Award size={22} />
              <strong>{certificate.verifiedStatus === 'valid' ? 'VERIFIED' : 'REVOKED'}</strong>
              <span>{certificate.certificateCode}</span>
            </div>

            <div className="ds-cert-sign">
              <div className="ds-cert-date-val">{formatDateShort(certificate.issuedAt)}</div>
              <div className="ds-cert-sign-line" />
              <div className="ds-cert-sign-role">Date of Issuance</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
