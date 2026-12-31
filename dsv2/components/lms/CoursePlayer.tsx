import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Download,
  FileText,
  Headphones,
  HelpCircle,
  Pause,
  Play,
  PlayCircle,
  RotateCcw,
} from 'lucide-react';
import { useLms } from '../../context/LmsContext';
import type { LmsCertificate, LmsCourse, LmsEnrollment, LmsLesson } from '../../types/lms';
import { downloadTextFile } from '../../utils/lmsCrypto';

interface CoursePlayerProps {
  course: LmsCourse;
  enrollment: LmsEnrollment;
  onBack: () => void;
  onViewCertificate: (cert: LmsCertificate) => void;
}

function getLessonIcon(type: LmsLesson['type']) {
  switch (type) {
    case 'video':
      return <PlayCircle size={15} aria-hidden="true" />;
    case 'audio':
      return <Headphones size={15} aria-hidden="true" />;
    case 'practice':
      return <BookOpen size={15} aria-hidden="true" />;
    default:
      return <FileText size={15} aria-hidden="true" />;
  }
}

export const CoursePlayer: React.FC<CoursePlayerProps> = ({
  course,
  enrollment,
  onBack,
  onViewCertificate,
}) => {
  const {
    currentUser,
    toggleLessonComplete,
    setLastLesson,
    saveLessonNote,
    toggleBookmark,
    submitQuizAttempt,
    getUserCertificates,
  } = useLms();

  const flatLessons = useMemo(
    () =>
      course.modules.flatMap((mod) =>
        mod.lessons.map((lesson) => ({ module: mod, lesson })),
      ),
    [course.modules],
  );

  const initialLessonId = useMemo(() => {
    if (
      enrollment.lastLessonId &&
      flatLessons.some((f) => f.lesson.id === enrollment.lastLessonId)
    ) {
      return enrollment.lastLessonId;
    }
    return flatLessons[0]?.lesson.id || '';
  }, [enrollment.lastLessonId, flatLessons]);

  const [activeMode, setActiveMode] = useState<'lesson' | 'quiz' | 'resources'>('lesson');
  const [activeLessonId, setActiveLessonId] = useState<string>(initialLessonId);
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {};
    course.modules.forEach((m) => {
      map[m.id] = true;
    });
    return map;
  });

  // Simulated lecture player state for engaging video/audio lessons
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState<1 | 1.25 | 1.5 | 2>(1);

  // Notes draft (debounced save)
  const [noteDraft, setNoteDraft] = useState('');
  const [noteSavedMsg, setNoteSavedMsg] = useState('');

  // Quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizFeedback, setQuizFeedback] = useState<{
    score: number;
    passed: boolean;
    correctCount: number;
    total: number;
    certificate?: LmsCertificate;
  } | null>(null);
  const [quizError, setQuizError] = useState('');

  const activeEntry = useMemo(
    () => flatLessons.find((f) => f.lesson.id === activeLessonId) || flatLessons[0],
    [flatLessons, activeLessonId],
  );

  const activeIndex = useMemo(
    () => flatLessons.findIndex((f) => f.lesson.id === activeEntry?.lesson.id),
    [flatLessons, activeEntry],
  );

  useEffect(() => {
    if (!activeEntry) return;
    setNoteDraft(enrollment.notesByLesson[activeEntry.lesson.id] || '');
    setNoteSavedMsg('');
    setIsPlaying(false);
    setElapsedSeconds(0);
  }, [activeEntry?.lesson.id]);

  useEffect(() => {
    if (!isPlaying || !activeEntry) return;
    const totalSec = Math.max(60, activeEntry.lesson.durationMinutes * 60);
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => {
        const next = prev + playbackSpeed;
        if (next >= totalSec) {
          setIsPlaying(false);
          return totalSec;
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPlaying, playbackSpeed, activeEntry]);

  const selectLesson = (lessonId: string) => {
    setActiveMode('lesson');
    setActiveLessonId(lessonId);
    setLastLesson(course.id, lessonId);
  };

  const handleSaveNote = () => {
    if (!activeEntry) return;
    saveLessonNote(course.id, activeEntry.lesson.id, noteDraft);
    setNoteSavedMsg('Saved');
    window.setTimeout(() => setNoteSavedMsg(''), 1800);
  };

  const handleSubmitQuiz = (e: React.FormEvent) => {
    e.preventDefault();
    setQuizError('');
    if (Object.keys(quizAnswers).length < course.quiz.length) {
      setQuizError('Please answer all questions before submitting the mastery quiz.');
      return;
    }
    const res = submitQuizAttempt(course.id, quizAnswers);
    if (!res.ok || !res.data) {
      setQuizError(res.error || 'Could not submit quiz.');
      return;
    }
    setQuizFeedback({
      score: res.data.attempt.score,
      passed: res.data.attempt.passed,
      correctCount: res.data.attempt.correctCount,
      total: res.data.attempt.totalQuestions,
      certificate: res.data.certificate,
    });
  };

  const currentCert = useMemo(() => {
    if (!currentUser) return undefined;
    return getUserCertificates(currentUser.id).find(
      (c) => c.courseId === course.id && c.verifiedStatus === 'valid',
    );
  }, [currentUser, getUserCertificates, course.id]);

  const lessonCompleted = activeEntry
    ? enrollment.completedLessonIds.includes(activeEntry.lesson.id)
    : false;
  const lessonBookmarked = activeEntry
    ? enrollment.bookmarks.includes(activeEntry.lesson.id)
    : false;

  const formatTime = (sec: number) => {
    const s = Math.floor(sec);
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  };

  return (
    <div className="ds-player-wrap">
      <div className="ds-player-topbar">
        <button type="button" className="ds-lms-back-btn" onClick={onBack}>
          <ArrowLeft size={16} />
          <span>Back to Dashboard</span>
        </button>

        <div className="ds-player-title-group">
          <span className="ds-player-kicker">{course.category}</span>
          <h2 className="ds-player-course-title">{course.title}</h2>
        </div>

        <div className="ds-player-progress-pill">
          <div className="ds-lms-progress-track is-compact">
            <div
              className="ds-lms-progress-fill"
              style={{ width: `${enrollment.progressPercent}%` }}
            />
          </div>
          <span className="tabular-nums">{enrollment.progressPercent}% Complete</span>
        </div>
      </div>

      <div className="ds-player-grid">
        {/* Sidebar Syllabus */}
        <aside className="ds-player-sidebar" aria-label="Course syllabus">
          <div className="ds-player-sidebar-tabs">
            <button
              type="button"
              className={activeMode === 'lesson' ? 'is-active' : ''}
              onClick={() => setActiveMode('lesson')}
            >
              <BookOpen size={14} />
              <span>Lessons</span>
            </button>
            <button
              type="button"
              className={activeMode === 'quiz' ? 'is-active' : ''}
              onClick={() => setActiveMode('quiz')}
            >
              <HelpCircle size={14} />
              <span>Quiz ({course.quiz.length})</span>
            </button>
            <button
              type="button"
              className={activeMode === 'resources' ? 'is-active' : ''}
              onClick={() => setActiveMode('resources')}
            >
              <Download size={14} />
              <span>Files</span>
            </button>
          </div>

          <div className="ds-player-modules">
            {course.modules.map((mod) => {
              const isOpen = expandedModules[mod.id] !== false;
              const modDone = mod.lessons.filter((l) =>
                enrollment.completedLessonIds.includes(l.id),
              ).length;
              return (
                <div key={mod.id} className="ds-player-mod">
                  <button
                    type="button"
                    className="ds-player-mod-head"
                    onClick={() =>
                      setExpandedModules((prev) => ({ ...prev, [mod.id]: !isOpen }))
                    }
                  >
                    <span className="ds-player-mod-title">
                      {isOpen ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                      <span>{mod.title}</span>
                    </span>
                    <span className="ds-player-mod-count tabular-nums">
                      {modDone}/{mod.lessons.length}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="ds-player-lesson-list">
                      {mod.lessons.map((lesson) => {
                        const done = enrollment.completedLessonIds.includes(lesson.id);
                        const isActive =
                          activeMode === 'lesson' && activeEntry?.lesson.id === lesson.id;
                        return (
                          <button
                            key={lesson.id}
                            type="button"
                            className={`ds-player-lesson-row${isActive ? ' is-active' : ''}${done ? ' is-done' : ''}`}
                            onClick={() => selectLesson(lesson.id)}
                          >
                            <span className="ds-player-lesson-check">
                              {done ? (
                                <CheckCircle2 size={15} />
                              ) : (
                                getLessonIcon(lesson.type)
                              )}
                            </span>
                            <span className="ds-player-lesson-meta">
                              <strong>{lesson.title}</strong>
                              <small>
                                {lesson.type} &middot; {lesson.durationMinutes} min
                              </small>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}

            <button
              type="button"
              className={`ds-player-quiz-link${activeMode === 'quiz' ? ' is-active' : ''}`}
              onClick={() => setActiveMode('quiz')}
            >
              <Award size={16} />
              <span>
                <strong>Mastery Quiz &amp; Certificate</strong>
                <small>
                  {enrollment.passedQuiz
                    ? `Passed · Best score ${enrollment.bestScore}%`
                    : `Pass with ${course.passingScore}% to earn certificate`}
                </small>
              </span>
            </button>

            {currentCert && (
              <button
                type="button"
                className="btn btn-primary btn-block ds-lms-btn-sm ds-player-cert-cta"
                onClick={() => onViewCertificate(currentCert)}
              >
                <Award size={15} />
                <span>View My Certificate</span>
              </button>
            )}
          </div>
        </aside>

        {/* Main Learning Stage */}
        <div className="ds-player-stage">
          {activeMode === 'lesson' && activeEntry && (
            <>
              {(activeEntry.lesson.type === 'video' || activeEntry.lesson.type === 'audio') && (
                <div className="ds-player-media-box">
                  <img
                    src={course.image}
                    alt={course.imageAlt}
                    className="ds-player-media-bg"
                  />
                  <div className="ds-player-media-overlay">
                    <span className="ds-player-media-badge">
                      {activeEntry.lesson.type === 'video' ? 'Guided Lecture' : 'Audio Contemplation'}
                    </span>
                    <button
                      type="button"
                      className="ds-player-play-btn"
                      aria-label={isPlaying ? 'Pause lesson' : 'Play lesson'}
                      onClick={() => setIsPlaying((prev) => !prev)}
                    >
                      {isPlaying ? <Pause size={26} /> : <Play size={26} />}
                    </button>
                    <p className="ds-player-media-caption">{activeEntry.lesson.title}</p>
                    <div className="ds-player-controls">
                      <span className="tabular-nums">
                        {formatTime(elapsedSeconds)} / {formatTime(activeEntry.lesson.durationMinutes * 60)}
                      </span>
                      <input
                        type="range"
                        aria-label="Lesson progress"
                        min={0}
                        max={activeEntry.lesson.durationMinutes * 60}
                        value={Math.min(elapsedSeconds, activeEntry.lesson.durationMinutes * 60)}
                        onChange={(e) => setElapsedSeconds(Number(e.target.value))}
                        className="ds-player-scrubber"
                      />
                      <button
                        type="button"
                        className="ds-player-speed-btn"
                        onClick={() =>
                          setPlaybackSpeed((prev) =>
                            prev === 1 ? 1.25 : prev === 1.25 ? 1.5 : prev === 1.5 ? 2 : 1,
                          )
                        }
                      >
                        {playbackSpeed}x
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div className="ds-player-lesson-card">
                <div className="ds-player-lesson-header">
                  <div>
                    <span className="ds-player-kicker">
                      {activeEntry.module.title} &middot; {activeEntry.lesson.durationMinutes} min
                    </span>
                    <h3 className="ds-player-lesson-title">{activeEntry.lesson.title}</h3>
                  </div>

                  <div className="ds-player-lesson-actions">
                    <button
                      type="button"
                      className={`ds-lms-icon-btn${lessonBookmarked ? ' is-bookmarked' : ''}`}
                      onClick={() => toggleBookmark(course.id, activeEntry.lesson.id)}
                      title={lessonBookmarked ? 'Remove bookmark' : 'Bookmark lesson'}
                      aria-label={lessonBookmarked ? 'Remove bookmark' : 'Bookmark lesson'}
                    >
                      <Bookmark size={16} fill={lessonBookmarked ? 'currentColor' : 'none'} />
                    </button>

                    <button
                      type="button"
                      className={`btn ${lessonCompleted ? 'btn-outline-dark' : 'btn-primary'} ds-lms-btn-sm`}
                      onClick={() => toggleLessonComplete(course.id, activeEntry.lesson.id)}
                    >
                      <CheckCircle2 size={15} />
                      <span>{lessonCompleted ? 'Completed' : 'Mark Complete'}</span>
                    </button>
                  </div>
                </div>

                <p className="ds-player-summary">{activeEntry.lesson.summary}</p>
                <div className="ds-player-body-text">{activeEntry.lesson.content}</div>

                {activeEntry.lesson.keyPoints.length > 0 && (
                  <div className="ds-player-keypoints">
                    <h4>Key Takeaways</h4>
                    <ul>
                      {activeEntry.lesson.keyPoints.map((kp) => (
                        <li key={kp}>
                          <CheckCircle2 size={14} aria-hidden="true" />
                          <span>{kp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {activeEntry.lesson.reflectionPrompt && (
                  <div className="ds-player-reflection">
                    <span className="ds-player-kicker">Reflection Prompt</span>
                    <p>{activeEntry.lesson.reflectionPrompt}</p>
                  </div>
                )}

                {/* Personal Study Notes */}
                <div className="ds-player-notes-box">
                  <div className="ds-player-notes-head">
                    <h4>My Private Study Notes</h4>
                    <div className="ds-player-notes-actions">
                      {noteSavedMsg && <span className="ds-lms-saved-tag">{noteSavedMsg}</span>}
                      <button
                        type="button"
                        className="btn btn-outline-dark ds-lms-btn-sm"
                        onClick={handleSaveNote}
                      >
                        Save Note
                      </button>
                    </div>
                  </div>
                  <textarea
                    rows={4}
                    className="form-input ds-lms-textarea"
                    placeholder="Capture your reflections, invocations, or key insights from this lesson..."
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    onBlur={handleSaveNote}
                  />
                </div>

                {/* Prev / Next Navigation */}
                <div className="ds-player-nav-footer">
                  <button
                    type="button"
                    className="btn btn-outline-dark ds-lms-btn-sm"
                    disabled={activeIndex <= 0}
                    onClick={() => selectLesson(flatLessons[activeIndex - 1].lesson.id)}
                  >
                    <ArrowLeft size={15} />
                    <span>Previous Lesson</span>
                  </button>

                  {activeIndex < flatLessons.length - 1 ? (
                    <button
                      type="button"
                      className="btn btn-primary ds-lms-btn-sm"
                      onClick={() => {
                        if (!lessonCompleted) {
                          toggleLessonComplete(course.id, activeEntry.lesson.id);
                        }
                        selectLesson(flatLessons[activeIndex + 1].lesson.id);
                      }}
                    >
                      <span>{lessonCompleted ? 'Next Lesson' : 'Complete & Next'}</span>
                      <ArrowRight size={15} />
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-primary ds-lms-btn-sm"
                      onClick={() => {
                        if (!lessonCompleted) {
                          toggleLessonComplete(course.id, activeEntry.lesson.id);
                        }
                        setActiveMode('quiz');
                      }}
                    >
                      <span>Take Mastery Quiz</span>
                      <Award size={15} />
                    </button>
                  )}
                </div>
              </div>
            </>
          )}

          {activeMode === 'quiz' && (
            <div className="ds-player-lesson-card">
              <div className="ds-player-lesson-header">
                <div>
                  <span className="ds-player-kicker">Final Certification Assessment</span>
                  <h3 className="ds-player-lesson-title">{course.title} - Mastery Quiz</h3>
                </div>
                <span className="ds-lms-pill">Pass: {course.passingScore}%</span>
              </div>

              {course.quiz.length === 0 ? (
                <div className="ds-lms-empty">
                  <Clock size={24} />
                  <p>No quiz questions have been published for this course yet. Check back soon or contact your instructor.</p>
                </div>
              ) : (
                <>
                  {enrollment.progressPercent < 100 && (
                    <div className="ds-lms-alert is-warn">
                      Tip: You are at {enrollment.progressPercent}% lesson completion. You can attempt the quiz now, and your certificate will unlock automatically once all lessons are marked complete and you pass with {course.passingScore}%+.
                    </div>
                  )}

                  {quizFeedback && (
                    <div className={`ds-lms-alert ${quizFeedback.passed ? 'is-success' : 'is-error'}`}>
                      <div>
                        <strong>
                          {quizFeedback.passed
                            ? `Congratulations! You passed with ${quizFeedback.score}% (${quizFeedback.correctCount}/${quizFeedback.total}).`
                            : `You scored ${quizFeedback.score}% (${quizFeedback.correctCount}/${quizFeedback.total}). Pass score is ${course.passingScore}%.`}
                        </strong>
                        {quizFeedback.certificate && (
                          <div className="ds-lms-inline-action">
                            <span>Certificate {quizFeedback.certificate.certificateCode} unlocked!</span>
                            <button
                              type="button"
                              className="btn btn-primary ds-lms-btn-sm"
                              onClick={() => onViewCertificate(quizFeedback.certificate!)}
                            >
                              <Award size={14} />
                              <span>Open Certificate</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {quizError && <div className="ds-lms-alert is-error">{quizError}</div>}

                  <form onSubmit={handleSubmitQuiz} className="ds-quiz-form">
                    {course.quiz.map((q, qIdx) => {
                      const chosen = quizAnswers[q.id];
                      const showExplanation = quizFeedback !== null;
                      const isCorrect = showExplanation && chosen === q.correctIndex;
                      return (
                        <div key={q.id} className="ds-quiz-question">
                          <h4>
                            <span className="ds-quiz-num">Q{qIdx + 1}.</span> {q.prompt}
                          </h4>
                          <div className="ds-quiz-options">
                            {q.options.map((opt, oIdx) => {
                              const selected = chosen === oIdx;
                              const isAnswer = showExplanation && oIdx === q.correctIndex;
                              return (
                                <label
                                  key={`${q.id}-${oIdx}`}
                                  className={`ds-quiz-option${selected ? ' is-selected' : ''}${
                                    showExplanation && isAnswer ? ' is-correct' : ''
                                  }${showExplanation && selected && !isAnswer ? ' is-wrong' : ''}`}
                                >
                                  <input
                                    type="radio"
                                    name={q.id}
                                    checked={selected}
                                    onChange={() => {
                                      setQuizAnswers((prev) => ({ ...prev, [q.id]: oIdx }));
                                      if (quizFeedback) setQuizFeedback(null);
                                    }}
                                  />
                                  <span>{opt}</span>
                                </label>
                              );
                            })}
                          </div>
                          {showExplanation && (
                            <p className={`ds-quiz-explain${isCorrect ? ' is-ok' : ''}`}>
                              {isCorrect ? 'Correct: ' : 'Note: '}
                              {q.explanation}
                            </p>
                          )}
                        </div>
                      );
                    })}

                    <div className="ds-player-nav-footer">
                      <button
                        type="button"
                        className="btn btn-outline-dark ds-lms-btn-sm"
                        onClick={() => {
                          setQuizAnswers({});
                          setQuizFeedback(null);
                          setQuizError('');
                        }}
                      >
                        <RotateCcw size={15} />
                        <span>Reset Answers</span>
                      </button>

                      <button type="submit" className="btn btn-primary ds-lms-btn-sm">
                        <CheckCircle2 size={15} />
                        <span>Submit Assessment</span>
                      </button>
                    </div>
                  </form>

                  {enrollment.quizAttempts.length > 0 && (
                    <div className="ds-quiz-history">
                      <h4>Previous Attempts</h4>
                      <div className="ds-lms-table-wrap">
                        <table className="ds-lms-table">
                          <thead>
                            <tr>
                              <th>Date</th>
                              <th>Score</th>
                              <th>Correct</th>
                              <th>Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {enrollment.quizAttempts.slice(0, 6).map((a) => (
                              <tr key={a.id}>
                                <td>{new Date(a.attemptedAt).toLocaleDateString('en-IN')}</td>
                                <td className="tabular-nums">{a.score}%</td>
                                <td className="tabular-nums">
                                  {a.correctCount}/{a.totalQuestions}
                                </td>
                                <td>
                                  <span className={`ds-lms-badge ${a.passed ? 'is-green' : 'is-red'}`}>
                                    {a.passed ? 'Passed' : 'Retry'}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {activeMode === 'resources' && (
            <div className="ds-player-lesson-card">
              <span className="ds-player-kicker">Downloadable Study Materials</span>
              <h3 className="ds-player-lesson-title">Course Resources &amp; Worksheets</h3>
              {course.resources.length === 0 ? (
                <div className="ds-lms-empty">
                  <FileText size={24} />
                  <p>No downloadable worksheets are attached to this course yet.</p>
                </div>
              ) : (
                <div className="ds-resource-grid">
                  {course.resources.map((res) => (
                    <div key={res.id} className="ds-resource-card">
                      <div>
                        <span className="ds-lms-pill">{res.type.toUpperCase()}</span>
                        <h4>{res.title}</h4>
                        <p>{res.description}</p>
                      </div>
                      <button
                        type="button"
                        className="btn btn-outline-dark ds-lms-btn-sm"
                        onClick={() =>
                          downloadTextFile(
                            `${res.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`,
                            res.content,
                          )
                        }
                      >
                        <Download size={14} />
                        <span>Download</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
