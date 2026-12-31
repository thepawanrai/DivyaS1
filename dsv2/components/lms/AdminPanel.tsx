import React, { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  LayoutDashboard,
  Megaphone,
  MessageSquare,
  Pin,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import { useLms } from '../../context/LmsContext';
import { formatINR, SITE_CONFIG } from '../../config/siteConfig';
import type { LmsCertificate, LmsCourse, LmsLessonType } from '../../types/lms';
import { formatDateShort } from '../../utils/lmsCrypto';

interface AdminPanelProps {
  onViewCertificate: (cert: LmsCertificate) => void;
}

type AdminTab =
  | 'overview'
  | 'courses'
  | 'students'
  | 'certificates'
  | 'announcements'
  | 'doubts';

export const AdminPanel: React.FC<AdminPanelProps> = ({ onViewCertificate }) => {
  const {
    state,
    currentUser,
    createCourse,
    updateCourse,
    deleteCourse,
    addOrUpdateModule,
    deleteModule,
    addOrUpdateLesson,
    deleteLesson,
    addOrUpdateQuizQuestion,
    deleteQuizQuestion,
    enrollInCourse,
    resetEnrollmentProgress,
    issueCertificateManually,
    setCertificateStatus,
    createAnnouncement,
    togglePinAnnouncement,
    deleteAnnouncement,
    replySupportMessage,
    getTotalLessons,
  } = useLms();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [feedback, setFeedback] = useState('');
  const [selectedCourseId, setSelectedCourseId] = useState<string>(state.courses[0]?.id || '');

  // New Course form
  const [showNewCourse, setShowNewCourse] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Angelic Modalities');
  const [newLevel, setNewLevel] = useState<LmsCourse['level']>('Beginner Friendly');
  const [newPrice, setNewPrice] = useState('0');
  const [newInstructor, setNewInstructor] = useState(currentUser?.name || 'DivyaShakti Faculty');
  const [newDesc, setNewDesc] = useState('');

  // Module / Lesson / Quiz add forms inside course builder
  const [modTitle, setModTitle] = useState('');
  const [lessonModId, setLessonModId] = useState('');
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonType, setLessonType] = useState<LmsLessonType>('video');
  const [lessonMins, setLessonMins] = useState('15');
  const [lessonContent, setLessonContent] = useState('');

  const [qPrompt, setQPrompt] = useState('');
  const [qOpt0, setQOpt0] = useState('');
  const [qOpt1, setQOpt1] = useState('');
  const [qOpt2, setQOpt2] = useState('');
  const [qOpt3, setQOpt3] = useState('');
  const [qCorrect, setQCorrect] = useState(0);
  const [qExplain, setQExplain] = useState('');

  // Student search & manual enroll
  const [studentQuery, setStudentQuery] = useState('');
  const [enrollStudentId, setEnrollStudentId] = useState('');
  const [enrollCourseId, setEnrollCourseId] = useState(state.courses[0]?.id || '');

  // Manual certificate issuance
  const [certStudentId, setCertStudentId] = useState('');
  const [certCourseId, setCertCourseId] = useState(state.courses[0]?.id || '');
  const [certScore, setCertScore] = useState('92');

  // Announcement form
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');
  const [annTarget, setAnnTarget] = useState<'all' | 'student' | 'admin'>('all');
  const [annPinned, setAnnPinned] = useState(false);

  // Support replies map
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const flash = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback(''), 2800);
  };

  const students = useMemo(
    () => state.users.filter((u) => u.role === 'student'),
    [state.users],
  );
  const filteredStudents = useMemo(() => {
    const q = studentQuery.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) => s.name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q),
    );
  }, [students, studentQuery]);

  const activeCourse =
    state.courses.find((c) => c.id === selectedCourseId) || state.courses[0];

  const openDoubtsCount = state.supportMessages.filter((m) => m.status === 'open').length;

  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createCourse({
      slug: newTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, ''),
      number: String(state.courses.length + 1).padStart(2, '0'),
      title: newTitle.trim(),
      subtitle: newDesc.trim().slice(0, 120) || 'Self-paced spiritual education track.',
      category: newCategory,
      modality: newCategory,
      level: newLevel,
      durationLabel: 'Self-Paced Track',
      price: Math.max(0, Number(newPrice) || 0),
      isPublished: true,
      instructorName: newInstructor.trim() || 'DivyaShakti Faculty',
      image: SITE_CONFIG.assets.offerCelestialArt,
      imageAlt: newTitle.trim(),
      description: newDesc.trim() || 'Structured self-paced program from DivyaShakti Occult Sciences.',
      certificateTitle: `Certificate in ${newTitle.trim()}`,
      passingScore: state.settings.defaultPassingScore || 70,
    });
    if (res.ok && res.data) {
      setSelectedCourseId(res.data.id);
      setNewTitle('');
      setNewDesc('');
      setNewPrice('0');
      setShowNewCourse(false);
      flash('Course created and published!');
    } else {
      flash(res.error || 'Could not create course.');
    }
  };

  const handleAddModule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCourse) return;
    const res = addOrUpdateModule(activeCourse.id, { title: modTitle });
    if (res.ok) {
      setModTitle('');
      flash('Module added to syllabus.');
    }
  };

  const handleAddLesson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCourse) return;
    const targetModId = lessonModId || activeCourse.modules[0]?.id;
    if (!targetModId) {
      flash('Please create a module first.');
      return;
    }
    const res = addOrUpdateLesson(activeCourse.id, targetModId, {
      title: lessonTitle,
      type: lessonType,
      durationMinutes: Math.max(1, Number(lessonMins) || 12),
      summary: lessonContent.slice(0, 110) || 'Study guide and practice overview.',
      content: lessonContent || 'Structured lesson content added by faculty.',
      keyPoints: ['Core insight from this lesson', 'Apply calmly through daily reflection'],
    });
    if (res.ok) {
      setLessonTitle('');
      setLessonContent('');
      flash('Lesson added.');
    }
  };

  const handleAddQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCourse) return;
    const options = [qOpt0, qOpt1, qOpt2, qOpt3].filter((o) => o.trim().length > 0);
    if (options.length < 2) {
      flash('Please provide at least two quiz options.');
      return;
    }
    const res = addOrUpdateQuizQuestion(activeCourse.id, {
      prompt: qPrompt,
      options,
      correctIndex: Math.min(qCorrect, options.length - 1),
      explanation: qExplain,
    });
    if (res.ok) {
      setQPrompt('');
      setQOpt0('');
      setQOpt1('');
      setQOpt2('');
      setQOpt3('');
      setQCorrect(0);
      setQExplain('');
      flash('Quiz question added.');
    }
  };

  const handleManualEnroll = (e: React.FormEvent) => {
    e.preventDefault();
    if (!enrollStudentId || !enrollCourseId) return;
    const res = enrollInCourse(enrollCourseId, enrollStudentId, 'ADMIN-ENROLLED');
    flash(res.ok ? 'Student enrolled successfully.' : res.error || 'Failed to enroll.');
  };

  const handleManualCert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!certStudentId || !certCourseId) return;
    const res = issueCertificateManually(
      certStudentId,
      certCourseId,
      Math.min(100, Math.max(0, Number(certScore) || 100)),
    );
    if (res.ok && res.data) {
      flash(`Certificate ${res.data.certificateCode} issued!`);
    } else {
      flash(res.error || 'Could not issue certificate.');
    }
  };

  const handlePostAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createAnnouncement({
      title: annTitle,
      body: annBody,
      targetRole: annTarget,
      pinned: annPinned,
    });
    if (res.ok) {
      setAnnTitle('');
      setAnnBody('');
      setAnnPinned(false);
      flash('Announcement posted.');
    } else {
      flash(res.error || 'Failed to post.');
    }
  };

  const NAV: { id: AdminTab; label: string; icon: React.ReactNode; count?: number }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={16} /> },
    { id: 'courses', label: 'Course Builder', icon: <BookOpen size={16} />, count: state.courses.length },
    { id: 'students', label: 'Students', icon: <Users size={16} />, count: students.length },
    { id: 'certificates', label: 'Certificates', icon: <Award size={16} />, count: state.certificates.length },
    { id: 'announcements', label: 'Announcements', icon: <Megaphone size={16} /> },
    { id: 'doubts', label: 'Student Doubts', icon: <MessageSquare size={16} />, count: openDoubtsCount },
  ];

  return (
    <div className="ds-lms-shell">
      <aside className="ds-lms-sidebar" aria-label="Admin panel navigation">
        <div className="ds-lms-role-banner is-admin">
          <ShieldCheck size={18} />
          <div>
            <strong>Admin Studio</strong>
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
              {typeof item.count === 'number' && item.count > 0 && (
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
                <span className="section-kicker">Academic Operations</span>
                <h2>Admin Dashboard</h2>
              </div>
              <button
                type="button"
                className="btn btn-primary ds-lms-btn-sm"
                onClick={() => {
                  setTab('courses');
                  setShowNewCourse(true);
                }}
              >
                <Plus size={15} />
                <span>New Course</span>
              </button>
            </div>

            <div className="ds-lms-kpi-grid">
              <div className="ds-lms-kpi-card">
                <Users size={18} />
                <strong className="tabular-nums">{students.length}</strong>
                <span>Students</span>
              </div>
              <div className="ds-lms-kpi-card">
                <BookOpen size={18} />
                <strong className="tabular-nums">
                  {state.courses.filter((c) => c.isPublished).length}/{state.courses.length}
                </strong>
                <span>Published Courses</span>
              </div>
              <div className="ds-lms-kpi-card">
                <Award size={18} />
                <strong className="tabular-nums">
                  {state.certificates.filter((c) => c.verifiedStatus === 'valid').length}
                </strong>
                <span>Valid Certificates</span>
              </div>
              <div className="ds-lms-kpi-card">
                <MessageSquare size={18} />
                <strong className="tabular-nums">{openDoubtsCount}</strong>
                <span>Open Doubts</span>
              </div>
            </div>

            <div className="ds-lms-panel-card">
              <h3>Course Enrollment &amp; Completion</h3>
              <div className="ds-lms-bars">
                {state.courses.map((course) => {
                  const enrs = state.enrollments.filter((e) => e.courseId === course.id);
                  const avg = enrs.length
                    ? Math.round(enrs.reduce((s, e) => s + e.progressPercent, 0) / enrs.length)
                    : 0;
                  return (
                    <div key={course.id} className="ds-lms-bar-row">
                      <div className="ds-lms-bar-head">
                        <strong>{course.title}</strong>
                        <span className="tabular-nums">
                          {enrs.length} enrolled &middot; {avg}% avg completion
                        </span>
                      </div>
                      <div className="ds-lms-progress-track">
                        <div className="ds-lms-progress-fill" style={{ width: `${avg}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {tab === 'courses' && (
          <div className="ds-lms-stack">
            <div className="ds-lms-section-head">
              <div>
                <span className="section-kicker">Dynamic Curriculum</span>
                <h2>Course Builder</h2>
              </div>
              <button
                type="button"
                className="btn btn-primary ds-lms-btn-sm"
                onClick={() => setShowNewCourse((v) => !v)}
              >
                <Plus size={15} />
                <span>{showNewCourse ? 'Close Form' : 'Create Course'}</span>
              </button>
            </div>

            {showNewCourse && (
              <form onSubmit={handleCreateCourse} className="ds-lms-panel-card ds-lms-form-stack">
                <h3>New Self-Paced Course</h3>
                <div className="ds-lms-field-row">
                  <div className="ds-lms-field">
                    <label htmlFor="nc-title">Course Title *</label>
                    <input
                      id="nc-title"
                      type="text"
                      required
                      className="form-input"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="e.g. Pendulum Dowsing Mastery"
                    />
                  </div>
                  <div className="ds-lms-field">
                    <label htmlFor="nc-cat">Category</label>
                    <input
                      id="nc-cat"
                      type="text"
                      className="form-input"
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                    />
                  </div>
                </div>
                <div className="ds-lms-field-row">
                  <div className="ds-lms-field">
                    <label htmlFor="nc-level">Level</label>
                    <select
                      id="nc-level"
                      className="form-select"
                      value={newLevel}
                      onChange={(e) => setNewLevel(e.target.value as LmsCourse['level'])}
                    >
                      <option value="Beginner Friendly">Beginner Friendly</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="All Levels">All Levels</option>
                    </select>
                  </div>
                  <div className="ds-lms-field">
                    <label htmlFor="nc-price">Fee (₹ - 0 for Free)</label>
                    <input
                      id="nc-price"
                      type="number"
                      min={0}
                      className="form-input"
                      value={newPrice}
                      onChange={(e) => setNewPrice(e.target.value)}
                    />
                  </div>
                  <div className="ds-lms-field">
                    <label htmlFor="nc-inst">Instructor</label>
                    <input
                      id="nc-inst"
                      type="text"
                      className="form-input"
                      value={newInstructor}
                      onChange={(e) => setNewInstructor(e.target.value)}
                    />
                  </div>
                </div>
                <div className="ds-lms-field">
                  <label htmlFor="nc-desc">Description</label>
                  <textarea
                    id="nc-desc"
                    rows={2}
                    className="form-input ds-lms-textarea"
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    placeholder="Concise overview shown to prospective students..."
                  />
                </div>
                <button type="submit" className="btn btn-primary ds-lms-btn-sm">
                  Create &amp; Publish
                </button>
              </form>
            )}

            <div className="ds-lms-builder-grid">
              <div className="ds-lms-panel-card ds-lms-course-list">
                <h3>All Courses ({state.courses.length})</h3>
                {state.courses.map((course) => (
                  <button
                    key={course.id}
                    type="button"
                    className={`ds-lms-course-pick${activeCourse?.id === course.id ? ' is-active' : ''}`}
                    onClick={() => setSelectedCourseId(course.id)}
                  >
                    <div>
                      <strong>{course.title}</strong>
                      <small>
                        {getTotalLessons(course)} lessons &middot; {course.quiz.length} quiz Qs &middot;{' '}
                        {course.price === 0 ? 'Free' : formatINR(course.price)}
                      </small>
                    </div>
                    <span className={`ds-lms-badge ${course.isPublished ? 'is-green' : 'is-gold'}`}>
                      {course.isPublished ? 'Live' : 'Draft'}
                    </span>
                  </button>
                ))}
              </div>

              {activeCourse && (
                <div className="ds-lms-stack-sm">
                  <div className="ds-lms-panel-card">
                    <div className="ds-lms-ann-top">
                      <div>
                        <span className="ds-lms-pill">{activeCourse.category}</span>
                        <h3>{activeCourse.title}</h3>
                      </div>
                      <div className="ds-lms-row-actions">
                        <button
                          type="button"
                          className="btn btn-outline-dark ds-lms-btn-sm"
                          onClick={() =>
                            updateCourse(activeCourse.id, {
                              isPublished: !activeCourse.isPublished,
                            })
                          }
                        >
                          {activeCourse.isPublished ? <EyeOff size={14} /> : <Eye size={14} />}
                          <span>{activeCourse.isPublished ? 'Unpublish' : 'Publish'}</span>
                        </button>
                        <button
                          type="button"
                          className="ds-lms-icon-btn is-danger"
                          aria-label="Delete course"
                          onClick={() => {
                            const res = deleteCourse(activeCourse.id);
                            if (res.ok) flash('Course deleted.');
                          }}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>

                    <div className="ds-lms-field-row">
                      <div className="ds-lms-field">
                        <label>Passing Score (%)</label>
                        <input
                          type="number"
                          min={10}
                          max={100}
                          className="form-input"
                          value={activeCourse.passingScore}
                          onChange={(e) =>
                            updateCourse(activeCourse.id, {
                              passingScore: Math.min(100, Math.max(10, Number(e.target.value) || 70)),
                            })
                          }
                        />
                      </div>
                      <div className="ds-lms-field">
                        <label>Fee (₹)</label>
                        <input
                          type="number"
                          min={0}
                          className="form-input"
                          value={activeCourse.price}
                          onChange={(e) =>
                            updateCourse(activeCourse.id, {
                              price: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                        />
                      </div>
                    </div>
                  </div>

                  {/* Modules & Lessons */}
                  <div className="ds-lms-panel-card ds-lms-form-stack">
                    <h3>Modules &amp; Lessons</h3>
                    {activeCourse.modules.map((mod) => (
                      <div key={mod.id} className="ds-lms-mod-editor">
                        <div className="ds-lms-ann-top">
                          <strong>{mod.title}</strong>
                          <button
                            type="button"
                            className="ds-lms-icon-btn is-danger"
                            aria-label="Delete module"
                            onClick={() => deleteModule(activeCourse.id, mod.id)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                        <ul className="ds-lms-lesson-editor-list">
                          {mod.lessons.map((l) => (
                            <li key={l.id}>
                              <span>
                                {l.title} <small>({l.type} · {l.durationMinutes}m)</small>
                              </span>
                              <button
                                type="button"
                                className="ds-lms-text-danger"
                                onClick={() => deleteLesson(activeCourse.id, mod.id, l.id)}
                              >
                                Remove
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}

                    <form onSubmit={handleAddModule} className="ds-lms-inline-form">
                      <input
                        type="text"
                        required
                        className="form-input"
                        placeholder="New module title..."
                        value={modTitle}
                        onChange={(e) => setModTitle(e.target.value)}
                      />
                      <button type="submit" className="btn btn-outline-dark ds-lms-btn-sm">
                        + Module
                      </button>
                    </form>

                    <form onSubmit={handleAddLesson} className="ds-lms-subform">
                      <h4>Add New Lesson</h4>
                      <div className="ds-lms-field-row">
                        <select
                          className="form-select"
                          value={lessonModId || activeCourse.modules[0]?.id || ''}
                          onChange={(e) => setLessonModId(e.target.value)}
                        >
                          {activeCourse.modules.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.title}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          required
                          className="form-input"
                          placeholder="Lesson title"
                          value={lessonTitle}
                          onChange={(e) => setLessonTitle(e.target.value)}
                        />
                      </div>
                      <div className="ds-lms-field-row">
                        <select
                          className="form-select"
                          value={lessonType}
                          onChange={(e) => setLessonType(e.target.value as LmsLessonType)}
                        >
                          <option value="video">Video Lecture</option>
                          <option value="reading">Reading Guide</option>
                          <option value="practice">Guided Practice</option>
                          <option value="audio">Audio Contemplation</option>
                        </select>
                        <input
                          type="number"
                          min={1}
                          className="form-input"
                          placeholder="Minutes"
                          value={lessonMins}
                          onChange={(e) => setLessonMins(e.target.value)}
                        />
                      </div>
                      <textarea
                        rows={2}
                        className="form-input ds-lms-textarea"
                        placeholder="Lesson study content..."
                        value={lessonContent}
                        onChange={(e) => setLessonContent(e.target.value)}
                      />
                      <button type="submit" className="btn btn-primary ds-lms-btn-sm">
                        + Add Lesson
                      </button>
                    </form>
                  </div>

                  {/* Quiz Manager */}
                  <div className="ds-lms-panel-card ds-lms-form-stack">
                    <h3>Mastery Quiz ({activeCourse.quiz.length} Questions)</h3>
                    {activeCourse.quiz.map((q, i) => (
                      <div key={q.id} className="ds-lms-mod-editor">
                        <div className="ds-lms-ann-top">
                          <strong>
                            Q{i + 1}. {q.prompt}
                          </strong>
                          <button
                            type="button"
                            className="ds-lms-icon-btn is-danger"
                            aria-label="Delete quiz question"
                            onClick={() => deleteQuizQuestion(activeCourse.id, q.id)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                        <small className="ds-lms-muted">
                          Answer: {q.options[q.correctIndex]}
                        </small>
                      </div>
                    ))}

                    <form onSubmit={handleAddQuestion} className="ds-lms-subform">
                      <h4>Add Quiz Question</h4>
                      <input
                        type="text"
                        required
                        className="form-input"
                        placeholder="Question prompt"
                        value={qPrompt}
                        onChange={(e) => setQPrompt(e.target.value)}
                      />
                      <div className="ds-lms-field-row">
                        <input
                          type="text"
                          required
                          className="form-input"
                          placeholder="Option 1"
                          value={qOpt0}
                          onChange={(e) => setQOpt0(e.target.value)}
                        />
                        <input
                          type="text"
                          required
                          className="form-input"
                          placeholder="Option 2"
                          value={qOpt1}
                          onChange={(e) => setQOpt1(e.target.value)}
                        />
                      </div>
                      <div className="ds-lms-field-row">
                        <input
                          type="text"
                          className="form-input"
                          placeholder="Option 3 (optional)"
                          value={qOpt2}
                          onChange={(e) => setQOpt2(e.target.value)}
                        />
                        <input
                          type="text"
                          className="form-input"
                          placeholder="Option 4 (optional)"
                          value={qOpt3}
                          onChange={(e) => setQOpt3(e.target.value)}
                        />
                      </div>
                      <div className="ds-lms-field-row">
                        <select
                          className="form-select"
                          value={qCorrect}
                          onChange={(e) => setQCorrect(Number(e.target.value))}
                        >
                          <option value={0}>Correct: Option 1</option>
                          <option value={1}>Correct: Option 2</option>
                          <option value={2}>Correct: Option 3</option>
                          <option value={3}>Correct: Option 4</option>
                        </select>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="Brief explanation"
                          value={qExplain}
                          onChange={(e) => setQExplain(e.target.value)}
                        />
                      </div>
                      <button type="submit" className="btn btn-primary ds-lms-btn-sm">
                        + Add Question
                      </button>
                    </form>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'students' && (
          <div className="ds-lms-stack">
            <div className="ds-lms-section-head">
              <div>
                <span className="section-kicker">Learners &amp; Enrollments</span>
                <h2>Student Directory</h2>
              </div>
              <input
                type="search"
                className="form-input ds-lms-search-sm"
                placeholder="Search students..."
                value={studentQuery}
                onChange={(e) => setStudentQuery(e.target.value)}
              />
            </div>

            <form onSubmit={handleManualEnroll} className="ds-lms-panel-card ds-lms-inline-form">
              <select
                required
                className="form-select"
                value={enrollStudentId}
                onChange={(e) => setEnrollStudentId(e.target.value)}
              >
                <option value="">Select student to enroll...</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.email})
                  </option>
                ))}
              </select>
              <select
                required
                className="form-select"
                value={enrollCourseId}
                onChange={(e) => setEnrollCourseId(e.target.value)}
              >
                {state.courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
              <button type="submit" className="btn btn-primary ds-lms-btn-sm">
                Enroll Student
              </button>
            </form>

            <div className="ds-lms-panel-card ds-lms-table-wrap">
              <table className="ds-lms-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>City</th>
                    <th>Enrollments</th>
                    <th>Joined</th>
                    <th>Progress Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((student) => {
                    const enrs = state.enrollments.filter((e) => e.userId === student.id);
                    return (
                      <tr key={student.id}>
                        <td>
                          <strong>{student.name}</strong>
                          <small className="ds-lms-cell-sub">{student.email}</small>
                        </td>
                        <td>{student.city || '-'}</td>
                        <td>
                          {enrs.length === 0 ? (
                            <span className="ds-lms-muted">No courses</span>
                          ) : (
                            enrs.map((e) => {
                              const c = state.courses.find((item) => item.id === e.courseId);
                              return (
                                <div key={e.id} className="ds-lms-enr-mini">
                                  <span>{c?.title || 'Course'}</span>
                                  <strong className="tabular-nums">{e.progressPercent}%</strong>
                                </div>
                              );
                            })
                          )}
                        </td>
                        <td>{formatDateShort(student.joinedAt)}</td>
                        <td>
                          {enrs.map((e) => (
                            <button
                              key={e.id}
                              type="button"
                              className="ds-lms-text-link"
                              onClick={() => {
                                resetEnrollmentProgress(e.id);
                                flash('Progress reset.');
                              }}
                            >
                              <RotateCcw size={12} /> Reset
                            </button>
                          ))}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'certificates' && (
          <div className="ds-lms-stack">
            <div className="ds-lms-section-head">
              <div>
                <span className="section-kicker">Credential Registry</span>
                <h2>Issued Certificates</h2>
              </div>
            </div>

            <form onSubmit={handleManualCert} className="ds-lms-panel-card ds-lms-form-stack">
              <h3>Issue Certificate Manually</h3>
              <div className="ds-lms-field-row">
                <select
                  required
                  className="form-select"
                  value={certStudentId}
                  onChange={(e) => setCertStudentId(e.target.value)}
                >
                  <option value="">Select student...</option>
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
                <select
                  required
                  className="form-select"
                  value={certCourseId}
                  onChange={(e) => setCertCourseId(e.target.value)}
                >
                  {state.courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={0}
                  max={100}
                  className="form-input"
                  value={certScore}
                  onChange={(e) => setCertScore(e.target.value)}
                  placeholder="Score %"
                />
                <button type="submit" className="btn btn-primary ds-lms-btn-sm">
                  Issue
                </button>
              </div>
            </form>

            <div className="ds-lms-panel-card ds-lms-table-wrap">
              <table className="ds-lms-table">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Student</th>
                    <th>Course</th>
                    <th>Score</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {state.certificates.map((cert) => (
                    <tr key={cert.id}>
                      <td><strong>{cert.certificateCode}</strong></td>
                      <td>{cert.studentName}</td>
                      <td>{cert.courseTitle}</td>
                      <td className="tabular-nums">{cert.score}%</td>
                      <td>
                        <span className={`ds-lms-badge ${cert.verifiedStatus === 'valid' ? 'is-green' : 'is-red'}`}>
                          {cert.verifiedStatus === 'valid' ? 'Valid' : 'Revoked'}
                        </span>
                      </td>
                      <td>
                        <div className="ds-lms-row-actions">
                          <button
                            type="button"
                            className="ds-lms-text-link"
                            onClick={() => onViewCertificate(cert)}
                          >
                            View
                          </button>
                          <button
                            type="button"
                            className={cert.verifiedStatus === 'valid' ? 'ds-lms-text-danger' : 'ds-lms-text-link'}
                            onClick={() =>
                              setCertificateStatus(
                                cert.id,
                                cert.verifiedStatus === 'valid' ? 'revoked' : 'valid',
                              )
                            }
                          >
                            {cert.verifiedStatus === 'valid' ? 'Revoke' : 'Reinstate'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'announcements' && (
          <div className="ds-lms-stack">
            <div className="ds-lms-section-head">
              <div>
                <span className="section-kicker">Academy Broadcasts</span>
                <h2>Announcements</h2>
              </div>
            </div>

            <form onSubmit={handlePostAnnouncement} className="ds-lms-panel-card ds-lms-form-stack">
              <h3>Post New Announcement</h3>
              <div className="ds-lms-field-row">
                <input
                  type="text"
                  required
                  className="form-input"
                  placeholder="Headline"
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                />
                <select
                  className="form-select"
                  value={annTarget}
                  onChange={(e) => setAnnTarget(e.target.value as 'all' | 'student' | 'admin')}
                >
                  <option value="all">All Users</option>
                  <option value="student">Students Only</option>
                  <option value="admin">Admins Only</option>
                </select>
              </div>
              <textarea
                rows={3}
                required
                className="form-input ds-lms-textarea"
                placeholder="Write the announcement message..."
                value={annBody}
                onChange={(e) => setAnnBody(e.target.value)}
              />
              <div className="ds-lms-ann-form-foot">
                <label className="ds-lms-check">
                  <input
                    type="checkbox"
                    checked={annPinned}
                    onChange={(e) => setAnnPinned(e.target.checked)}
                  />
                  <span>Pin to top</span>
                </label>
                <button type="submit" className="btn btn-primary ds-lms-btn-sm">
                  Publish Announcement
                </button>
              </div>
            </form>

            <div className="ds-lms-stack-sm">
              {state.announcements.map((ann) => (
                <div key={ann.id} className="ds-lms-panel-card">
                  <div className="ds-lms-ann-top">
                    <div>
                      <strong>{ann.title}</strong>
                      <small className="ds-lms-cell-sub">
                        Audience: {ann.targetRole} &middot; {formatDateShort(ann.createdAt)}
                      </small>
                    </div>
                    <div className="ds-lms-row-actions">
                      <button
                        type="button"
                        className="ds-lms-icon-btn"
                        aria-label="Pin announcement"
                        onClick={() => togglePinAnnouncement(ann.id)}
                      >
                        <Pin size={14} fill={ann.pinned ? 'currentColor' : 'none'} />
                      </button>
                      <button
                        type="button"
                        className="ds-lms-icon-btn is-danger"
                        aria-label="Delete announcement"
                        onClick={() => deleteAnnouncement(ann.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <p>{ann.body}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'doubts' && (
          <div className="ds-lms-stack">
            <div className="ds-lms-section-head">
              <div>
                <span className="section-kicker">Mentorship Queue</span>
                <h2>Student Doubts</h2>
              </div>
            </div>

            {state.supportMessages.length === 0 ? (
              <div className="ds-lms-empty">
                <CheckCircle2 size={24} />
                <p>No student questions yet.</p>
              </div>
            ) : (
              <div className="ds-lms-stack-sm">
                {state.supportMessages.map((msg) => (
                  <div key={msg.id} className="ds-lms-panel-card ds-lms-form-stack">
                    <div className="ds-lms-ann-top">
                      <div>
                        <strong>{msg.subject}</strong>
                        <small className="ds-lms-cell-sub">
                          {msg.studentName} ({msg.studentEmail}) &middot;{' '}
                          {msg.courseTitle || 'General'}
                        </small>
                      </div>
                      <span className={`ds-lms-badge ${msg.status === 'resolved' ? 'is-green' : 'is-gold'}`}>
                        {msg.status === 'resolved' ? 'Resolved' : 'Open'}
                      </span>
                    </div>
                    <p>{msg.message}</p>
                    {msg.reply && (
                      <div className="ds-lms-reply-box">
                        <strong>Replied by {msg.repliedBy}</strong>
                        <p>{msg.reply}</p>
                      </div>
                    )}
                    <div className="ds-lms-inline-form">
                      <input
                        type="text"
                        className="form-input"
                        placeholder="Write or update faculty reply..."
                        value={replyDrafts[msg.id] ?? ''}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({ ...prev, [msg.id]: e.target.value }))
                        }
                      />
                      <button
                        type="button"
                        className="btn btn-primary ds-lms-btn-sm"
                        onClick={() => {
                          const text = replyDrafts[msg.id] || '';
                          const res = replySupportMessage(msg.id, text, true);
                          if (res.ok) {
                            setReplyDrafts((prev) => ({ ...prev, [msg.id]: '' }));
                            flash('Reply sent and marked resolved.');
                          }
                        }}
                      >
                        Send Reply
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
