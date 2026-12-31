import React, { useMemo, useState } from 'react';
import {
  Activity,
  Award,
  BookOpen,
  Crown,
  Download,
  IndianRupee,
  LayoutDashboard,
  RefreshCcw,
  Settings,
  Shield,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { useLms } from '../../context/LmsContext';
import { formatINR } from '../../config/siteConfig';
import type { LmsRole } from '../../types/lms';
import { downloadTextFile, formatDateShort, formatRoleLabel } from '../../utils/lmsCrypto';

type SuperTab = 'overview' | 'rbac' | 'settings' | 'audit' | 'data';

export const SuperAdminPanel: React.FC = () => {
  const {
    state,
    currentUser,
    createUserBySuperAdmin,
    updateUserRole,
    toggleUserStatus,
    deleteUser,
    updateSettings,
    resetDemoData,
    exportStateJson,
  } = useLms();

  const [tab, setTab] = useState<SuperTab>('overview');
  const [feedback, setFeedback] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  // Create user form
  const [uName, setUName] = useState('');
  const [uEmail, setUEmail] = useState('');
  const [uPassword, setUPassword] = useState('');
  const [uRole, setURole] = useState<LmsRole>('admin');
  const [uCity, setUCity] = useState('');

  // Settings draft
  const [brandTitle, setBrandTitle] = useState(state.settings.brandTitle);
  const [signatoryName, setSignatoryName] = useState(state.settings.signatoryName);
  const [signatoryTitle, setSignatoryTitle] = useState(state.settings.signatoryTitle);
  const [credentials, setCredentials] = useState(state.settings.instituteCredentials);
  const [certPrefix, setCertPrefix] = useState(state.settings.certificatePrefix);
  const [passingScore, setPassingScore] = useState(String(state.settings.defaultPassingScore));
  const [allowReg, setAllowReg] = useState(state.settings.allowSelfRegistration);
  const [supportEmail, setSupportEmail] = useState(state.settings.supportEmail);
  const [banner, setBanner] = useState(state.settings.maintenanceNotice);

  const flash = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback(''), 3000);
  };

  const stats = useMemo(() => {
    const students = state.users.filter((u) => u.role === 'student').length;
    const admins = state.users.filter((u) => u.role === 'admin' || u.role === 'super_admin').length;
    const revenue = state.enrollments.reduce((sum, e) => sum + (e.amountPaid || 0), 0);
    const completed = state.enrollments.filter((e) => e.status === 'completed').length;
    const passRate = state.enrollments.length
      ? Math.round((completed / state.enrollments.length) * 100)
      : 0;
    return { students, admins, revenue, completed, passRate };
  }, [state]);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await createUserBySuperAdmin({
      name: uName,
      email: uEmail,
      password: uPassword,
      role: uRole,
      city: uCity,
    });
    if (res.ok) {
      setUName('');
      setUEmail('');
      setUPassword('');
      setUCity('');
      flash(`${formatRoleLabel(uRole)} account created successfully.`);
    } else {
      flash(res.error || 'Could not create user.');
    }
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const res = updateSettings({
      brandTitle: brandTitle.trim(),
      signatoryName: signatoryName.trim(),
      signatoryTitle: signatoryTitle.trim(),
      instituteCredentials: credentials.trim(),
      certificatePrefix: certPrefix.trim().toUpperCase(),
      defaultPassingScore: Math.min(100, Math.max(10, Number(passingScore) || 70)),
      allowSelfRegistration: allowReg,
      supportEmail: supportEmail.trim(),
      maintenanceNotice: banner.trim(),
    });
    if (res.ok) flash('Platform & certificate settings saved.');
  };

  const NAV: { id: SuperTab; label: string; icon: React.ReactNode; count?: number }[] = [
    { id: 'overview', label: 'Executive Overview', icon: <LayoutDashboard size={16} /> },
    { id: 'rbac', label: 'Roles & Users', icon: <Shield size={16} />, count: state.users.length },
    { id: 'settings', label: 'Certificate & Settings', icon: <Settings size={16} /> },
    { id: 'audit', label: 'Audit Logs', icon: <Activity size={16} />, count: state.auditLogs.length },
    { id: 'data', label: 'Data & Backup', icon: <Download size={16} /> },
  ];

  return (
    <div className="ds-lms-shell">
      <aside className="ds-lms-sidebar" aria-label="Super admin navigation">
        <div className="ds-lms-role-banner is-super">
          <Crown size={18} />
          <div>
            <strong>Super Admin Console</strong>
            <small>{currentUser?.name}</small>
          </div>
        </div>
        <nav className="ds-lms-nav">
          {NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`ds-lms-nav-btn${tab === item.id ? ' is-active' : ''}`}
              onClick={() => setTab(item.id)}
            >
              {item.icon}
              <span>{item.label}</span>
              {typeof item.count === 'number' && (
                <em className="tabular-nums">{item.count}</em>
              )}
            </button>
          ))}
        </nav>
      </aside>

      <div className="ds-lms-main">
        {feedback && <div className="ds-lms-alert is-success">{feedback}</div>}

        {tab === 'overview' && (
          <div className="ds-lms-stack">
            <div className="ds-lms-section-head">
              <div>
                <span className="section-kicker">Full Platform Governance</span>
                <h2>Super Admin Overview</h2>
              </div>
            </div>

            <div className="ds-lms-kpi-grid">
              <div className="ds-lms-kpi-card">
                <Users size={18} />
                <strong className="tabular-nums">{stats.students}</strong>
                <span>Registered Students</span>
              </div>
              <div className="ds-lms-kpi-card">
                <Shield size={18} />
                <strong className="tabular-nums">{stats.admins}</strong>
                <span>Admins &amp; Super Admins</span>
              </div>
              <div className="ds-lms-kpi-card">
                <IndianRupee size={18} />
                <strong className="tabular-nums">{formatINR(stats.revenue)}</strong>
                <span>Enrolled Value (Demo)</span>
              </div>
              <div className="ds-lms-kpi-card">
                <Award size={18} />
                <strong className="tabular-nums">{stats.passRate}%</strong>
                <span>Completion Rate</span>
              </div>
            </div>

            <div className="ds-lms-two-col">
              <div className="ds-lms-panel-card">
                <h3>
                  <BookOpen size={17} />
                  <span>Catalog Snapshot</span>
                </h3>
                <ul className="ds-lms-clean-list">
                  <li>
                    <span>Total Courses</span>
                    <strong className="tabular-nums">{state.courses.length}</strong>
                  </li>
                  <li>
                    <span>Published Tracks</span>
                    <strong className="tabular-nums">
                      {state.courses.filter((c) => c.isPublished).length}
                    </strong>
                  </li>
                  <li>
                    <span>Total Enrollments</span>
                    <strong className="tabular-nums">{state.enrollments.length}</strong>
                  </li>
                  <li>
                    <span>Certificates Issued</span>
                    <strong className="tabular-nums">{state.certificates.length}</strong>
                  </li>
                  <li>
                    <span>Self-Registration</span>
                    <strong className={state.settings.allowSelfRegistration ? 'ds-lms-ok' : 'ds-lms-text-danger'}>
                      {state.settings.allowSelfRegistration ? 'Open' : 'Paused'}
                    </strong>
                  </li>
                </ul>
              </div>

              <div className="ds-lms-panel-card">
                <h3>
                  <Activity size={17} />
                  <span>Recent Activity</span>
                </h3>
                <div className="ds-lms-audit-mini">
                  {state.auditLogs.slice(0, 6).map((log) => (
                    <div key={log.id} className="ds-lms-audit-row">
                      <strong>{log.action}</strong>
                      <span>
                        {log.target} &middot; {log.actorName}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'rbac' && (
          <div className="ds-lms-stack">
            <div className="ds-lms-section-head">
              <div>
                <span className="section-kicker">Role-Based Access Control</span>
                <h2>Manage Users &amp; Roles</h2>
              </div>
            </div>

            <form onSubmit={handleCreateUser} className="ds-lms-panel-card ds-lms-form-stack">
              <h3>
                <UserPlus size={17} />
                <span>Create User Account</span>
              </h3>
              <div className="ds-lms-field-row">
                <input
                  type="text"
                  required
                  className="form-input"
                  placeholder="Full Name"
                  value={uName}
                  onChange={(e) => setUName(e.target.value)}
                />
                <input
                  type="email"
                  required
                  className="form-input"
                  placeholder="Email Address"
                  value={uEmail}
                  onChange={(e) => setUEmail(e.target.value)}
                />
              </div>
              <div className="ds-lms-field-row">
                <input
                  type="password"
                  required
                  minLength={6}
                  className="form-input"
                  placeholder="Password (min 6 chars)"
                  value={uPassword}
                  onChange={(e) => setUPassword(e.target.value)}
                />
                <select
                  className="form-select"
                  value={uRole}
                  onChange={(e) => setURole(e.target.value as LmsRole)}
                >
                  <option value="student">Student</option>
                  <option value="admin">Admin</option>
                  <option value="super_admin">Super Admin</option>
                </select>
                <input
                  type="text"
                  className="form-input"
                  placeholder="City (optional)"
                  value={uCity}
                  onChange={(e) => setUCity(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary ds-lms-btn-sm">
                Create Account
              </button>
            </form>

            <div className="ds-lms-panel-card ds-lms-table-wrap">
              <table className="ds-lms-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {state.users.map((u) => {
                    const isSelf = u.id === currentUser?.id;
                    return (
                      <tr key={u.id}>
                        <td>
                          <strong>{u.name} {isSelf ? '(You)' : ''}</strong>
                          <small className="ds-lms-cell-sub">{u.email}</small>
                        </td>
                        <td>
                          <select
                            aria-label={`Role for ${u.name}`}
                            className="form-select ds-lms-select-sm"
                            value={u.role}
                            onChange={(e) => {
                              const res = updateUserRole(u.id, e.target.value as LmsRole);
                              flash(res.ok ? `Role updated for ${u.name}.` : res.error || 'Error');
                            }}
                          >
                            <option value="student">Student</option>
                            <option value="admin">Admin</option>
                            <option value="super_admin">Super Admin</option>
                          </select>
                        </td>
                        <td>
                          <span className={`ds-lms-badge ${u.status === 'active' ? 'is-green' : 'is-red'}`}>
                            {u.status === 'active' ? 'Active' : 'Suspended'}
                          </span>
                        </td>
                        <td>{formatDateShort(u.joinedAt)}</td>
                        <td>
                          {!isSelf && (
                            <div className="ds-lms-row-actions">
                              <button
                                type="button"
                                className="ds-lms-text-link"
                                onClick={() => {
                                  const res = toggleUserStatus(u.id);
                                  flash(res.ok ? 'Account status updated.' : res.error || 'Error');
                                }}
                              >
                                {u.status === 'active' ? 'Suspend' : 'Activate'}
                              </button>
                              <button
                                type="button"
                                className="ds-lms-icon-btn is-danger"
                                aria-label={`Delete ${u.name}`}
                                onClick={() => {
                                  const res = deleteUser(u.id);
                                  flash(res.ok ? 'Account deleted.' : res.error || 'Error');
                                }}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'settings' && (
          <div className="ds-lms-stack">
            <div className="ds-lms-section-head">
              <div>
                <span className="section-kicker">Branding &amp; Authority</span>
                <h2>Certificate &amp; Platform Settings</h2>
              </div>
            </div>

            <form onSubmit={handleSaveSettings} className="ds-lms-panel-card ds-lms-form-stack">
              <div className="ds-lms-field-row">
                <div className="ds-lms-field">
                  <label htmlFor="st-brand">Institute Name on Certificates</label>
                  <input
                    id="st-brand"
                    type="text"
                    className="form-input"
                    value={brandTitle}
                    onChange={(e) => setBrandTitle(e.target.value)}
                  />
                </div>
                <div className="ds-lms-field">
                  <label htmlFor="st-prefix">Certificate ID Prefix</label>
                  <input
                    id="st-prefix"
                    type="text"
                    className="form-input"
                    value={certPrefix}
                    onChange={(e) => setCertPrefix(e.target.value)}
                  />
                </div>
              </div>

              <div className="ds-lms-field-row">
                <div className="ds-lms-field">
                  <label htmlFor="st-sign">Authorised Signatory Name</label>
                  <input
                    id="st-sign"
                    type="text"
                    className="form-input"
                    value={signatoryName}
                    onChange={(e) => setSignatoryName(e.target.value)}
                  />
                </div>
                <div className="ds-lms-field">
                  <label htmlFor="st-title">Signatory Title</label>
                  <input
                    id="st-title"
                    type="text"
                    className="form-input"
                    value={signatoryTitle}
                    onChange={(e) => setSignatoryTitle(e.target.value)}
                  />
                </div>
              </div>

              <div className="ds-lms-field">
                <label htmlFor="st-creds">Accreditation / Credentials Subtitle</label>
                <input
                  id="st-creds"
                  type="text"
                  className="form-input"
                  value={credentials}
                  onChange={(e) => setCredentials(e.target.value)}
                />
              </div>

              <div className="ds-lms-field-row">
                <div className="ds-lms-field">
                  <label htmlFor="st-pass">Default Quiz Passing Score (%)</label>
                  <input
                    id="st-pass"
                    type="number"
                    min={10}
                    max={100}
                    className="form-input"
                    value={passingScore}
                    onChange={(e) => setPassingScore(e.target.value)}
                  />
                </div>
                <div className="ds-lms-field">
                  <label htmlFor="st-email">Support Email</label>
                  <input
                    id="st-email"
                    type="email"
                    className="form-input"
                    value={supportEmail}
                    onChange={(e) => setSupportEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="ds-lms-field">
                <label htmlFor="st-notice">Optional Portal Notice Banner</label>
                <input
                  id="st-notice"
                  type="text"
                  className="form-input"
                  placeholder="Leave blank to hide banner"
                  value={banner}
                  onChange={(e) => setBanner(e.target.value)}
                />
              </div>

              <label className="ds-lms-check">
                <input
                  type="checkbox"
                  checked={allowReg}
                  onChange={(e) => setAllowReg(e.target.checked)}
                />
                <span>Allow public Student Sign-Up from header</span>
              </label>

              <button type="submit" className="btn btn-primary ds-lms-btn-sm">
                Save Settings
              </button>
            </form>
          </div>
        )}

        {tab === 'audit' && (
          <div className="ds-lms-stack">
            <div className="ds-lms-section-head">
              <div>
                <span className="section-kicker">Traceability</span>
                <h2>System Audit Log</h2>
              </div>
            </div>

            <div className="ds-lms-panel-card ds-lms-table-wrap">
              <table className="ds-lms-table">
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>Actor</th>
                    <th>Role</th>
                    <th>Action</th>
                    <th>Target</th>
                  </tr>
                </thead>
                <tbody>
                  {state.auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td>{new Date(log.createdAt).toLocaleString('en-IN')}</td>
                      <td><strong>{log.actorName}</strong></td>
                      <td><span className="ds-lms-pill">{formatRoleLabel(log.actorRole)}</span></td>
                      <td>{log.action}</td>
                      <td>{log.target}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'data' && (
          <div className="ds-lms-stack">
            <div className="ds-lms-section-head">
              <div>
                <span className="section-kicker">Local Browser Storage</span>
                <h2>Data Export &amp; Reset</h2>
              </div>
            </div>

            <div className="ds-lms-panel-card ds-lms-form-stack">
              <h3>Export LMS Snapshot (JSON)</h3>
              <p className="ds-lms-muted">
                Download a complete backup of courses, enrollments, certificates, announcements, and settings stored in this browser.
              </p>
              <button
                type="button"
                className="btn btn-primary ds-lms-btn-sm"
                onClick={() =>
                  downloadTextFile(
                    `divyashakti-lms-backup-${new Date().toISOString().slice(0, 10)}.json`,
                    exportStateJson(),
                    'application/json',
                  )
                }
              >
                <Download size={15} />
                <span>Download Backup JSON</span>
              </button>
            </div>

            <div className="ds-lms-panel-card ds-lms-form-stack">
              <h3>Reset Demo Data</h3>
              <p className="ds-lms-muted">
                Restore the original 4 DivyaShakti self-paced courses, demo accounts, and sample certificate. This clears custom browser changes.
              </p>
              {!confirmReset ? (
                <button
                  type="button"
                  className="btn btn-outline-dark ds-lms-btn-sm"
                  onClick={() => setConfirmReset(true)}
                >
                  <RefreshCcw size={15} />
                  <span>Reset Local LMS Data</span>
                </button>
              ) : (
                <div className="ds-lms-row-actions">
                  <button
                    type="button"
                    className="btn btn-primary ds-lms-btn-sm"
                    onClick={() => {
                      resetDemoData();
                      setConfirmReset(false);
                    }}
                  >
                    Confirm Reset &amp; Sign Out
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-dark ds-lms-btn-sm"
                    onClick={() => setConfirmReset(false)}
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
