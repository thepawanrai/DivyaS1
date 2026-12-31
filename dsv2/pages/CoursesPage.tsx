import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  ChevronDown,
  Clock,
  FileText,
  GraduationCap,
  Headphones,
  PlayCircle,
  Search,
  UserCheck,
  Video,
  X,
} from 'lucide-react';
import { formatINR } from '../config/siteConfig';
import { useLms } from '../context/LmsContext';
import { PROGRAMS, type ProgramEntry } from '../data/siteData';
import type { LmsCourse } from '../types/lms';
import { getInitials } from '../utils/lmsCrypto';
import {
  BrandImage,
  makeNavHandler,
  Reveal,
  type NavigateFn,
} from '../components/SharedUI';

interface CoursesPageProps {
  onNavigate: NavigateFn;
  onOpenEnquiry: (programTitle: string, source: string) => void;
}

type FormatFilter = 'all' | 'self-paced' | 'live' | 'free';
type SortOption = 'featured' | 'price-asc' | 'price-desc';

interface UnifiedCatalogItem {
  id: string;
  format: 'self-paced' | 'live';
  title: string;
  subtitle: string;
  category: string;
  topicGroup: string;
  level: string;
  durationLabel: string;
  metaSummary: string;
  instructor: string;
  price: number | null;
  compareAtPrice: number | null;
  priceNote: string;
  availability: string;
  image: string;
  imageAlt: string;
  lmsCourse?: LmsCourse;
  liveProgram?: ProgramEntry;
}

const FORMAT_TABS: { id: FormatFilter; label: string }[] = [
  { id: 'all', label: 'All Courses' },
  { id: 'self-paced', label: 'Self-Paced (Recorded)' },
  { id: 'live', label: 'Live Online' },
  { id: 'free', label: 'Free Courses' },
];

const COURSE_FAQS = [
  {
    q: 'What is the difference between Self-Paced Courses and Live Online Programs?',
    a: 'Self-Paced Courses are recorded tracks inside your DivyaShakti LMS Dashboard that you can study on your own schedule with lessons, private notes, bookmarks, downloadable worksheets, and quizzes. Live Online Programs are scheduled, mentor-led masterclasses and multi-day cohorts with real-time interaction and Q&A.',
  },
  {
    q: 'How do I access a Self-Paced Course after enrolling?',
    a: 'Once you sign in or create your free student account, enrolled courses appear immediately in your Student Dashboard. You can resume any lesson at any time, track module progress, and access downloadable reference sheets from one place.',
  },
  {
    q: 'Do courses include a certificate?',
    a: 'Each Self-Paced LMS course includes a structured mastery quiz. After completing the required lessons and passing the assessment, your verifiable DivyaShakti Occult Sciences Certificate is unlocked inside your dashboard and can be verified anytime through the Verify Certificate page.',
  },
  {
    q: 'Can beginners join without prior experience in occult sciences?',
    a: 'Yes. Foundational programs and beginner-friendly tracks introduce terminology, lineage context, ethical framing, and practical step-by-step routines clearly, making them suitable for curious beginners as well as practising learners.',
  },
  {
    q: 'How can I ask about live batch timings or fees marked on enquiry?',
    a: 'Click "Ask a Question" or "Request Schedule" on any program card to reach our team with the program name pre-filled. Official batch timings and fee details are shared directly before you commit.',
  },
];

const LEARNING_STEPS = [
  {
    num: '01',
    title: 'Choose Your Path',
    description:
      'Filter by self-paced recorded tracks or live mentor-led cohorts, preview the full module syllabus, and select what matches your schedule.',
  },
  {
    num: '02',
    title: 'Enroll & Access Instantly',
    description:
      'Create your student account to unlock recorded lessons, private notes, bookmarks, and worksheets, or reserve your seat in the next live batch.',
  },
  {
    num: '03',
    title: 'Complete & Certify',
    description:
      'Progress calmly module by module, finish your mastery quiz, and receive your verifiable DivyaShakti Occult Sciences completion certificate.',
  },
];

function normalizeTopicGroup(category: string): string {
  const lower = category.toLowerCase();
  if (lower.includes('angelic')) return 'Angelic Modalities';
  if (lower.includes('abundance') || lower.includes('prosperity')) {
    return 'Abundance & Prosperity';
  }
  if (lower.includes('ancient') || lower.includes('traditional')) {
    return 'Traditional Wisdom';
  }
  if (lower.includes('energy') || lower.includes('healing')) {
    return 'Energy & Healing';
  }
  return category;
}

