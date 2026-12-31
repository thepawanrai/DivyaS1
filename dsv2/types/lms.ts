export type LmsRole = 'student' | 'admin' | 'super_admin';

export type LmsLessonType = 'video' | 'reading' | 'practice' | 'audio';

export interface LmsUser {
  id: string;
  name: string;
  email: string;
  role: LmsRole;
  phone?: string;
  city?: string;
  bio?: string;
  passwordSalt: string;
  passwordHash: string;
  status: 'active' | 'suspended';
  joinedAt: string;
  lastActiveAt: string;
}

export interface LmsResource {
  id: string;
  title: string;
  type: 'pdf' | 'checklist' | 'journal' | 'guide';
  description: string;
  content: string;
}

export interface LmsLesson {
  id: string;
  title: string;
  type: LmsLessonType;
  durationMinutes: number;
  summary: string;
  keyPoints: string[];
  content: string;
  reflectionPrompt?: string;
  videoUrl?: string;
}

export interface LmsModule {
  id: string;
  title: string;
  description: string;
  lessons: LmsLesson[];
}

export interface LmsQuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LmsCourse {
  id: string;
  slug: string;
  number: string;
  title: string;
  subtitle: string;
  category: string;
  modality: string;
  level: 'Beginner Friendly' | 'Intermediate' | 'All Levels';
  durationLabel: string;
  price: number;
  compareAtPrice?: number;
  isPublished: boolean;
  instructorName: string;
  image: string;
  imageAlt: string;
  description: string;
  certificateTitle: string;
  passingScore: number;
  modules: LmsModule[];
  quiz: LmsQuizQuestion[];
  resources: LmsResource[];
  createdAt: string;
  updatedAt: string;
}

export interface LmsQuizAttempt {
  id: string;
  attemptedAt: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  passed: boolean;
  answers: Record<string, number>;
}

export interface LmsEnrollment {
  id: string;
  userId: string;
  courseId: string;
  enrolledAt: string;
  completedLessonIds: string[];
  quizAttempts: LmsQuizAttempt[];
  bestScore: number;
  passedQuiz: boolean;
  progressPercent: number;
  lastLessonId?: string;
  notesByLesson: Record<string, string>;
  bookmarks: string[];
  status: 'active' | 'completed';
  paymentRef?: string;
  amountPaid: number;
}

export interface LmsCertificate {
  id: string;
  certificateCode: string;
  userId: string;
  studentName: string;
  courseId: string;
  courseTitle: string;
  certificateTitle: string;
  issuedAt: string;
  score: number;
  instructorName: string;
  verifiedStatus: 'valid' | 'revoked';
}

export interface LmsAnnouncement {
  id: string;
  title: string;
  body: string;
  targetRole: 'all' | 'student' | 'admin';
  authorName: string;
  authorRole: LmsRole;
  createdAt: string;
  pinned: boolean;
}

export interface LmsSupportMessage {
  id: string;
  userId: string;
  studentName: string;
  studentEmail: string;
  courseId?: string;
  courseTitle?: string;
  subject: string;
  message: string;
  status: 'open' | 'resolved';
  createdAt: string;
  reply?: string;
  repliedBy?: string;
  repliedAt?: string;
}

export interface LmsAuditLog {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: LmsRole;
  action: string;
  target: string;
  createdAt: string;
}

export interface LmsSettings {
  brandTitle: string;
  signatoryName: string;
  signatoryTitle: string;
  instituteCredentials: string;
  certificatePrefix: string;
  allowSelfRegistration: boolean;
  defaultPassingScore: number;
  supportEmail: string;
  maintenanceNotice: string;
}

export interface LmsState {
  version: number;
  users: LmsUser[];
  courses: LmsCourse[];
  enrollments: LmsEnrollment[];
  certificates: LmsCertificate[];
  announcements: LmsAnnouncement[];
  supportMessages: LmsSupportMessage[];
  auditLogs: LmsAuditLog[];
  settings: LmsSettings;
}

export interface AuthModalOptions {
  mode?: 'signin' | 'signup';
  redirectToDashboard?: boolean;
  enrollCourseId?: string;
  reasonMessage?: string;
}
