import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Compass,
  GraduationCap,
  LayoutDashboard,
  Megaphone,
  MessageSquare,
  NotebookPen,
  PlayCircle,
  Search,
  Send,
  User,
} from 'lucide-react';
import { useLms } from '../../context/LmsContext';
import { formatINR } from '../../config/siteConfig';
import type { LmsCertificate } from '../../types/lms';
import { formatDateShort } from '../../utils/lmsCrypto';
import { CoursePlayer } from './CoursePlayer';

interface StudentPanelProps {
  initialCourseId?: string;
  onViewCertificate: (cert: LmsCertificate) => void;
}

type StudentTab =
  | 'overview'
  | 'my-courses'
  | 'catalog'
  | 'certificates'
  | 'notes'
  | 'doubts'
  | 'profile';

export const StudentPanel: React.FC<StudentPanelProps> = ({
  initialCourseId,
  onViewCertificate,
}) => {
  const {
    state,
    currentUser,
    enrollInCourse,
    getUserEnrollments,
    getUserCertificates,
    getTotalLessons,
    verifyCertificate,
    submitSupportMessage,
    updateProfile,
    changePassword,
  } = useLms();

  const [tab, setTab] = useState<StudentTab>('overview');
  const [activeCourseId, setActiveCourseId] = useState<string | null>(initialCourseId || null);
  const [notice, setNotice] = useState('');
  const [verifyInput, setVerifyInput] = useState('');
  const [verifyResult, setVerifyResult] = useState<LmsCertificate | 'not_found' | null>(null);

  // Support / Doubts form
  const [doubtCourseId, setDoubtCourseId] = useState('');
  const [doubtSubject, setDoubtSubject] = useState('');
  const [doubtMessage, setDoubtMessage] = useState('');
  const [doubtStatus, setDoubtStatus] = useState('');

  // Profile form
  const [profileName, setProfileName] = useState(currentUser?.name || '');
  const [profilePhone, setProfilePhone] = useState(currentUser?.phone || '');
  const [profileCity, setProfileCity] = useState(currentUser?.city || '');
  const [profileBio, setProfileBio] = useState(currentUser?.bio || '');
  const [profileMsg, setProfileMsg] = useState('');

  const [curPw, setCurPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [pwMsg, setPwMsg] = useState('');

  const myEnrollments = currentUser ? getUserEnrollments(currentUser.id) : [];
  const myCertificates = currentUser ? getUserCertificates(currentUser.id) : [];
  const myMessages = currentUser
    ? state.supportMessages.filter((m) => m.userId === currentUser.id)
    : [];

  const visibleAnnouncements = useMemo(
    () =>
      state.announcements
        .filter((a) => a.targetRole === 'all' || a.targetRole === 'student')
        .sort((a, b) => Number(b.pinned) - Number(a.pinned)),
    [state.announcements],
  );

  const publishedCourses = useMemo(
    () => state.courses.filter((c) => c.isPublished),
    [state.courses],
  );

  const allNotes = useMemo(() => {
    if (!currentUser) return [];
    const enrollments = getUserEnrollments(currentUser.id);
    const items: { courseTitle: string; courseId: string; lessonId: string; lessonTitle: string; note: string; bookmarked: boolean }[] = [];
    enrollments.forEach((enr) => {
      const course = state.courses.find((c) => c.id === enr.courseId);
      if (!course) return;
      course.modules.forEach((m) => {
        m.lessons.forEach((l) => {
          const note = enr.notesByLesson[l.id]?.trim() || '';
          const bookmarked = enr.bookmarks.includes(l.id);
          if (note || bookmarked) {
            items.push({
              courseTitle: course.title,
              courseId: course.id,
              lessonId: l.id,
              lessonTitle: l.title,
              note,
              bookmarked,
            });
          }
        });
      });
    });
    return items;
  }, [currentUser, getUserEnrollments, state.courses]);

  if (!currentUser) return null;

  const totalCompletedLessons = myEnrollments.reduce(
    (sum, e) => sum + e.completedLessonIds.length,
    0,
  );
  const quizScores = myEnrollments.filter((e) => e.bestScore > 0).map((e) => e.bestScore);
  const avgQuizScore =
    quizScores.length > 0
      ? Math.round(quizScores.reduce((a, b) => a + b, 0) / quizScores.length)
      : 0;

  const continueEnrollment =
    myEnrollments.find((e) => e.status === 'active') || myEnrollments[0];
  const continueCourse = continueEnrollment
    ? state.courses.find((c) => c.id === continueEnrollment.courseId)
    : undefined;

  // If a course player is open
  if (activeCourseId) {
    const course = state.courses.find((c) => c.id === activeCourseId);
    const enrollment = myEnrollments.find((e) => e.courseId === activeCourseId);
    if (course && enrollment) {
      return (
        <CoursePlayer
          course={course}
          enrollment={enrollment}
          onBack={() => setActiveCourseId(null)}
          onViewCertificate={onViewCertificate}
        />
      );
    }
  }

  const handleEnroll = (courseId: string) => {
    const res = enrollInCourse(courseId);
    if (!res.ok) {
      setNotice(res.error || 'Could not enroll.');
      return;
    }
    setNotice('Successfully enrolled! Launching your course player...');
    window.setTimeout(() => {
      setNotice('');
      setActiveCourseId(courseId);
    }, 350);
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    const found = verifyCertificate(verifyInput);
    setVerifyResult(found || 'not_found');
  };

  const handleSubmitDoubt = (e: React.FormEvent) => {
    e.preventDefault();
    setDoubtStatus('');
    const res = submitSupportMessage({
      courseId: doubtCourseId || undefined,
      subject: doubtSubject,
      message: doubtMessage,
    });
    if (!res.ok) {
      setDoubtStatus(res.error || 'Failed to submit.');
      return;
    }
    setDoubtSubject('');
    setDoubtMessage('');
    setDoubtStatus('Your question has been sent to DivyaShakti faculty.');
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const res = updateProfile({
      name: profileName,
      phone: profilePhone,
      city: profileCity,
      bio: profileBio,
    });
    setProfileMsg(res.ok ? 'Profile updated successfully.' : res.error || 'Failed to update.');
  };

  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await changePassword(curPw, newPw);
    if (res.ok) {
      setCurPw('');
      setNewPw('');
      setPwMsg('Password updated successfully.');
    } else {
      setPwMsg(res.error || 'Could not update password.');
    }
  };

  const NAV: { id: StudentTab; label: string; icon: React.ReactNode; count?: number }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={16} /> },
    { id: 'my-courses', label: 'My Courses', icon: <BookOpen size={16} />, count: myEnrollments.length },
    { id: 'catalog', label: 'Browse & Enroll', icon: <Compass size={16} />, count: publishedCourses.length },
    { id: 'certificates', label: 'Certificates', icon: <Award size={16} />, count: myCertificates.length },
    { id: 'notes', label: 'Notes & Bookmarks', icon: <NotebookPen size={16} />, count: allNotes.length },
    { id: 'doubts', label: 'Ask Mentor', icon: <MessageSquare size={16} />, count: myMessages.length },
    { id: 'profile', label: 'Profile', icon: <User size={16} /> },
  ];

  return (
    <div className="ds-lms-shell">
      <aside className="ds-lms-sidebar" aria-label="Student portal navigation">
        <div className="ds-lms-role-banner">
          <GraduationCap size={18} />
          <div>
            <strong>Student Sanctuary</strong>
            <small>{currentUser.name}</small>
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
              {typeof item.count === 'number' && item.count > 0 && (
                <em className="tabular-nums">{item.count}</em>
              )}
            </button>
          ))}
        </nav>
      </aside>

      <div className="ds-lms-main">
        {notice && <div className="ds-lms-alert is-success">{notice}</div>}

        {tab === 'overview' && (
          <div className="ds-lms-stack">
            <div className="ds-lms-section-head">
              <div>
                <span className="section-kicker">Welcome Back</span>
                <h2>Namaste, {currentUser.name.split(' ')[0]}</h2>
              </div>
              <button
                type="button"
                className="btn btn-primary ds-lms-btn-sm"
                onClick={() => setTab('catalog')}
              >
                <span>Explore Courses</span>
                <ArrowRight size={15} />
              </button>
            </div>

            <div className="ds-lms-kpi-grid">
              <div className="ds-lms-kpi-card">
                <BookOpen size={18} />
                <strong className="tabular-nums">{myEnrollments.length}</strong>
                <span>Enrolled Courses</span>
              </div>
              <div className="ds-lms-kpi-card">
                <CheckCircle2 size={18} />
                <strong className="tabular-nums">{totalCompletedLessons}</strong>
                <span>Lessons Completed</span>
              </div>
              <div className="ds-lms-kpi-card">
                <GraduationCap size={18} />
                <strong className="tabular-nums">{avgQuizScore ? `${avgQuizScore}%` : '-'}</strong>
                <span>Avg Quiz Score</span>
              </div>
              <div className="ds-lms-kpi-card">
                <Award size={18} />
                <strong className="tabular-nums">{myCertificates.length}</strong>
                <span>Certificates Earned</span>
              </div>
            </div>

            {continueCourse && continueEnrollment ? (
              <div className="ds-lms-continue-card">
                <img src={continueCourse.image} alt={continueCourse.imageAlt} className="ds-lms-continue-img" />
                <div className="ds-lms-continue-body">
                  <span className="ds-lms-pill">
                    {continueEnrollment.status === 'completed' ? 'Completed' : 'Continue Learning'}
                  </span>
                  <h3>{continueCourse.title}</h3>
                  <p>{continueCourse.subtitle}</p>
                  <div className="ds-lms-progress-row">
                    <div className="ds-lms-progress-track">
                      <div
                        className="ds-lms-progress-fill"
                        style={{ width: `${continueEnrollment.progressPercent}%` }}
                      />
                    </div>
                    <span className="tabular-nums">{continueEnrollment.progressPercent}%</span>
                  </div>
                  <div className="ds-lms-continue-actions">
                    <button
                      type="button"
                      className="btn btn-primary ds-lms-btn-sm"
                      onClick={() => setActiveCourseId(continueCourse.id)}
                    >
                      <PlayCircle size={15} />
                      <span>
                        {continueEnrollment.status === 'completed'
                          ? 'Review Course'
                          : 'Resume Lesson'}
                      </span>
                    </button>
                    {myCertificates.find((c) => c.courseId === continueCourse.id) && (
                      <button
                        type="button"
                        className="btn btn-outline-dark ds-lms-btn-sm"
                        onClick={() =>
                          onViewCertificate(
                            myCertificates.find((c) => c.courseId === continueCourse.id)!,
                          )
                        }
                      >
                        <Award size={15} />
                        <span>View Certificate</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="ds-lms-empty">
                <BookOpen size={28} />
                <h3>Begin Your First Self-Paced Journey</h3>
                <p>Choose a program from our catalog to unlock lessons, study notes, quizzes, and certification.</p>
                <button
                  type="button"
                  className="btn btn-primary ds-lms-btn-sm"
                  onClick={() => setTab('catalog')}
                >
                  Browse Courses
                </button>
              </div>
            )}

            {visibleAnnouncements.length > 0 && (
              <div className="ds-lms-panel-card">
                <div className="ds-lms-card-head">
                  <h3>
                    <Megaphone size={17} />
                    <span>Academy Announcements</span>
                  </h3>
                </div>
                <div className="ds-lms-announcement-list">
                  {visibleAnnouncements.map((ann) => (
                    <article key={ann.id} className="ds-lms-announcement-item">
                      <div className="ds-lms-ann-top">
                        <strong>{ann.title}</strong>
                        {ann.pinned && <span className="ds-lms-badge is-gold">Pinned</span>}
                      </div>
                      <p>{ann.body}</p>
                      <small>
                        {ann.authorName} &middot; {formatDateShort(ann.createdAt)}
                      </small>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'my-courses' && (
          <div className="ds-lms-stack">
            <div className="ds-lms-section-head">
              <div>
                <span className="section-kicker">Your Learning Library</span>
                <h2>My Enrolled Courses</h2>
              </div>
              <button type="button" className="btn btn-outline-dark ds-lms-btn-sm" onClick={() => setTab('catalog')}>
                Enroll in More
              </button>
            </div>

            {myEnrollments.length === 0 ? (
              <div className="ds-lms-empty">
                <BookOpen size={28} />
                <h3>No enrolled courses yet</h3>
                <p>Explore the self-paced catalog to start learning immediately.</p>
                <button type="button" className="btn btn-primary ds-lms-btn-sm" onClick={() => setTab('catalog')}>
                  Browse Self-Paced Catalog
                </button>
              </div>
            ) : (
              <div className="ds-lms-course-grid">
                {myEnrollments.map((enr) => {
                  const course = state.courses.find((c) => c.id === enr.courseId);
                  if (!course) return null;
                  const cert = myCertificates.find(
                    (c) => c.courseId === course.id && c.verifiedStatus === 'valid',
                  );
                  return (
                    <article key={enr.id} className="ds-lms-course-card">
                      <img src={course.image} alt={course.imageAlt} className="ds-lms-course-thumb" />
                      <div className="ds-lms-course-body">
                        <div className="ds-lms-course-meta">
                          <span className="ds-lms-pill">{course.level}</span>
                          <span className={`ds-lms-badge ${enr.status === 'completed' ? 'is-green' : 'is-gold'}`}>
                            {enr.status === 'completed' ? 'Certified' : 'In Progress'}
                          </span>
                        </div>
                        <h3>{course.title}</h3>
                        <p className="ds-lms-course-sub">
                          {enr.completedLessonIds.length}/{getTotalLessons(course)} lessons &middot; Best Quiz:{' '}
                          {enr.bestScore > 0 ? `${enr.bestScore}%` : 'Pending'}
                        </p>
                        <div className="ds-lms-progress-row">
                          <div className="ds-lms-progress-track">
                            <div
                              className="ds-lms-progress-fill"
                              style={{ width: `${enr.progressPercent}%` }}
                            />
                          </div>
                          <span className="tabular-nums">{enr.progressPercent}%</span>
                        </div>
                        <div className="ds-lms-card-actions">
                          <button
                            type="button"
                            className="btn btn-primary ds-lms-btn-sm"
                            onClick={() => setActiveCourseId(course.id)}
                          >
                            <PlayCircle size={15} />
                            <span>{enr.status === 'completed' ? 'Open Course' : 'Continue'}</span>
                          </button>
                          {cert && (
                            <button
                              type="button"
                              className="btn btn-outline-dark ds-lms-btn-sm"
                              onClick={() => onViewCertificate(cert)}
                            >
                              <Award size={15} />
                              <span>Certificate</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {tab === 'catalog' && (
          <div className="ds-lms-stack">
            <div className="ds-lms-section-head">
              <div>
                <span className="section-kicker">Instant Self-Paced Access</span>
                <h2>Browse &amp; Enroll</h2>
              </div>
            </div>

            <div className="ds-lms-course-grid">
              {publishedCourses.map((course) => {
                const enrolled = myEnrollments.some((e) => e.courseId === course.id);
                return (
                  <article key={course.id} className="ds-lms-course-card">
                    <img src={course.image} alt={course.imageAlt} className="ds-lms-course-thumb" />
                    <div className="ds-lms-course-body">
                      <div className="ds-lms-course-meta">
                        <span className="ds-lms-pill">{course.category}</span>
                        <span className="ds-lms-price-tag">
                          {course.price === 0 ? 'Free' : formatINR(course.price)}
                        </span>
                      </div>
                      <h3>{course.title}</h3>
                      <p className="ds-lms-course-sub">{course.description}</p>
                      <small className="ds-lms-muted">
                        {course.durationLabel} &middot; {course.instructorName}
                      </small>
                      <div className="ds-lms-card-actions">
                        {enrolled ? (
                          <button
                            type="button"
                            className="btn btn-outline-dark btn-block ds-lms-btn-sm"
                            onClick={() => setActiveCourseId(course.id)}
                          >
                            <PlayCircle size={15} />
                            <span>Open in Player</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-primary btn-block ds-lms-btn-sm"
                            onClick={() => handleEnroll(course.id)}
                          >
                            <span>
                              {course.price === 0 ? 'Enroll Free Now' : 'Enroll Now (Demo)'}
                            </span>
                            <ArrowRight size={15} />
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'certificates' && (
          <div className="ds-lms-stack">
            <div className="ds-lms-section-head">
              <div>
                <span className="section-kicker">Verified Credentials</span>
                <h2>My Certificates</h2>
              </div>
            </div>

            {myCertificates.length === 0 ? (
              <div className="ds-lms-empty">
                <Award size={28} />
                <h3>No certificates earned yet</h3>
                <p>Complete 100% of lessons and pass the mastery quiz (70%+) in any course to unlock your official certificate.</p>
                <button type="button" className="btn btn-primary ds-lms-btn-sm" onClick={() => setTab('my-courses')}>
                  Continue Learning
                </button>
              </div>
            ) : (
              <div className="ds-lms-course-grid">
                {myCertificates.map((cert) => (
                  <div key={cert.id} className="ds-lms-cert-mini">
                    <div className="ds-lms-cert-mini-head">
                      <Award size={24} />
                      <span className={`ds-lms-badge ${cert.verifiedStatus === 'valid' ? 'is-green' : 'is-red'}`}>
                        {cert.verifiedStatus === 'valid' ? 'Verified' : 'Revoked'}
                      </span>
                    </div>
                    <h3>{cert.certificateTitle}</h3>
                    <p>{cert.courseTitle}</p>
                    <small>
                      ID: <strong>{cert.certificateCode}</strong> &middot; Issued{' '}
                      {formatDateShort(cert.issuedAt)} &middot; Score {cert.score}%
                    </small>
                    <button
                      type="button"
                      className="btn btn-primary ds-lms-btn-sm"
                      onClick={() => onViewCertificate(cert)}
                    >
                      View / Download Certificate
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="ds-lms-panel-card">
              <h3>
                <Search size={17} />
                <span>Verify Any Certificate ID</span>
              </h3>
              <form onSubmit={handleVerify} className="ds-lms-inline-form">
                <input
                  type="text"
                  className="form-input"
                  placeholder="Enter code (e.g. DSOS-2026-AR-8412)"
                  value={verifyInput}
                  onChange={(e) => setVerifyInput(e.target.value)}
                />
                <button type="submit" className="btn btn-outline-dark ds-lms-btn-sm">
                  Verify
                </button>
              </form>
              {verifyResult === 'not_found' && (
                <div className="ds-lms-alert is-error">No certificate found matching that ID.</div>
              )}
              {verifyResult && verifyResult !== 'not_found' && (
                <div className={`ds-lms-alert ${verifyResult.verifiedStatus === 'valid' ? 'is-success' : 'is-error'}`}>
                  <strong>{verifyResult.studentName}</strong> - {verifyResult.certificateTitle} ({verifyResult.score}%,{' '}
                  {formatDateShort(verifyResult.issuedAt)}) · Status:{' '}
                  <strong>{verifyResult.verifiedStatus.toUpperCase()}</strong>
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'notes' && (
          <div className="ds-lms-stack">
            <div className="ds-lms-section-head">
              <div>
                <span className="section-kicker">Personal Reflections</span>
                <h2>Notes &amp; Bookmarked Lessons</h2>
              </div>
            </div>
            {allNotes.length === 0 ? (
              <div className="ds-lms-empty">
                <NotebookPen size={26} />
                <h3>No saved notes or bookmarks yet</h3>
                <p>Bookmark lessons or write study notes inside the course player to revisit them here.</p>
              </div>
            ) : (
              <div className="ds-lms-notes-grid">
                {allNotes.map((item) => (
                  <div key={`${item.courseId}-${item.lessonId}`} className="ds-lms-panel-card">
                    <div className="ds-lms-ann-top">
                      <span className="ds-lms-pill">{item.courseTitle}</span>
                      {item.bookmarked && (
                        <span className="ds-lms-badge is-gold">
                          <Bookmark size={12} /> Bookmarked
                        </span>
                      )}
                    </div>
                    <h4>{item.lessonTitle}</h4>
                    {item.note && <p className="ds-lms-note-text">{item.note}</p>}
                    <button
                      type="button"
                      className="btn btn-outline-dark ds-lms-btn-sm"
                      onClick={() => setActiveCourseId(item.courseId)}
                    >
                      Open Course
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'doubts' && (
          <div className="ds-lms-stack">
            <div className="ds-lms-section-head">
              <div>
                <span className="section-kicker">Faculty Guidance</span>
                <h2>Ask Mentor &amp; Doubts</h2>
              </div>
            </div>

            <form onSubmit={handleSubmitDoubt} className="ds-lms-panel-card ds-lms-form-stack">
              <h3>Submit a Question</h3>
              {doubtStatus && <div className="ds-lms-alert is-success">{doubtStatus}</div>}
              <div className="ds-lms-field-row">
                <div className="ds-lms-field">
                  <label htmlFor="doubt-course">Related Course (Optional)</label>
                  <select
                    id="doubt-course"
                    className="form-select"
                    value={doubtCourseId}
                    onChange={(e) => setDoubtCourseId(e.target.value)}
                  >
                    <option value="">General Enquiry</option>
                    {state.courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="ds-lms-field">
                  <label htmlFor="doubt-subject">Subject *</label>
                  <input
                    id="doubt-subject"
                    type="text"
                    required
                    className="form-input"
                    placeholder="Brief summary of your question"
                    value={doubtSubject}
                    onChange={(e) => setDoubtSubject(e.target.value)}
                  />
                </div>
              </div>
              <div className="ds-lms-field">
                <label htmlFor="doubt-msg">Your Question *</label>
                <textarea
                  id="doubt-msg"
                  rows={3}
                  required
                  className="form-input ds-lms-textarea"
                  placeholder="Share your doubt or reflection..."
                  value={doubtMessage}
                  onChange={(e) => setDoubtMessage(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary ds-lms-btn-sm">
                <Send size={14} />
                <span>Send to Faculty</span>
              </button>
            </form>

            <div className="ds-lms-stack-sm">
              {myMessages.map((msg) => (
                <div key={msg.id} className="ds-lms-panel-card">
                  <div className="ds-lms-ann-top">
                    <strong>{msg.subject}</strong>
                    <span className={`ds-lms-badge ${msg.status === 'resolved' ? 'is-green' : 'is-gold'}`}>
                      {msg.status === 'resolved' ? 'Answered' : 'Pending'}
                    </span>
                  </div>
                  {msg.courseTitle && <small className="ds-lms-muted">{msg.courseTitle}</small>}
                  <p>{msg.message}</p>
                  {msg.reply && (
                    <div className="ds-lms-reply-box">
                      <strong>Reply from {msg.repliedBy}</strong>
                      <p>{msg.reply}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'profile' && (
          <div className="ds-lms-stack">
            <div className="ds-lms-section-head">
              <div>
                <span className="section-kicker">Account Settings</span>
                <h2>My Profile &amp; Security</h2>
              </div>
            </div>

            <form onSubmit={handleSaveProfile} className="ds-lms-panel-card ds-lms-form-stack">
              <h3>Personal Information</h3>
              {profileMsg && <div className="ds-lms-alert is-success">{profileMsg}</div>}
              <div className="ds-lms-field-row">
                <div className="ds-lms-field">
                  <label htmlFor="prof-name">Full Name</label>
                  <input
                    id="prof-name"
                    type="text"
                    required
                    className="form-input"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                  />
                </div>
                <div className="ds-lms-field">
                  <label htmlFor="prof-email">Email</label>
                  <input
                    id="prof-email"
                    type="email"
                    disabled
                    className="form-input"
                    value={currentUser.email}
                  />
                </div>
              </div>
              <div className="ds-lms-field-row">
                <div className="ds-lms-field">
                  <label htmlFor="prof-phone">Phone</label>
                  <input
                    id="prof-phone"
                    type="tel"
                    className="form-input"
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                  />
                </div>
                <div className="ds-lms-field">
                  <label htmlFor="prof-city">City</label>
                  <input
                    id="prof-city"
                    type="text"
                    className="form-input"
                    value={profileCity}
                    onChange={(e) => setProfileCity(e.target.value)}
                  />
                </div>
              </div>
              <div className="ds-lms-field">
                <label htmlFor="prof-bio">Learning Goal / Bio</label>
                <textarea
                  id="prof-bio"
                  rows={3}
                  className="form-input ds-lms-textarea"
                  value={profileBio}
                  onChange={(e) => setProfileBio(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary ds-lms-btn-sm">
                Save Profile
              </button>
            </form>

            <form onSubmit={handlePasswordUpdate} className="ds-lms-panel-card ds-lms-form-stack">
              <h3>Change Password</h3>
              {pwMsg && (
                <div className={`ds-lms-alert ${pwMsg.includes('updated') ? 'is-success' : 'is-error'}`}>
                  {pwMsg}
                </div>
              )}
              <div className="ds-lms-field-row">
                <div className="ds-lms-field">
                  <label htmlFor="pw-current">Current Password</label>
                  <input
                    id="pw-current"
                    type="password"
                    required
                    className="form-input"
                    value={curPw}
                    onChange={(e) => setCurPw(e.target.value)}
                  />
                </div>
                <div className="ds-lms-field">
                  <label htmlFor="pw-new">New Password</label>
                  <input
                    id="pw-new"
                    type="password"
                    required
                    minLength={6}
                    className="form-input"
                    value={newPw}
                    onChange={(e) => setNewPw(e.target.value)}
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-outline-dark ds-lms-btn-sm">
                Update Password
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
