import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  buildInitialLmsState,
  DEMO_CREDENTIALS,
  LMS_SESSION_KEY,
  LMS_STORAGE_KEY,
} from '../data/lmsSeed';
import type {
  AuthModalOptions,
  LmsAnnouncement,
  LmsCertificate,
  LmsCourse,
  LmsEnrollment,
  LmsLesson,
  LmsModule,
  LmsQuizAttempt,
  LmsQuizQuestion,
  LmsRole,
  LmsSettings,
  LmsState,
  LmsSupportMessage,
  LmsUser,
} from '../types/lms';
import {
  generateCertificateCode,
  generateId,
  generateSalt,
  hashPassword,
  verifyPassword,
} from '../utils/lmsCrypto';

export interface ActionResult<T = undefined> {
  ok: boolean;
  error?: string;
  data?: T;
}

interface LmsContextValue {
  state: LmsState;
  currentUser: LmsUser | null;
  authModal: AuthModalOptions & { open: boolean };
  openAuthModal: (options?: AuthModalOptions) => void;
  closeAuthModal: () => void;
  pendingNavTarget: string | null;
  clearPendingNavTarget: () => void;

  // Auth
  signIn: (email: string, password: string, enrollCourseId?: string) => Promise<ActionResult<LmsUser>>;
  signUp: (input: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    city?: string;
    enrollCourseId?: string;
  }) => Promise<ActionResult<LmsUser>>;
  demoSignIn: (role: LmsRole, enrollCourseId?: string) => Promise<ActionResult<LmsUser>>;
  signOut: () => void;
  updateProfile: (input: {
    name: string;
    phone?: string;
    city?: string;
    bio?: string;
  }) => ActionResult;
  changePassword: (currentPassword: string, newPassword: string) => Promise<ActionResult>;
  resetPasswordLocally: (email: string, newPassword: string) => Promise<ActionResult>;

  // Student LMS actions
  enrollInCourse: (courseId: string, userIdOverride?: string, paymentRef?: string) => ActionResult<LmsEnrollment>;
  toggleLessonComplete: (courseId: string, lessonId: string) => ActionResult;
  setLastLesson: (courseId: string, lessonId: string) => void;
  saveLessonNote: (courseId: string, lessonId: string, note: string) => void;
  toggleBookmark: (courseId: string, lessonId: string) => void;
  submitQuizAttempt: (
    courseId: string,
    answers: Record<string, number>,
  ) => ActionResult<{ attempt: LmsQuizAttempt; certificate?: LmsCertificate }>;
  verifyCertificate: (code: string) => LmsCertificate | null;
  submitSupportMessage: (input: {
    courseId?: string;
    subject: string;
    message: string;
  }) => ActionResult<LmsSupportMessage>;

  // Admin & Super Admin LMS actions
  createCourse: (course: Omit<LmsCourse, 'id' | 'createdAt' | 'updatedAt' | 'modules' | 'quiz' | 'resources'>) => ActionResult<LmsCourse>;
  updateCourse: (courseId: string, patch: Partial<LmsCourse>) => ActionResult;
  deleteCourse: (courseId: string) => ActionResult;
  addOrUpdateModule: (courseId: string, mod: Partial<LmsModule> & { title: string }) => ActionResult;
  deleteModule: (courseId: string, moduleId: string) => ActionResult;
  addOrUpdateLesson: (courseId: string, moduleId: string, lesson: Partial<LmsLesson> & { title: string }) => ActionResult;
  deleteLesson: (courseId: string, moduleId: string, lessonId: string) => ActionResult;
  addOrUpdateQuizQuestion: (courseId: string, q: Partial<LmsQuizQuestion> & { prompt: string; options: string[]; correctIndex: number }) => ActionResult;
  deleteQuizQuestion: (courseId: string, questionId: string) => ActionResult;
  issueCertificateManually: (userId: string, courseId: string, score?: number) => ActionResult<LmsCertificate>;
  setCertificateStatus: (certId: string, status: 'valid' | 'revoked') => ActionResult;
  resetEnrollmentProgress: (enrollmentId: string) => ActionResult;
  createAnnouncement: (input: {
    title: string;
    body: string;
    targetRole: 'all' | 'student' | 'admin';
    pinned?: boolean;
  }) => ActionResult<LmsAnnouncement>;
  togglePinAnnouncement: (id: string) => ActionResult;
  deleteAnnouncement: (id: string) => ActionResult;
  replySupportMessage: (id: string, reply: string, resolve?: boolean) => ActionResult;

  // Super Admin actions
  createUserBySuperAdmin: (input: {
    name: string;
    email: string;
    password: string;
    role: LmsRole;
    city?: string;
    phone?: string;
  }) => Promise<ActionResult<LmsUser>>;
  updateUserRole: (userId: string, role: LmsRole) => ActionResult;
  toggleUserStatus: (userId: string) => ActionResult;
  deleteUser: (userId: string) => ActionResult;
  updateSettings: (patch: Partial<LmsSettings>) => ActionResult;
  resetDemoData: () => void;
  exportStateJson: () => string;

  // Computed helpers
  getUserEnrollments: (userId: string) => LmsEnrollment[];
  getUserCertificates: (userId: string) => LmsCertificate[];
  getCourseEnrollment: (userId: string, courseId: string) => LmsEnrollment | undefined;
  getTotalLessons: (course: LmsCourse) => number;
}

const LmsContext = createContext<LmsContextValue | null>(null);

function loadState(): LmsState {
  if (typeof window === 'undefined') return buildInitialLmsState();
  try {
    const raw = window.localStorage.getItem(LMS_STORAGE_KEY);
    if (!raw) return buildInitialLmsState();
    const parsed = JSON.parse(raw) as LmsState;
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.users) || !Array.isArray(parsed.courses)) {
      return buildInitialLmsState();
    }
    return parsed;
  } catch {
    return buildInitialLmsState();
  }
}

function loadSessionUserId(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(LMS_SESSION_KEY);
  } catch {
    return null;
  }
}

export function getCourseLessonCount(course: LmsCourse): number {
  return course.modules.reduce((acc, mod) => acc + mod.lessons.length, 0);
}