function calcDiscountPercent(price: number | null, compareAt: number | null): number | null {
  if (price === null || compareAt === null || compareAt <= price || price <= 0) return null;
  return Math.round(((compareAt - price) / compareAt) * 100);
}

function parseProgramRegularPrice(program: ProgramEntry): number | null {
  if (program.price === null) return null;
  const match = program.priceNote.match(/Regular\s*₹([\d,]+)/i);
  if (!match) return null;
  const num = Number(match[1].replace(/,/g, ''));
  return Number.isFinite(num) && num > program.price ? num : null;
}

export const CoursesPage: React.FC<CoursesPageProps> = ({
  onNavigate,
  onOpenEnquiry,
}) => {
  const { state, currentUser, enrollInCourse, getTotalLessons } = useLms();
  const [formatFilter, setFormatFilter] = useState<FormatFilter>('all');
  const [topicFilter, setTopicFilter] = useState<string>('all');
  const [instructorFilter, setInstructorFilter] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [syllabusItem, setSyllabusItem] = useState<UnifiedCatalogItem | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number>(0);

  const publishedCourses = useMemo(
    () => state.courses.filter((c) => c.isPublished),
    [state.courses],
  );

  // Unified catalog combining self-paced LMS courses + live certification programs
  const catalogItems = useMemo<UnifiedCatalogItem[]>(() => {
    const lmsItems: UnifiedCatalogItem[] = publishedCourses.map((course) => {
      const lessons = getTotalLessons(course);
      return {
        id: `lms-${course.id}`,
        format: 'self-paced',
        title: course.title,
        subtitle: course.description,
        category: course.category,
        topicGroup: normalizeTopicGroup(course.category),
        level: course.level,
        durationLabel: course.durationLabel,
        metaSummary: `${course.modules.length} Modules · ${lessons} Lessons`,
        instructor: course.instructorName,
        price: course.price,
        compareAtPrice: course.compareAtPrice ?? null,
        priceNote: course.price === 0 ? 'Free Enrollment' : formatINR(course.price),
        availability: 'Instant Access',
        image: course.image,
        imageAlt: course.imageAlt,
        lmsCourse: course,
      };
    });

    const liveItems: UnifiedCatalogItem[] = PROGRAMS.map((prog) => {
      const regularPrice = parseProgramRegularPrice(prog);
      return {
        id: `live-${prog.slug}`,
        format: 'live',
        title: prog.title,
        subtitle: prog.shortDescription,
        category: prog.category,
        topicGroup: normalizeTopicGroup(prog.category),
        level: 'All Levels',
        durationLabel: prog.durationLabel,
        metaSummary:
          prog.curriculum.length > 0
            ? `${prog.curriculum.length} Modules · ${prog.durationLabel}`
            : prog.durationLabel,
        instructor: 'DivyaShakti Faculty',
        price: prog.price,
        compareAtPrice: regularPrice,
        priceNote:
          typeof prog.price === 'number' ? formatINR(prog.price) : prog.priceNote,
        availability: prog.availability,
        image: prog.image,
        imageAlt: prog.imageAlt,
        liveProgram: prog,
      };
    });

    return [...lmsItems, ...liveItems];
  }, [publishedCourses, getTotalLessons]);

  const topicOptions = useMemo(
    () => Array.from(new Set(catalogItems.map((item) => item.topicGroup))),
    [catalogItems],
  );

  const facultyList = useMemo(() => {
    const map = new Map<
      string,
      { name: string; courseCount: number; modalities: Set<string>; lessonsTotal: number }
    >();
    publishedCourses.forEach((course) => {
      const existing = map.get(course.instructorName) || {
        name: course.instructorName,
        courseCount: 0,
        modalities: new Set<string>(),
        lessonsTotal: 0,
      };
      existing.courseCount += 1;
      existing.modalities.add(course.category);
      existing.lessonsTotal += getTotalLessons(course);
      map.set(course.instructorName, existing);
    });
    return Array.from(map.values());
  }, [publishedCourses, getTotalLessons]);

  const bundleStats = useMemo(() => {
    const totalPrice = publishedCourses.reduce((sum, c) => sum + c.price, 0);
    const totalCompareAt = publishedCourses.reduce(
      (sum, c) => sum + (c.compareAtPrice || c.price),
      0,
    );
    const totalLessons = publishedCourses.reduce(
      (sum, c) => sum + getTotalLessons(c),
      0,
    );
    const totalModules = publishedCourses.reduce(
      (sum, c) => sum + c.modules.length,
      0,
    );
    return {
      count: publishedCourses.length,
      totalPrice,
      totalCompareAt,
      totalLessons,
      totalModules,
      savings: Math.max(0, totalCompareAt - totalPrice),
    };
  }, [publishedCourses, getTotalLessons]);

  const spotlightCourse = publishedCourses[0] ?? null;

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = catalogItems.filter((item) => {
      if (formatFilter === 'self-paced' && item.format !== 'self-paced') return false;
      if (formatFilter === 'live' && item.format !== 'live') return false;
      if (formatFilter === 'free' && item.price !== 0) return false;
      if (topicFilter !== 'all' && item.topicGroup !== topicFilter) return false;
      if (instructorFilter !== 'all' && item.instructor !== instructorFilter) return false;
      if (levelFilter !== 'all' && !item.level.toLowerCase().includes(levelFilter.toLowerCase())) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.topicGroup.toLowerCase().includes(q) ||
        item.instructor.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => (a.price ?? 999999) - (b.price ?? 999999));
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
    }
    return list;
  }, [catalogItems, formatFilter, topicFilter, instructorFilter, levelFilter, query, sortBy]);

  const hasActiveFilters =
    formatFilter !== 'all' ||
    topicFilter !== 'all' ||
    instructorFilter !== 'all' ||
    levelFilter !== 'all' ||
    query.trim() !== '';

  const resetFilters = () => {
    setFormatFilter('all');
    setTopicFilter('all');
    setInstructorFilter('all');
    setLevelFilter('all');
    setQuery('');
    setSortBy('featured');
  };

  const scrollToCatalog = () => {
    const el = document.getElementById('courses-catalog-section');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleEnrollLms = (course: LmsCourse) => {
    if (!currentUser) {
      onNavigate(`/signup?enroll=${encodeURIComponent(course.id)}`);
      return;
    }
    const existing = state.enrollments.find(
      (e) => e.userId === currentUser.id && e.courseId === course.id,
    );
    if (!existing) {
      enrollInCourse(course.id);
    }
    onNavigate(`/dashboard?course=${encodeURIComponent(course.id)}`);
  };

  const isCourseEnrolled = (courseId: string) =>
    Boolean(
      currentUser &&
        state.enrollments.some(
          (e) => e.userId === currentUser.id && e.courseId === courseId,
        ),
    );

  // Close syllabus modal on Escape
  useEffect(() => {
    if (!syllabusItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSyllabusItem(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [syllabusItem]);

  return (
    <div className="ds-page ds-oc-page">
      {/* 1. EDITORIAL COURSE CATALOG HERO */}
      <section className="ds-oc-hero" aria-labelledby="courses-hero-heading">
        <div className="container">
          <div className="ds-oc-hero-grid">
            <div className="ds-oc-hero-copy">
              <span className="section-kicker">DivyaShakti Academy</span>
              <h1 className="ds-oc-hero-title" id="courses-hero-heading">
                Structured Courses in Ancient &amp; Specialised Occult Sciences
              </h1>
              <p className="ds-oc-hero-sub">
                Choose self-paced recorded tracks with worksheets and certification inside your Student Dashboard, or join live mentor-led cohorts across angelic, healing, and traditional modalities.
              </p>

              <form
                className="ds-oc-hero-search"
                role="search"
                onSubmit={(e) => {
                  e.preventDefault();
                  scrollToCatalog();
                }}
              >
                <div className="ds-oc-hero-search-wrap">
                  <Search size={18} className="ds-oc-search-icon" aria-hidden="true" />
                  <input
                    type="search"
                    className="ds-oc-hero-input"
                    placeholder="Search Angel Reiki, Archangels, Money Reiki, Swar Vigyan..."
                    aria-label="Search courses and programs"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn btn-primary ds-oc-hero-btn">
                  <span>Browse Courses</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              </form>

              <div className="ds-oc-quick-jumps" aria-label="Quick course filters">
                <span>Popular:</span>
                {topicOptions.slice(0, 4).map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    className="ds-oc-quick-link"
                    onClick={() => {
                      setTopicFilter(topic);
                      setFormatFilter('all');
                      scrollToCatalog();
                    }}
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </div>

            {spotlightCourse && (
              <div className="ds-oc-hero-visual">
                <div className="ds-hero-cutout-wrap ds-oc-hero-cutout">
                  <BrandImage
                    src="/src/assets/images/hero_courses_cutout.png"
                    alt="Smiling Indian learner holding a tablet for DivyaShakti online courses"
                    className="ds-hero-cutout-img"
                    objectPosition="center bottom"
                    loading="eager"
                  />
                </div>
                <div className="ds-oc-hero-caption">
                  <div className="ds-oc-meta-line">
                    <span>Featured Track</span>
                    <span aria-hidden="true">&middot;</span>
                    <span>{spotlightCourse.level}</span>
                    <span aria-hidden="true">&middot;</span>
                    <span>{getTotalLessons(spotlightCourse)} Lessons</span>
                  </div>
                  <div className="ds-oc-hero-caption-row">
                    <div>
                      <h2 className="ds-oc-spotlight-title">{spotlightCourse.title}</h2>
                      <span className="ds-oc-price-main tabular-nums">
                        {spotlightCourse.price === 0
                          ? 'Free'
                          : formatINR(spotlightCourse.price)}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => handleEnrollLms(spotlightCourse)}
                    >
                      <span>
                        {isCourseEnrolled(spotlightCourse.id)
                          ? 'Open Dashboard'
                          : 'Start Learning'}
                      </span>
                      <ArrowRight size={15} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 4-column verifiable stats strip */}
          <div className="ds-oc-stats-strip" aria-label="Academy overview">
            <div className="ds-oc-stat">
              <strong className="tabular-nums">{catalogItems.length}</strong>
              <span>Courses &amp; Live Programs</span>
            </div>
            <div className="ds-oc-stat">
              <strong className="tabular-nums">{publishedCourses.length}</strong>
              <span>Self-Paced LMS Tracks</span>
            </div>
            <div className="ds-oc-stat">
              <strong className="tabular-nums">100+</strong>
              <span>Specialised Modalities</span>
            </div>
            <div className="ds-oc-stat">
              <strong>ISO 9001:2015</strong>
              <span>Certified &amp; MSME Registered</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. INTERACTIVE DIRECTORY & UNIFIED COURSE GRID */}
      <section
        className="section-pad"
        id="courses-catalog-section"
        aria-labelledby="courses-catalog-heading"
      >
        <div className="container">
          <div className="ds-oc-section-head">
            <div>
              <span className="section-kicker">Course Directory</span>
              <h2 className="section-title ds-left-title" id="courses-catalog-heading">
                Explore All Courses &amp; Programs
              </h2>
            </div>
            <p className="ds-oc-results-text">
              Showing <strong className="tabular-nums">{filteredItems.length}</strong> of{' '}
              <strong className="tabular-nums">{catalogItems.length}</strong> offerings
              {instructorFilter !== 'all' ? ` · Mentor: ${instructorFilter}` : ''}
            </p>
          </div>

          {/* Format Segmented Tabs */}
          <div className="ds-oc-toolbar">
            <div className="ds-oc-format-tabs" role="tablist" aria-label="Filter by learning format">
              {FORMAT_TABS.map((tab) => {
                const isActive = formatFilter === tab.id;
                const count =
                  tab.id === 'all'
                    ? catalogItems.length
                    : tab.id === 'self-paced'
                      ? catalogItems.filter((i) => i.format === 'self-paced').length
                      : tab.id === 'live'
                        ? catalogItems.filter((i) => i.format === 'live').length
                        : catalogItems.filter((i) => i.price === 0).length;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`ds-oc-format-tab${isActive ? ' is-active' : ''}`}
                    onClick={() => setFormatFilter(tab.id)}
                  >
                    <span>{tab.label}</span>
                    <span className="ds-oc-tab-count tabular-nums">{count}</span>
                  </button>
                );
              })}
            </div>

            <div className="ds-oc-controls">
              <select
                className="form-select ds-filter-select"
                aria-label="Filter by skill level"
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value)}
              >
                <option value="all">All Levels</option>
                <option value="beginner">Beginner Friendly</option>
                <option value="intermediate">Intermediate</option>
              </select>

              <select
                className="form-select ds-filter-select"
                aria-label="Sort courses"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Topic Filter Buttons */}
          <div className="ds-oc-topic-bar" role="group" aria-label="Filter by subject">
            <button
              type="button"
              className={`ds-oc-topic-btn${topicFilter === 'all' ? ' is-active' : ''}`}
              onClick={() => setTopicFilter('all')}
            >
              All Topics
            </button>
            {topicOptions.map((topic) => (
              <button
                key={topic}
                type="button"
                className={`ds-oc-topic-btn${topicFilter === topic ? ' is-active' : ''}`}
                onClick={() => setTopicFilter(topic)}
              >
                {topic}
              </button>
            ))}

            {hasActiveFilters && (
              <button
                type="button"
                className="ds-oc-clear-btn"
                onClick={resetFilters}
              >
                <X size={14} aria-hidden="true" />
                <span>Clear filters</span>
              </button>
            )}
          </div>

          {/* Unified Course Grid */}
          {filteredItems.length > 0 ? (
            <div className="ds-programs-grid ds-oc-grid">
              {filteredItems.map((item, idx) => {
                const discountPct = calcDiscountPercent(item.price, item.compareAtPrice);
                const enrolled = item.lmsCourse
                  ? isCourseEnrolled(item.lmsCourse.id)
                  : false;

                return (
                  <Reveal key={item.id} delayMs={Math.min(idx * 45, 240)}>
                    <article className="ds-program-card ds-oc-card">
                      <div className="ds-program-media">
                        <BrandImage
                          src={item.image}
                          alt={item.imageAlt}
                          className="ds-program-img"
                          objectPosition="center 22%"
                          fallbackTitle={item.title}
                        />
                      </div>

                      <div className="ds-oc-card-body">
                        <div className="ds-oc-meta-line">
                          <span>{item.format === 'self-paced' ? 'Self-Paced' : 'Live Online'}</span>
                          <span aria-hidden="true">&middot;</span>
                          <span>{item.topicGroup}</span>
                        </div>

                        <h3 className="ds-oc-card-title">{item.title}</h3>
                        <p className="ds-oc-card-desc">{item.subtitle}</p>

                        <div className="ds-oc-card-specs">
                          <span>
                            {item.format === 'self-paced' ? (
                              <PlayCircle size={14} aria-hidden="true" />
                            ) : (
                              <Video size={14} aria-hidden="true" />
                            )}
                            <span>{item.metaSummary}</span>
                          </span>
                          <span>
                            <UserCheck size={14} aria-hidden="true" />
                            <span>{item.instructor}</span>
                          </span>
                          <span>
                            <Award size={14} aria-hidden="true" />
                            <span>
                              {item.level} &middot; {item.availability}
                            </span>
                          </span>
                        </div>

                        <div className="ds-oc-card-footer">
                          <div className="ds-oc-price-row">
                            <div className="ds-oc-price-stack">
                              <span className="ds-oc-price-main tabular-nums">
                                {item.price === 0
                                  ? 'Free'
                                  : typeof item.price === 'number'
                                    ? formatINR(item.price)
                                    : 'Fee on Enquiry'}
                              </span>
                              {item.compareAtPrice && (
                                <span className="ds-oc-price-strike tabular-nums">
                                  {formatINR(item.compareAtPrice)}
                                </span>
                              )}
                            </div>
                            {discountPct !== null && (
                              <span className="ds-oc-savings tabular-nums">
                                Save {discountPct}%
                              </span>
                            )}
                          </div>

                          <div className="ds-oc-card-actions">
                            {item.lmsCourse ? (
                              <>
                                <button
                                  type="button"
                                  className="btn btn-primary btn-block"
                                  onClick={() => handleEnrollLms(item.lmsCourse!)}
                                >
                                  <span>
                                    {enrolled
                                      ? 'Continue Learning'
                                      : item.price === 0
                                        ? 'Enroll Free'
                                        : 'Enroll Now'}
                                  </span>
                                  <ArrowRight size={15} aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-outline-dark btn-block"
                                  onClick={() => setSyllabusItem(item)}
                                >
                                  <span>View Syllabus</span>
                                </button>
                              </>
                            ) : (
                              <>
                                <a
                                  href={`/programs/${item.liveProgram!.slug}`}
                                  onClick={makeNavHandler(
                                    onNavigate,
                                    `/programs/${item.liveProgram!.slug}`,
                                  )}
                                  className="btn btn-primary btn-block"
                                >
                                  <span>View Program</span>
                                  <ArrowRight size={15} aria-hidden="true" />
                                </a>
                                <button
                                  type="button"
                                  className="btn btn-outline-dark btn-block"
                                  onClick={() =>
                                    onOpenEnquiry(
                                      item.title,
                                      `courses_live_${item.liveProgram!.slug}`,
                                    )
                                  }
                                >
                                  <span>Request Schedule</span>
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          ) : (
            <div className="ds-empty-state">
              <h3>No courses match your current filters.</h3>
              <p>Try a broader keyword or clear your filters to view the full catalog.</p>
              <button type="button" className="btn btn-outline-dark" onClick={resetFilters}>
                Show All Courses
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 3. COMPLETE SELF-PACED TRACK SPOTLIGHT */}
      {bundleStats.count > 0 && (
        <section className="section-pad ds-section-alt" aria-labelledby="bundle-heading">
          <div className="container">
            <div className="ds-oc-bundle">
              <div className="ds-oc-bundle-copy">
                <span className="section-kicker">Complete Self-Paced Library</span>
                <h2 className="section-title ds-left-title" id="bundle-heading">
                  All {bundleStats.count} Recorded Courses in One Student Portal
                </h2>
                <p className="ds-prose">
                  Access structured video, audio, and reading modules with private notes, downloadable practice sheets, mastery quizzes, and verifiable certificates, all saved neatly under one DivyaShakti account.
                </p>

                <div className="ds-oc-bundle-metrics">
                  <div>
                    <strong className="tabular-nums">{bundleStats.totalModules}</strong>
                    <span>Total Modules</span>
                  </div>
                  <div>
                    <strong className="tabular-nums">{bundleStats.totalLessons}</strong>
                    <span>Guided Lessons</span>
                  </div>
                  <div>
                    <strong className="tabular-nums">{formatINR(bundleStats.totalPrice)}</strong>
                    <span>
                      Combined Value{' '}
                      {bundleStats.totalCompareAt > bundleStats.totalPrice && (
                        <s className="tabular-nums">{formatINR(bundleStats.totalCompareAt)}</s>
                      )}
                    </span>
                  </div>
                </div>

                <div className="ds-oc-bundle-actions">
                  <a
                    href={currentUser ? '/dashboard' : '/signup'}
                    onClick={makeNavHandler(onNavigate, currentUser ? '/dashboard' : '/signup')}
                    className="btn btn-primary"
                  >
                    <span>{currentUser ? 'Open Student Dashboard' : 'Create Free Student Account'}</span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    className="btn btn-outline-dark"
                    onClick={() =>
                      onOpenEnquiry('Complete Self-Paced Course Library', 'courses_bundle')
                    }
                  >
                    <span>Enquire About Track</span>
                  </button>
                </div>
              </div>

              <div className="ds-oc-bundle-list" aria-label="Included self-paced courses">
                {publishedCourses.map((course) => (
                  <button
                    key={course.id}
                    type="button"
                    className="ds-oc-bundle-row"
                    onClick={() => {
                      const match = catalogItems.find((i) => i.id === `lms-${course.id}`);
                      if (match) setSyllabusItem(match);
                    }}
                  >
                    <span className="ds-oc-bundle-num tabular-nums">{course.number}</span>
                    <span className="ds-oc-bundle-row-text">
                      <strong>{course.title}</strong>
                      <small>
                        {course.modules.length} Modules &middot; {getTotalLessons(course)} Lessons
                        &middot; {course.instructorName}
                      </small>
                    </span>
                    <span className="ds-oc-bundle-price tabular-nums">
                      {course.price === 0 ? 'Free' : formatINR(course.price)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 4. FACULTY & MENTORS */}
      {facultyList.length > 0 && (
        <section className="section-pad" aria-labelledby="faculty-heading">
          <div className="container">
            <Reveal className="section-header-center">
              <span className="section-kicker">Learn From Dedicated Faculty</span>
              <h2 className="section-title" id="faculty-heading">
                Course Mentors &amp; Instructors
              </h2>
              <p className="section-lead">
                Select a mentor below to filter the directory to the recorded tracks they teach.
              </p>
            </Reveal>

            <div className="ds-three-col-grid ds-oc-faculty-grid">
              {facultyList.map((mentor) => {
                const isSelected = instructorFilter === mentor.name;
                return (
                  <article
                    key={mentor.name}
                    className={`ds-info-card ds-oc-faculty-card${isSelected ? ' is-selected' : ''}`}
                  >
                    <div className="ds-oc-faculty-avatar" aria-hidden="true">
                      {getInitials(mentor.name)}
                    </div>
                    <h3 className="ds-card-title">{mentor.name}</h3>
                    <p className="ds-oc-faculty-meta">
                      <span className="tabular-nums">
                        {mentor.courseCount}{' '}
                        {mentor.courseCount === 1 ? 'Course' : 'Courses'}
                      </span>
                      <span aria-hidden="true">&middot;</span>
                      <span className="tabular-nums">{mentor.lessonsTotal} Lessons</span>
                    </p>
                    <p className="ds-prose">
                      {Array.from(mentor.modalities).join(', ')}
                    </p>
                    <button
                      type="button"
                      className="btn btn-outline-dark btn-sm ds-oc-faculty-btn"
                      onClick={() => {
                        setInstructorFilter(isSelected ? 'all' : mentor.name);
                        setFormatFilter('self-paced');
                        scrollToCatalog();
                      }}
                    >
                      <span>{isSelected ? 'Show All Mentors' : 'View Courses'}</span>
                    </button>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 5. HOW LEARNING WORKS + COMPARISON */}
      <section className="section-pad ds-section-alt" aria-labelledby="how-it-works-heading">
        <div className="container">
          <Reveal className="section-header-center">
            <span className="section-kicker">Structured Learning Journey</span>
            <h2 className="section-title" id="how-it-works-heading">
              How Learning Works at DivyaShakti
            </h2>
            <p className="section-lead">
              Clear progression from browsing your first syllabus to earning a verifiable certificate.
            </p>
          </Reveal>

          <div className="ds-three-col-grid ds-oc-steps-grid">
            {LEARNING_STEPS.map((step) => (
              <div key={step.num} className="ds-info-card ds-oc-step-card">
                <span className="ds-oc-step-num tabular-nums">{step.num}</span>
                <h3 className="ds-card-title">{step.title}</h3>
                <p className="ds-prose">{step.description}</p>
              </div>
            ))}
          </div>

          <div className="ds-compare-grid ds-oc-compare-grid">
            <div className="ds-info-card">
              <div className="ds-oc-compare-head">
                <Clock size={18} aria-hidden="true" />
                <h3 className="ds-card-title">Self-Paced Recorded Courses</h3>
              </div>
              <p className="ds-prose">
                Study video, audio, and reading modules independently inside your Student Dashboard. Track progress, save notes, download worksheets, and complete mastery quizzes for certification.
              </p>
            </div>
            <div className="ds-info-card">
              <div className="ds-oc-compare-head">
                <Calendar size={18} aria-hidden="true" />
                <h3 className="ds-card-title">Live Online Masterclasses &amp; Cohorts</h3>
              </div>
              <p className="ds-prose">
                Join scheduled, interactive sessions with flexible morning, afternoon, or evening batch slots depending on the program - ideal for live demonstrations and Q&amp;A.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. FREQUENTLY ASKED QUESTIONS */}
      <section className="section-pad" aria-labelledby="courses-faq-heading">
        <div className="container">
          <Reveal className="section-header-center">
            <span className="section-kicker">Questions &amp; Answers</span>
            <h2 className="section-title" id="courses-faq-heading">
              Frequently Asked Questions
            </h2>
          </Reveal>

          <div className="ds-faq-stack">
            {COURSE_FAQS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={faq.q} className={`faq-item${isOpen ? ' is-open' : ''}`}>
                  <button
                    type="button"
                    className="faq-question"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                  >
                    <span>{faq.q}</span>
                    <span className="faq-icon" aria-hidden="true">
                      <ChevronDown size={16} strokeWidth={2.2} />
                    </span>
                  </button>
                  {isOpen && (
                    <div className="faq-answer">
                      <p>{faq.a}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="ds-hero-cta-row ds-center-row ds-courses-compare-cta">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onOpenEnquiry('Course Guidance & Recommendations', 'courses_faq_cta')}
            >
              <span>Need Help Choosing?</span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
            <a
              href="/verify-certificate"
              onClick={makeNavHandler(onNavigate, '/verify-certificate')}
              className="btn btn-outline-dark"
            >
              <span>Verify a Certificate</span>
            </a>
            <a
              href="/help-center"
              onClick={makeNavHandler(onNavigate, '/help-center')}
              className="btn btn-outline-dark"
            >
              <span>Visit Help Center</span>
            </a>
          </div>
        </div>
      </section>

      {/* SYLLABUS PREVIEW MODAL */}
      {syllabusItem && syllabusItem.lmsCourse && (
        <div
          className="ds-oc-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="syllabus-modal-title"
          onClick={() => setSyllabusItem(null)}
        >
          <div className="ds-oc-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ds-oc-modal-head">
              <div>
                <div className="ds-oc-meta-line">
                  <span>Course Syllabus</span>
                  <span aria-hidden="true">&middot;</span>
                  <span>{syllabusItem.lmsCourse.instructorName}</span>
                </div>
                <h2 id="syllabus-modal-title" className="ds-oc-modal-title">
                  {syllabusItem.lmsCourse.title}
                </h2>
              </div>
              <button
                type="button"
                className="ds-oc-modal-close"
                aria-label="Close syllabus preview"
                onClick={() => setSyllabusItem(null)}
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            <div className="ds-oc-modal-body">
              <p className="ds-prose">{syllabusItem.lmsCourse.description}</p>

              <div className="ds-oc-syllabus-summary">
                <span>
                  <BookOpen size={15} aria-hidden="true" />
                  <strong className="tabular-nums">
                    {syllabusItem.lmsCourse.modules.length}
                  </strong>{' '}
                  Modules
                </span>
                <span>
                  <PlayCircle size={15} aria-hidden="true" />
                  <strong className="tabular-nums">
                    {getTotalLessons(syllabusItem.lmsCourse)}
                  </strong>{' '}
                  Lessons
                </span>
                <span>
                  <FileText size={15} aria-hidden="true" />
                  <strong className="tabular-nums">
                    {syllabusItem.lmsCourse.resources.length}
                  </strong>{' '}
                  Worksheets
                </span>
                <span>
                  <GraduationCap size={15} aria-hidden="true" />
                  <span>{syllabusItem.lmsCourse.certificateTitle}</span>
                </span>
              </div>

              <div className="ds-oc-modules-list">
                {syllabusItem.lmsCourse.modules.map((mod) => (
                  <div key={mod.id} className="ds-oc-module-item">
                    <h3>{mod.title}</h3>
                    {mod.description && <p>{mod.description}</p>}
                    <ul>
                      {mod.lessons.map((lesson) => (
                        <li key={lesson.id}>
                          <span className="ds-oc-lesson-name">
                            {lesson.type === 'video' ? (
                              <PlayCircle size={14} aria-hidden="true" />
                            ) : lesson.type === 'audio' ? (
                              <Headphones size={14} aria-hidden="true" />
                            ) : (
                              <FileText size={14} aria-hidden="true" />
                            )}
                            <span>{lesson.title}</span>
                          </span>
                          <span className="ds-oc-lesson-dur tabular-nums">
                            {lesson.durationMinutes} min
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            <div className="ds-oc-modal-foot">
              <div className="ds-oc-price-stack">
                <span className="ds-oc-price-main tabular-nums">
                  {syllabusItem.lmsCourse.price === 0
                    ? 'Free'
                    : formatINR(syllabusItem.lmsCourse.price)}
                </span>
                {syllabusItem.lmsCourse.compareAtPrice && (
                  <span className="ds-oc-price-strike tabular-nums">
                    {formatINR(syllabusItem.lmsCourse.compareAtPrice)}
                  </span>
                )}
              </div>
              <div className="ds-oc-modal-foot-actions">
                <button
                  type="button"
                  className="btn btn-outline-dark"
                  onClick={() => setSyllabusItem(null)}
                >
                  Close
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    const course = syllabusItem.lmsCourse!;
                    setSyllabusItem(null);
                    handleEnrollLms(course);
                  }}
                >
                  <span>
                    {isCourseEnrolled(syllabusItem.lmsCourse.id)
                      ? 'Continue Learning'
                      : syllabusItem.lmsCourse.price === 0
                        ? 'Enroll Free & Start'
                        : 'Enroll Now'}
                  </span>
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