function recomputeProgress(course: LmsCourse, completedLessonIds: string[]): number {
  const validIds = new Set<string>();
  course.modules.forEach((m) => m.lessons.forEach((l) => validIds.add(l.id)));
  const total = validIds.size;
  if (total === 0) return 0;
  const done = completedLessonIds.filter((id) => validIds.has(id)).length;
  return Math.min(100, Math.round((done / total) * 100));
}

export const LmsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<LmsState>(loadState);
  const [sessionUserId, setSessionUserId] = useState<string | null>(loadSessionUserId);
  const [authModal, setAuthModal] = useState<AuthModalOptions & { open: boolean }>({ open: false, mode: 'signin' });
  const [pendingNavTarget, setPendingNavTarget] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(LMS_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors cleanly
    }
  }, [state]);

  useEffect(() => {
    try {
      if (sessionUserId) {
        window.localStorage.setItem(LMS_SESSION_KEY, sessionUserId);
      } else {
        window.localStorage.removeItem(LMS_SESSION_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [sessionUserId]);

  const currentUser = useMemo(() => {
    if (!sessionUserId) return null;
    const found = state.users.find((u) => u.id === sessionUserId);
    if (!found || found.status === 'suspended') return null;
    return found;
  }, [state.users, sessionUserId]);

  const appendLog = useCallback(
    (prev: LmsState, actor: LmsUser, action: string, target: string): LmsState => ({
      ...prev,
      auditLogs: [
        {
          id: generateId('log'),
          actorId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          action,
          target,
          createdAt: new Date().toISOString(),
        },
        ...prev.auditLogs,
      ].slice(0, 120),
    }),
    [],
  );

  const openAuthModal = useCallback((options?: AuthModalOptions) => {
    const targetPath = options?.mode === 'signup' ? '/signup' : '/login';
    const params = new URLSearchParams();
    if (options?.enrollCourseId) {
      params.set('enroll', options.enrollCourseId);
    }
    const qs = params.toString();
    setPendingNavTarget(qs ? `${targetPath}?${qs}` : targetPath);
    setAuthModal({
      open: false,
      mode: options?.mode || 'signin',
      redirectToDashboard: options?.redirectToDashboard ?? true,
      enrollCourseId: options?.enrollCourseId,
      reasonMessage: options?.reasonMessage,
    });
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModal((prev) => ({ ...prev, open: false }));
  }, []);

  const clearPendingNavTarget = useCallback(() => {
    setPendingNavTarget(null);
  }, []);

  const enrollInCourse = useCallback(
    (courseId: string, userIdOverride?: string, paymentRef?: string): ActionResult<LmsEnrollment> => {
      const targetUserId = userIdOverride || currentUser?.id;
      if (!targetUserId) return { ok: false, error: 'Please sign in to enroll in this course.' };
      const course = state.courses.find((c) => c.id === courseId);
      if (!course) return { ok: false, error: 'Course not found.' };
      const targetUser = state.users.find((u) => u.id === targetUserId);
      if (!targetUser) return { ok: false, error: 'User account not found.' };

      const existing = state.enrollments.find((e) => e.userId === targetUserId && e.courseId === courseId);
      if (existing) {
        return { ok: true, data: existing };
      }

      const firstLessonId = course.modules[0]?.lessons[0]?.id;
      const newEnrollment: LmsEnrollment = {
        id: generateId('enr'),
        userId: targetUserId,
        courseId,
        enrolledAt: new Date().toISOString(),
        completedLessonIds: [],
        quizAttempts: [],
        bestScore: 0,
        passedQuiz: false,
        progressPercent: 0,
        lastLessonId: firstLessonId,
        notesByLesson: {},
        bookmarks: [],
        status: 'active',
        paymentRef: paymentRef || (course.price === 0 ? 'FREE-ENROLL' : `LOCAL-DEMO-${course.price}`),
        amountPaid: course.price,
      };

      setState((prev) => {
        if (prev.enrollments.some((e) => e.userId === targetUserId && e.courseId === courseId)) return prev;
        const next: LmsState = {
          ...prev,
          enrollments: [newEnrollment, ...prev.enrollments],
        };
        return appendLog(
          next,
          currentUser || targetUser,
          'Enrolled student',
          `${targetUser.name} → ${course.title}`,
        );
      });

      return { ok: true, data: newEnrollment };
    },
    [state.courses, state.enrollments, state.users, currentUser, appendLog],
  );

  const signIn = useCallback(
    async (email: string, password: string, enrollCourseIdOverride?: string): Promise<ActionResult<LmsUser>> => {
      const normalized = email.trim().toLowerCase();
      if (!normalized || !password) {
        return { ok: false, error: 'Please enter both your email and password.' };
      }
      const user = state.users.find((u) => u.email.toLowerCase() === normalized);
      if (!user) {
        return { ok: false, error: 'No account found with this email address.' };
      }
      if (user.status === 'suspended') {
        return { ok: false, error: 'This account is suspended. Contact a Super Admin.' };
      }
      const matches = await verifyPassword(password, user.passwordSalt, user.passwordHash);
      if (!matches) {
        return { ok: false, error: 'Incorrect password. Please try again.' };
      }

      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === user.id ? { ...u, lastActiveAt: now } : u)),
      }));
      setSessionUserId(user.id);

      const enrollId = enrollCourseIdOverride || authModal.enrollCourseId;
      if (enrollId) {
        enrollInCourse(enrollId, user.id);
        setPendingNavTarget(`/dashboard?course=${encodeURIComponent(enrollId)}`);
      } else {
        setPendingNavTarget('/dashboard');
      }
      setAuthModal((prev) => ({ ...prev, open: false, enrollCourseId: undefined, reasonMessage: undefined }));
      return { ok: true, data: user };
    },
    [state.users, authModal.enrollCourseId, enrollInCourse],
  );

  const demoSignIn = useCallback(
    async (role: LmsRole, enrollCourseIdOverride?: string): Promise<ActionResult<LmsUser>> => {
      const creds = DEMO_CREDENTIALS[role];
      return signIn(creds.email, creds.password, enrollCourseIdOverride);
    },
    [signIn],
  );

  const signUp = useCallback(
    async (input: {
      name: string;
      email: string;
      password: string;
      phone?: string;
      city?: string;
      enrollCourseId?: string;
    }): Promise<ActionResult<LmsUser>> => {
      if (!state.settings.allowSelfRegistration) {
        return { ok: false, error: 'Student self-registration is currently paused by the administrator.' };
      }
      const name = input.name.trim();
      const email = input.email.trim().toLowerCase();
      if (name.length < 2) return { ok: false, error: 'Please enter your full name.' };
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return { ok: false, error: 'Please enter a valid email address.' };
      }
      if (input.password.length < 6) {
        return { ok: false, error: 'Password must be at least 6 characters long.' };
      }
      if (state.users.some((u) => u.email.toLowerCase() === email)) {
        return { ok: false, error: 'An account with this email already exists. Please sign in instead.' };
      }

      const salt = generateSalt();
      const passwordHash = await hashPassword(input.password, salt);
      const now = new Date().toISOString();
      const newUser: LmsUser = {
        id: generateId('usr'),
        name,
        email,
        role: 'student',
        phone: input.phone?.trim() || '',
        city: input.city?.trim() || '',
        bio: '',
        passwordSalt: salt,
        passwordHash,
        status: 'active',
        joinedAt: now,
        lastActiveAt: now,
      };

      const enrollId = input.enrollCourseId || authModal.enrollCourseId;
      setState((prev) => {
        let next: LmsState = {
          ...prev,
          users: [newUser, ...prev.users],
        };
        if (enrollId) {
          const course = prev.courses.find((c) => c.id === enrollId);
          if (course) {
            const firstLessonId = course.modules[0]?.lessons[0]?.id;
            const enr: LmsEnrollment = {
              id: generateId('enr'),
              userId: newUser.id,
              courseId: course.id,
              enrolledAt: now,
              completedLessonIds: [],
              quizAttempts: [],
              bestScore: 0,
              passedQuiz: false,
              progressPercent: 0,
              lastLessonId: firstLessonId,
              notesByLesson: {},
              bookmarks: [],
              status: 'active',
              paymentRef: course.price === 0 ? 'FREE-ENROLL' : `LOCAL-DEMO-${course.price}`,
              amountPaid: course.price,
            };
            next = { ...next, enrollments: [enr, ...next.enrollments] };
          }
        }
        return appendLog(next, newUser, 'New student sign-up', newUser.email);
      });

      setSessionUserId(newUser.id);
      if (enrollId) {
        setPendingNavTarget(`/dashboard?course=${encodeURIComponent(enrollId)}`);
      } else {
        setPendingNavTarget('/dashboard');
      }
      setAuthModal((prev) => ({ ...prev, open: false, enrollCourseId: undefined, reasonMessage: undefined }));
      return { ok: true, data: newUser };
    },
    [state.settings.allowSelfRegistration, state.users, authModal.enrollCourseId, appendLog],
  );

  const signOut = useCallback(() => {
    setSessionUserId(null);
  }, []);

  const updateProfile = useCallback(
    (input: { name: string; phone?: string; city?: string; bio?: string }): ActionResult => {
      if (!currentUser) return { ok: false, error: 'Please sign in first.' };
      const name = input.name.trim();
      if (name.length < 2) return { ok: false, error: 'Name must be at least 2 characters.' };
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === currentUser.id
            ? {
                ...u,
                name,
                phone: input.phone?.trim() ?? u.phone,
                city: input.city?.trim() ?? u.city,
                bio: input.bio?.trim() ?? u.bio,
              }
            : u,
        ),
        certificates: prev.certificates.map((c) =>
          c.userId === currentUser.id ? { ...c, studentName: name } : c,
        ),
      }));
      return { ok: true };
    },
    [currentUser],
  );

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string): Promise<ActionResult> => {
      if (!currentUser) return { ok: false, error: 'Please sign in first.' };
      if (newPassword.length < 6) {
        return { ok: false, error: 'New password must be at least 6 characters.' };
      }
      const matches = await verifyPassword(currentPassword, currentUser.passwordSalt, currentUser.passwordHash);
      if (!matches) {
        return { ok: false, error: 'Current password is incorrect.' };
      }
      const salt = generateSalt();
      const hash = await hashPassword(newPassword, salt);
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === currentUser.id ? { ...u, passwordSalt: salt, passwordHash: hash } : u,
        ),
      }));
      return { ok: true };
    },
    [currentUser],
  );

  const resetPasswordLocally = useCallback(
    async (email: string, newPassword: string): Promise<ActionResult> => {
      const normalized = email.trim().toLowerCase();
      if (!normalized || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
        return { ok: false, error: 'Please enter a valid registered email address.' };
      }
      if (newPassword.length < 6) {
        return { ok: false, error: 'New password must be at least 6 characters long.' };
      }
      const target = state.users.find((u) => u.email.toLowerCase() === normalized);
      if (!target) {
        return { ok: false, error: 'No account found with that email address.' };
      }
      const salt = generateSalt();
      const hash = await hashPassword(newPassword, salt);
      setState((prev) =>
        appendLog(
          {
            ...prev,
            users: prev.users.map((u) =>
              u.id === target.id ? { ...u, passwordSalt: salt, passwordHash: hash } : u,
            ),
          },
          target,
          'Reset password locally',
          target.email,
        ),
      );
      return { ok: true };
    },
    [state.users, appendLog],
  );

  const toggleLessonComplete = useCallback(
    (courseId: string, lessonId: string): ActionResult => {
      if (!currentUser) return { ok: false, error: 'Please sign in.' };
      const course = state.courses.find((c) => c.id === courseId);
      if (!course) return { ok: false, error: 'Course not found.' };
      setState((prev) => {
        let certToAdd: LmsCertificate | null = null;
        const enrollments = prev.enrollments.map((e) => {
          if (e.userId !== currentUser.id || e.courseId !== courseId) return e;
          const has = e.completedLessonIds.includes(lessonId);
          const completedLessonIds = has
            ? e.completedLessonIds.filter((id) => id !== lessonId)
            : [...e.completedLessonIds, lessonId];
          const progressPercent = recomputeProgress(course, completedLessonIds);
          const isComplete = progressPercent === 100 && e.passedQuiz;

          if (
            isComplete &&
            !prev.certificates.some((c) => c.userId === currentUser.id && c.courseId === courseId && c.verifiedStatus === 'valid')
          ) {
            certToAdd = {
              id: generateId('cert'),
              certificateCode: generateCertificateCode(prev.settings.certificatePrefix, course.title),
              userId: currentUser.id,
              studentName: currentUser.name,
              courseId: course.id,
              courseTitle: course.title,
              certificateTitle: course.certificateTitle,
              issuedAt: new Date().toISOString(),
              score: e.bestScore,
              instructorName: course.instructorName,
              verifiedStatus: 'valid',
            };
          }

          return {
            ...e,
            completedLessonIds,
            progressPercent,
            lastLessonId: lessonId,
            status: isComplete ? ('completed' as const) : ('active' as const),
          };
        });

        let next: LmsState = { ...prev, enrollments };
        if (certToAdd) {
          next = { ...next, certificates: [certToAdd, ...next.certificates] };
          next = appendLog(
            next,
            currentUser,
            'Earned certificate',
            `${(certToAdd as LmsCertificate).certificateCode} (${course.title})`,
          );
        }
        return next;
      });
      return { ok: true };
    },
    [currentUser, state.courses, appendLog],
  );

  const setLastLesson = useCallback(
    (courseId: string, lessonId: string) => {
      if (!currentUser) return;
      setState((prev) => ({
        ...prev,
        enrollments: prev.enrollments.map((e) =>
          e.userId === currentUser.id && e.courseId === courseId
            ? { ...e, lastLessonId: lessonId }
            : e,
        ),
      }));
    },
    [currentUser],
  );

  const saveLessonNote = useCallback(
    (courseId: string, lessonId: string, note: string) => {
      if (!currentUser) return;
      setState((prev) => ({
        ...prev,
        enrollments: prev.enrollments.map((e) =>
          e.userId === currentUser.id && e.courseId === courseId
            ? { ...e, notesByLesson: { ...e.notesByLesson, [lessonId]: note } }
            : e,
        ),
      }));
    },
    [currentUser],
  );

  const toggleBookmark = useCallback(
    (courseId: string, lessonId: string) => {
      if (!currentUser) return;
      setState((prev) => ({
        ...prev,
        enrollments: prev.enrollments.map((e) => {
          if (e.userId !== currentUser.id || e.courseId !== courseId) return e;
          const exists = e.bookmarks.includes(lessonId);
          return {
            ...e,
            bookmarks: exists
              ? e.bookmarks.filter((id) => id !== lessonId)
              : [...e.bookmarks, lessonId],
          };
        }),
      }));
    },
    [currentUser],
  );

  const submitQuizAttempt = useCallback(
    (
      courseId: string,
      answers: Record<string, number>,
    ): ActionResult<{ attempt: LmsQuizAttempt; certificate?: LmsCertificate }> => {
      if (!currentUser) return { ok: false, error: 'Please sign in.' };
      const course = state.courses.find((c) => c.id === courseId);
      if (!course || course.quiz.length === 0) {
        return { ok: false, error: 'No quiz is configured for this course.' };
      }
      const enrollment = state.enrollments.find((e) => e.userId === currentUser.id && e.courseId === courseId);
      if (!enrollment) return { ok: false, error: 'You are not enrolled in this course.' };

      const correctCount = course.quiz.reduce(
        (acc, q) => (answers[q.id] === q.correctIndex ? acc + 1 : acc),
        0,
      );
      const totalQuestions = course.quiz.length;
      const score = Math.round((correctCount / totalQuestions) * 100);
      const passed = score >= (course.passingScore || state.settings.defaultPassingScore || 70);

      const attempt: LmsQuizAttempt = {
        id: generateId('qa'),
        attemptedAt: new Date().toISOString(),
        score,
        correctCount,
        totalQuestions,
        passed,
        answers,
      };

      const existingValidCert = state.certificates.find(
        (c) => c.userId === currentUser.id && c.courseId === courseId && c.verifiedStatus === 'valid',
      );
      let newlyIssuedCert: LmsCertificate | undefined;
      if (passed && enrollment.progressPercent === 100 && !existingValidCert) {
        newlyIssuedCert = {
          id: generateId('cert'),
          certificateCode: generateCertificateCode(state.settings.certificatePrefix, course.title),
          userId: currentUser.id,
          studentName: currentUser.name,
          courseId: course.id,
          courseTitle: course.title,
          certificateTitle: course.certificateTitle,
          issuedAt: new Date().toISOString(),
          score: Math.max(enrollment.bestScore, score),
          instructorName: course.instructorName,
          verifiedStatus: 'valid',
        };
      }

      setState((prev) => {
        let next: LmsState = {
          ...prev,
          enrollments: prev.enrollments.map((e) => {
            if (e.userId !== currentUser.id || e.courseId !== courseId) return e;
            const bestScore = Math.max(e.bestScore, score);
            const passedQuiz = e.passedQuiz || passed;
            const isComplete = e.progressPercent === 100 && passedQuiz;
            return {
              ...e,
              quizAttempts: [attempt, ...e.quizAttempts],
              bestScore,
              passedQuiz,
              status: isComplete ? 'completed' : 'active',
            };
          }),
        };
        if (newlyIssuedCert) {
          next = {
            ...next,
            certificates: [newlyIssuedCert, ...next.certificates],
          };
          next = appendLog(
            next,
            currentUser,
            'Earned certificate',
            `${newlyIssuedCert.certificateCode} (${course.title})`,
          );
        }
        return next;
      });

      return { ok: true, data: { attempt, certificate: newlyIssuedCert } };
    },
    [currentUser, state.courses, state.enrollments, state.certificates, state.settings, appendLog],
  );

  const verifyCertificate = useCallback(
    (code: string): LmsCertificate | null => {
      const cleaned = code.trim().toUpperCase();
      if (!cleaned) return null;
      return state.certificates.find((c) => c.certificateCode.toUpperCase() === cleaned) || null;
    },
    [state.certificates],
  );

  const submitSupportMessage = useCallback(
    (input: { courseId?: string; subject: string; message: string }): ActionResult<LmsSupportMessage> => {
      if (!currentUser) return { ok: false, error: 'Please sign in first.' };
      if (!input.subject.trim() || !input.message.trim()) {
        return { ok: false, error: 'Please enter both a subject and your question.' };
      }
      const course = input.courseId ? state.courses.find((c) => c.id === input.courseId) : undefined;
      const msg: LmsSupportMessage = {
        id: generateId('msg'),
        userId: currentUser.id,
        studentName: currentUser.name,
        studentEmail: currentUser.email,
        courseId: course?.id,
        courseTitle: course?.title,
        subject: input.subject.trim(),
        message: input.message.trim(),
        status: 'open',
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        supportMessages: [msg, ...prev.supportMessages],
      }));
      return { ok: true, data: msg };
    },
    [currentUser, state.courses],
  );

  const requireAdmin = useCallback((): LmsUser | null => {
    if (!currentUser) return null;
    return currentUser.role === 'admin' || currentUser.role === 'super_admin' ? currentUser : null;
  }, [currentUser]);

  const requireSuperAdmin = useCallback((): LmsUser | null => {
    if (!currentUser) return null;
    return currentUser.role === 'super_admin' ? currentUser : null;
  }, [currentUser]);

  const createCourse: LmsContextValue['createCourse'] = useCallback(
    (courseInput) => {
      const actor = requireAdmin();
      if (!actor) return { ok: false, error: 'Admin access required.' };
      if (!courseInput.title.trim()) return { ok: false, error: 'Course title is required.' };
      const now = new Date().toISOString();
      const newCourse: LmsCourse = {
        ...courseInput,
        id: generateId('course'),
        modules: [
          {
            id: generateId('mod'),
            title: 'Module 1: Introduction & Foundations',
            description: 'Welcome module introducing the core concepts of this self-paced track.',
            lessons: [
              {
                id: generateId('les'),
                title: 'Welcome & Study Orientation',
                type: 'video',
                durationMinutes: 10,
                summary: 'An overview of how to move through this course comfortably and earn your certificate.',
                keyPoints: ['Set aside quiet daily study time', 'Use lesson notes for personal reflection'],
                content: 'Welcome to your self-paced course at DivyaShakti Occult Sciences. Take your time with each lesson and complete the mastery quiz to unlock your official certificate.',
              },
            ],
          },
        ],
        quiz: [],
        resources: [],
        createdAt: now,
        updatedAt: now,
      };
      setState((prev) =>
        appendLog(
          { ...prev, courses: [newCourse, ...prev.courses] },
          actor,
          'Created course',
          newCourse.title,
        ),
      );
      return { ok: true, data: newCourse };
    },
    [requireAdmin, appendLog],
  );

  const updateCourse = useCallback(
    (courseId: string, patch: Partial<LmsCourse>): ActionResult => {
      const actor = requireAdmin();
      if (!actor) return { ok: false, error: 'Admin access required.' };
      const course = state.courses.find((c) => c.id === courseId);
      if (!course) return { ok: false, error: 'Course not found.' };
      setState((prev) =>
        appendLog(
          {
            ...prev,
            courses: prev.courses.map((c) =>
              c.id === courseId ? { ...c, ...patch, updatedAt: new Date().toISOString() } : c,
            ),
          },
          actor,
          'Updated course',
          patch.title || course.title,
        ),
      );
      return { ok: true };
    },
    [requireAdmin, state.courses, appendLog],
  );

  const deleteCourse = useCallback(
    (courseId: string): ActionResult => {
      const actor = requireAdmin();
      if (!actor) return { ok: false, error: 'Admin access required.' };
      const course = state.courses.find((c) => c.id === courseId);
      if (!course) return { ok: false, error: 'Course not found.' };
      setState((prev) =>
        appendLog(
          {
            ...prev,
            courses: prev.courses.filter((c) => c.id !== courseId),
            enrollments: prev.enrollments.filter((e) => e.courseId !== courseId),
          },
          actor,
          'Deleted course',
          course.title,
        ),
      );
      return { ok: true };
    },
    [requireAdmin, state.courses, appendLog],
  );

  const addOrUpdateModule = useCallback(
    (courseId: string, mod: Partial<LmsModule> & { title: string }): ActionResult => {
      const actor = requireAdmin();
      if (!actor) return { ok: false, error: 'Admin access required.' };
      if (!mod.title.trim()) return { ok: false, error: 'Module title is required.' };
      setState((prev) => ({
        ...prev,
        courses: prev.courses.map((c) => {
          if (c.id !== courseId) return c;
          const exists = mod.id && c.modules.some((m) => m.id === mod.id);
          const modules = exists
            ? c.modules.map((m) =>
                m.id === mod.id
                  ? { ...m, title: mod.title.trim(), description: mod.description ?? m.description }
                  : m,
              )
            : [
                ...c.modules,
                {
                  id: generateId('mod'),
                  title: mod.title.trim(),
                  description: mod.description?.trim() || '',
                  lessons: [],
                },
              ];
          return { ...c, modules, updatedAt: new Date().toISOString() };
        }),
      }));
      return { ok: true };
    },
    [requireAdmin],
  );

  const deleteModule = useCallback(
    (courseId: string, moduleId: string): ActionResult => {
      const actor = requireAdmin();
      if (!actor) return { ok: false, error: 'Admin access required.' };
      setState((prev) => {
        const courses = prev.courses.map((c) =>
          c.id === courseId
            ? { ...c, modules: c.modules.filter((m) => m.id !== moduleId), updatedAt: new Date().toISOString() }
            : c,
        );
        const updatedCourse = courses.find((c) => c.id === courseId);
        const enrollments = updatedCourse
          ? prev.enrollments.map((e) =>
              e.courseId === courseId
                ? { ...e, progressPercent: recomputeProgress(updatedCourse, e.completedLessonIds) }
                : e,
            )
          : prev.enrollments;
        return { ...prev, courses, enrollments };
      });
      return { ok: true };
    },
    [requireAdmin],
  );

  const addOrUpdateLesson = useCallback(
    (courseId: string, moduleId: string, lesson: Partial<LmsLesson> & { title: string }): ActionResult => {
      const actor = requireAdmin();
      if (!actor) return { ok: false, error: 'Admin access required.' };
      if (!lesson.title.trim()) return { ok: false, error: 'Lesson title is required.' };
      setState((prev) => {
        const courses = prev.courses.map((c) => {
          if (c.id !== courseId) return c;
          const modules = c.modules.map((m) => {
            if (m.id !== moduleId) return m;
            const exists = lesson.id && m.lessons.some((l) => l.id === lesson.id);
            const lessons: LmsLesson[] = exists
              ? m.lessons.map((l) =>
                  l.id === lesson.id
                    ? {
                        ...l,
                        title: lesson.title.trim(),
                        type: lesson.type || l.type,
                        durationMinutes: lesson.durationMinutes ?? l.durationMinutes,
                        summary: lesson.summary ?? l.summary,
                        content: lesson.content ?? l.content,
                        keyPoints: lesson.keyPoints ?? l.keyPoints,
                        reflectionPrompt: lesson.reflectionPrompt ?? l.reflectionPrompt,
                        videoUrl: lesson.videoUrl ?? l.videoUrl,
                      }
                    : l,
                )
              : [
                  ...m.lessons,
                  {
                    id: generateId('les'),
                    title: lesson.title.trim(),
                    type: lesson.type || 'video',
                    durationMinutes: lesson.durationMinutes || 12,
                    summary: lesson.summary?.trim() || 'Lesson summary notes.',
                    content: lesson.content?.trim() || 'Detailed study content for this lesson.',
                    keyPoints: lesson.keyPoints?.length ? lesson.keyPoints : ['Key takeaway from this lesson'],
                    reflectionPrompt: lesson.reflectionPrompt?.trim(),
                    videoUrl: lesson.videoUrl?.trim(),
                  },
                ];
            return { ...m, lessons };
          });
          return { ...c, modules, updatedAt: new Date().toISOString() };
        });
        const updatedCourse = courses.find((c) => c.id === courseId);
        const enrollments = updatedCourse
          ? prev.enrollments.map((e) =>
              e.courseId === courseId
                ? { ...e, progressPercent: recomputeProgress(updatedCourse, e.completedLessonIds) }
                : e,
            )
          : prev.enrollments;
        return { ...prev, courses, enrollments };
      });
      return { ok: true };
    },
    [requireAdmin],
  );

  const deleteLesson = useCallback(
    (courseId: string, moduleId: string, lessonId: string): ActionResult => {
      const actor = requireAdmin();
      if (!actor) return { ok: false, error: 'Admin access required.' };
      setState((prev) => {
        const courses = prev.courses.map((c) =>
          c.id === courseId
            ? {
                ...c,
                modules: c.modules.map((m) =>
                  m.id === moduleId
                    ? { ...m, lessons: m.lessons.filter((l) => l.id !== lessonId) }
                    : m,
                ),
                updatedAt: new Date().toISOString(),
              }
            : c,
        );
        const updatedCourse = courses.find((c) => c.id === courseId);
        const enrollments = updatedCourse
          ? prev.enrollments.map((e) =>
              e.courseId === courseId
                ? {
                    ...e,
                    completedLessonIds: e.completedLessonIds.filter((id) => id !== lessonId),
                    progressPercent: recomputeProgress(
                      updatedCourse,
                      e.completedLessonIds.filter((id) => id !== lessonId),
                    ),
                  }
                : e,
            )
          : prev.enrollments;
        return { ...prev, courses, enrollments };
      });
      return { ok: true };
    },
    [requireAdmin],
  );

  const addOrUpdateQuizQuestion = useCallback(
    (
      courseId: string,
      q: Partial<LmsQuizQuestion> & { prompt: string; options: string[]; correctIndex: number },
    ): ActionResult => {
      const actor = requireAdmin();
      if (!actor) return { ok: false, error: 'Admin access required.' };
      if (!q.prompt.trim() || q.options.length < 2) {
        return { ok: false, error: 'Enter a question prompt and at least 2 options.' };
      }
      setState((prev) => ({
        ...prev,
        courses: prev.courses.map((c) => {
          if (c.id !== courseId) return c;
          const exists = q.id && c.quiz.some((item) => item.id === q.id);
          const quiz = exists
            ? c.quiz.map((item) =>
                item.id === q.id
                  ? {
                      ...item,
                      prompt: q.prompt.trim(),
                      options: q.options.map((o) => o.trim()),
                      correctIndex: q.correctIndex,
                      explanation: q.explanation?.trim() || item.explanation,
                    }
                  : item,
              )
            : [
                ...c.quiz,
                {
                  id: generateId('q'),
                  prompt: q.prompt.trim(),
                  options: q.options.map((o) => o.trim()),
                  correctIndex: q.correctIndex,
                  explanation: q.explanation?.trim() || 'Review the corresponding lesson for full context.',
                },
              ];
          return { ...c, quiz, updatedAt: new Date().toISOString() };
        }),
      }));
      return { ok: true };
    },
    [requireAdmin],
  );

  const deleteQuizQuestion = useCallback(
    (courseId: string, questionId: string): ActionResult => {
      const actor = requireAdmin();
      if (!actor) return { ok: false, error: 'Admin access required.' };
      setState((prev) => ({
        ...prev,
        courses: prev.courses.map((c) =>
          c.id === courseId
            ? { ...c, quiz: c.quiz.filter((q) => q.id !== questionId), updatedAt: new Date().toISOString() }
            : c,
        ),
      }));
      return { ok: true };
    },
    [requireAdmin],
  );

  const issueCertificateManually = useCallback(
    (userId: string, courseId: string, score = 100): ActionResult<LmsCertificate> => {
      const actor = requireAdmin();
      if (!actor) return { ok: false, error: 'Admin access required.' };
      const student = state.users.find((u) => u.id === userId);
      const course = state.courses.find((c) => c.id === courseId);
      if (!student || !course) return { ok: false, error: 'Student or course not found.' };
      const cert: LmsCertificate = {
        id: generateId('cert'),
        certificateCode: generateCertificateCode(state.settings.certificatePrefix, course.title),
        userId: student.id,
        studentName: student.name,
        courseId: course.id,
        courseTitle: course.title,
        certificateTitle: course.certificateTitle,
        issuedAt: new Date().toISOString(),
        score,
        instructorName: course.instructorName,
        verifiedStatus: 'valid',
      };
      setState((prev) =>
        appendLog(
          { ...prev, certificates: [cert, ...prev.certificates] },
          actor,
          'Issued certificate manually',
          `${cert.certificateCode} (${student.name})`,
        ),
      );
      return { ok: true, data: cert };
    },
    [requireAdmin, state.users, state.courses, state.settings.certificatePrefix, appendLog],
  );

  const setCertificateStatus = useCallback(
    (certId: string, status: 'valid' | 'revoked'): ActionResult => {
      const actor = requireAdmin();
      if (!actor) return { ok: false, error: 'Admin access required.' };
      const cert = state.certificates.find((c) => c.id === certId);
      if (!cert) return { ok: false, error: 'Certificate not found.' };
      setState((prev) =>
        appendLog(
          {
            ...prev,
            certificates: prev.certificates.map((c) =>
              c.id === certId ? { ...c, verifiedStatus: status } : c,
            ),
          },
          actor,
          status === 'revoked' ? 'Revoked certificate' : 'Reinstated certificate',
          cert.certificateCode,
        ),
      );
      return { ok: true };
    },
    [requireAdmin, state.certificates, appendLog],
  );

  const resetEnrollmentProgress = useCallback(
    (enrollmentId: string): ActionResult => {
      const actor = requireAdmin();
      if (!actor) return { ok: false, error: 'Admin access required.' };
      const enr = state.enrollments.find((e) => e.id === enrollmentId);
      if (!enr) return { ok: false, error: 'Enrollment not found.' };
      setState((prev) =>
        appendLog(
          {
            ...prev,
            enrollments: prev.enrollments.map((e) =>
              e.id === enrollmentId
                ? { ...e, completedLessonIds: [], progressPercent: 0, passedQuiz: false, bestScore: 0, status: 'active' }
                : e,
            ),
          },
          actor,
          'Reset enrollment progress',
          enrollmentId,
        ),
      );
      return { ok: true };
    },
    [requireAdmin, state.enrollments, appendLog],
  );

  const createAnnouncement = useCallback(
    (input: {
      title: string;
      body: string;
      targetRole: 'all' | 'student' | 'admin';
      pinned?: boolean;
    }): ActionResult<LmsAnnouncement> => {
      const actor = requireAdmin();
      if (!actor) return { ok: false, error: 'Admin access required.' };
      if (!input.title.trim() || !input.body.trim()) {
        return { ok: false, error: 'Title and message are required.' };
      }
      const ann: LmsAnnouncement = {
        id: generateId('ann'),
        title: input.title.trim(),
        body: input.body.trim(),
        targetRole: input.targetRole,
        authorName: actor.name,
        authorRole: actor.role,
        createdAt: new Date().toISOString(),
        pinned: Boolean(input.pinned),
      };
      setState((prev) =>
        appendLog(
          { ...prev, announcements: [ann, ...prev.announcements] },
          actor,
          'Posted announcement',
          ann.title,
        ),
      );
      return { ok: true, data: ann };
    },
    [requireAdmin, appendLog],
  );

  const togglePinAnnouncement = useCallback(
    (id: string): ActionResult => {
      const actor = requireAdmin();
      if (!actor) return { ok: false, error: 'Admin access required.' };
      setState((prev) => ({
        ...prev,
        announcements: prev.announcements.map((a) =>
          a.id === id ? { ...a, pinned: !a.pinned } : a,
        ),
      }));
      return { ok: true };
    },
    [requireAdmin],
  );

  const deleteAnnouncement = useCallback(
    (id: string): ActionResult => {
      const actor = requireAdmin();
      if (!actor) return { ok: false, error: 'Admin access required.' };
      setState((prev) => ({
        ...prev,
        announcements: prev.announcements.filter((a) => a.id !== id),
      }));
      return { ok: true };
    },
    [requireAdmin],
  );

  const replySupportMessage = useCallback(
    (id: string, reply: string, resolve = true): ActionResult => {
      const actor = requireAdmin();
      if (!actor) return { ok: false, error: 'Admin access required.' };
      if (!reply.trim()) return { ok: false, error: 'Reply text cannot be empty.' };
      setState((prev) =>
        appendLog(
          {
            ...prev,
            supportMessages: prev.supportMessages.map((m) =>
              m.id === id
                ? {
                    ...m,
                    reply: reply.trim(),
                    repliedBy: actor.name,
                    repliedAt: new Date().toISOString(),
                    status: resolve ? 'resolved' : m.status,
                  }
                : m,
            ),
          },
          actor,
          'Replied to student doubt',
          id,
        ),
      );
      return { ok: true };
    },
    [requireAdmin, appendLog],
  );

  const createUserBySuperAdmin = useCallback(
    async (input: {
      name: string;
      email: string;
      password: string;
      role: LmsRole;
      city?: string;
      phone?: string;
    }): Promise<ActionResult<LmsUser>> => {
      const actor = requireSuperAdmin();
      if (!actor) return { ok: false, error: 'Super Admin access required.' };
      const email = input.email.trim().toLowerCase();
      if (!input.name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return { ok: false, error: 'Enter a valid name and email address.' };
      }
      if (input.password.length < 6) {
        return { ok: false, error: 'Password must be at least 6 characters.' };
      }
      if (state.users.some((u) => u.email.toLowerCase() === email)) {
        return { ok: false, error: 'A user with this email already exists.' };
      }
      const salt = generateSalt();
      const hash = await hashPassword(input.password, salt);
      const now = new Date().toISOString();
      const newUser: LmsUser = {
        id: generateId('usr'),
        name: input.name.trim(),
        email,
        role: input.role,
        city: input.city?.trim() || '',
        phone: input.phone?.trim() || '',
        bio: '',
        passwordSalt: salt,
        passwordHash: hash,
        status: 'active',
        joinedAt: now,
        lastActiveAt: now,
      };
      setState((prev) =>
        appendLog(
          { ...prev, users: [newUser, ...prev.users] },
          actor,
          `Created ${input.role.replace('_', ' ')} account`,
          newUser.email,
        ),
      );
      return { ok: true, data: newUser };
    },
    [requireSuperAdmin, state.users, appendLog],
  );

  const updateUserRole = useCallback(
    (userId: string, role: LmsRole): ActionResult => {
      const actor = requireSuperAdmin();
      if (!actor) return { ok: false, error: 'Super Admin access required.' };
      const target = state.users.find((u) => u.id === userId);
      if (!target) return { ok: false, error: 'User not found.' };
      if (target.role === 'super_admin' && role !== 'super_admin') {
        const superCount = state.users.filter((u) => u.role === 'super_admin' && u.status === 'active').length;
        if (superCount <= 1) {
          return { ok: false, error: 'At least one active Super Admin must remain.' };
        }
      }
      setState((prev) =>
        appendLog(
          {
            ...prev,
            users: prev.users.map((u) => (u.id === userId ? { ...u, role } : u)),
          },
          actor,
          `Changed role to ${role}`,
          target.email,
        ),
      );
      return { ok: true };
    },
    [requireSuperAdmin, state.users, appendLog],
  );

  const toggleUserStatus = useCallback(
    (userId: string): ActionResult => {
      const actor = requireSuperAdmin();
      if (!actor) return { ok: false, error: 'Super Admin access required.' };
      if (userId === actor.id) return { ok: false, error: 'You cannot suspend your own account.' };
      const target = state.users.find((u) => u.id === userId);
      if (!target) return { ok: false, error: 'User not found.' };
      const nextStatus = target.status === 'active' ? 'suspended' : 'active';
      setState((prev) =>
        appendLog(
          {
            ...prev,
            users: prev.users.map((u) => (u.id === userId ? { ...u, status: nextStatus } : u)),
          },
          actor,
          nextStatus === 'suspended' ? 'Suspended account' : 'Reactivated account',
          target.email,
        ),
      );
      return { ok: true };
    },
    [requireSuperAdmin, state.users, appendLog],
  );

  const deleteUser = useCallback(
    (userId: string): ActionResult => {
      const actor = requireSuperAdmin();
      if (!actor) return { ok: false, error: 'Super Admin access required.' };
      if (userId === actor.id) return { ok: false, error: 'You cannot delete your own account.' };
      const target = state.users.find((u) => u.id === userId);
      if (!target) return { ok: false, error: 'User not found.' };
      setState((prev) =>
        appendLog(
          {
            ...prev,
            users: prev.users.filter((u) => u.id !== userId),
            enrollments: prev.enrollments.filter((e) => e.userId !== userId),
          },
          actor,
          'Deleted account',
          target.email,
        ),
      );
      return { ok: true };
    },
    [requireSuperAdmin, state.users, appendLog],
  );

  const updateSettings = useCallback(
    (patch: Partial<LmsSettings>): ActionResult => {
      const actor = requireSuperAdmin();
      if (!actor) return { ok: false, error: 'Super Admin access required.' };
      setState((prev) =>
        appendLog(
          { ...prev, settings: { ...prev.settings, ...patch } },
          actor,
          'Updated platform settings',
          Object.keys(patch).join(', '),
        ),
      );
      return { ok: true };
    },
    [requireSuperAdmin, appendLog],
  );

  const resetDemoData = useCallback(() => {
    const fresh = buildInitialLmsState();
    setState(fresh);
    setSessionUserId(null);
  }, []);

  const exportStateJson = useCallback(() => {
    const sanitized = {
      ...state,
      users: state.users.map(({ passwordHash: _ph, passwordSalt: _ps, ...rest }) => rest),
    };
    return JSON.stringify(sanitized, null, 2);
  }, [state]);

  const getUserEnrollments = useCallback(
    (userId: string) => state.enrollments.filter((e) => e.userId === userId),
    [state.enrollments],
  );

  const getUserCertificates = useCallback(
    (userId: string) => state.certificates.filter((c) => c.userId === userId),
    [state.certificates],
  );

  const getCourseEnrollment = useCallback(
    (userId: string, courseId: string) =>
      state.enrollments.find((e) => e.userId === userId && e.courseId === courseId),
    [state.enrollments],
  );

  const value: LmsContextValue = {
    state,
    currentUser,
    authModal,
    openAuthModal,
    closeAuthModal,
    pendingNavTarget,
    clearPendingNavTarget,
    signIn,
    signUp,
    demoSignIn,
    signOut,
    updateProfile,
    changePassword,
    resetPasswordLocally,
    enrollInCourse,
    toggleLessonComplete,
    setLastLesson,
    saveLessonNote,
    toggleBookmark,
    submitQuizAttempt,
    verifyCertificate,
    submitSupportMessage,
    createCourse,
    updateCourse,
    deleteCourse,
    addOrUpdateModule,
    deleteModule,
    addOrUpdateLesson,
    deleteLesson,
    addOrUpdateQuizQuestion,
    deleteQuizQuestion,
    issueCertificateManually,
    setCertificateStatus,
    resetEnrollmentProgress,
    createAnnouncement,
    togglePinAnnouncement,
    deleteAnnouncement,
    replySupportMessage,
    createUserBySuperAdmin,
    updateUserRole,
    toggleUserStatus,
    deleteUser,
    updateSettings,
    resetDemoData,
    exportStateJson,
    getUserEnrollments,
    getUserCertificates,
    getCourseEnrollment,
    getTotalLessons: getCourseLessonCount,
  };

  return <LmsContext.Provider value={value}>{children}</LmsContext.Provider>;
};

export function useLms(): LmsContextValue {
  const ctx = useContext(LmsContext);
  if (!ctx) throw new Error('useLms must be used inside LmsProvider');
  return ctx;
}
