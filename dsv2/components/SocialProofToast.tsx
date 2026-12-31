import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLms } from '../context/LmsContext';
import type { DigitalProduct, ProgramEntry } from '../data/siteData';
import type { NavigateFn } from './SharedUI';

interface SocialProofToastProps {
  currentPath: string;
  matchedProgram: ProgramEntry | null;
  matchedDigitalProduct: DigitalProduct | null;
  onNavigate: NavigateFn;
}

interface SocialProofEntry {
  id: string;
  name: string;
  city: string;
  avatar: string;
  action: string;
  meta: string;
  href: string;
}

const DISMISS_STORAGE_KEY = 'ds-social-proof-v2-dismissed';
const STARTED_AT_STORAGE_KEY = 'ds-social-proof-v2-started-at';
const EXPIRED_STORAGE_KEY = 'ds-social-proof-v2-expired';
const MAX_ACTIVE_DURATION_MS = 60_000;
const INITIAL_DELAY_MS = 1200;
const INITIAL_DELAY_NAV_MS = 1000;
const VISIBLE_DURATION_MS = 5200;
const GAP_BETWEEN_TOASTS_MS = 3200;

const AVATARS = {
  neha: '/src/assets/images/social_proof_neha_1795337289019.jpg',
  priya: '/src/assets/images/social_proof_priya_1795337289751.jpg',
  deepak: '/src/assets/images/social_proof_deepak_1795337289014.jpg',
  kavita: '/src/assets/images/social_proof_kavita_1795337287757.jpg',
  vikram: '/src/assets/images/social_proof_vikram_1795337289776.jpg',
  ananya: '/src/assets/images/testimonial_ananya_sharma_1798358038364.jpg',
} as const;

const DESKTOP_MEDIA_QUERY = '(min-width: 769px)';

const COURSE_ENTRIES: SocialProofEntry[] = [
  {
    id: 'neha-angel-reiki',
    name: 'Neha Kulkarni',
    city: 'Nagpur',
    avatar: AVATARS.neha,
    action: 'Enrolled in Angel Reiki Healing Program',
    meta: 'Early Enrollment Offer',
    href: '/programs/angel-reiki-healing',
  },
  {
    id: 'priya-angel-nitika',
    name: 'Priya Deshmukh',
    city: 'Pune',
    avatar: AVATARS.priya,
    action: 'Enrolled in Angel Nitika Activation Masterclass',
    meta: 'Live Batch Seat Reserved',
    href: '/programs/angel-nitika-activation',
  },
  {
    id: 'vikram-money-reiki',
    name: 'Vikram Rathore',
    city: 'Delhi',
    avatar: AVATARS.vikram,
    action: 'Enrolled in Money Reiki Program',
    meta: 'Early Enrollment Offer',
    href: '/programs/money-reiki',
  },
  {
    id: 'kavita-swar',
    name: 'Kavita Nair',
    city: 'Bengaluru',
    avatar: AVATARS.kavita,
    action: 'Enrolled in Swar Vigyan Course',
    meta: 'Enrolled Today',
    href: '/programs/swar-vigyan',
  },
  {
    id: 'ananya-pendulum',
    name: 'Ananya Sharma',
    city: 'Jaipur',
    avatar: AVATARS.ananya,
    action: 'Joined Pendulum Dowsing Course',
    meta: 'Early Enrollment Offer',
    href: '/programs/pendulum-dowsing',
  },
];

const DIGITAL_ENTRIES: SocialProofEntry[] = [
  {
    id: 'deepak-cumin',
    name: 'Deepak Verma',
    city: 'Jaipur',
    avatar: AVATARS.deepak,
    action: 'Just purchased Cumin Seeds Remedies Guide',
    meta: 'Instant Digital Guide · Today',
    href: '/digital-products/cumin-seeds-remedies',
  },
  {
    id: 'ananya-new-year',
    name: 'Ananya Sharma',
    city: 'Jaipur',
    avatar: AVATARS.ananya,
    action: 'Just bought New Year Remedies Guide',
    meta: 'Digital Remedy Guide · Today',
    href: '/digital-products/new-year-remedies',
  },
  {
    id: 'kavita-switch-words',
    name: 'Kavita Nair',
    city: 'Bengaluru',
    avatar: AVATARS.kavita,
    action: 'Just bought Magical Switch Words & Codes',
    meta: 'Instant Digital Guide · Today',
    href: '/digital-products/magical-switch-words-codes-for-success',
  },
  {
    id: 'neha-camphor',
    name: 'Neha Kulkarni',
    city: 'Nagpur',
    avatar: AVATARS.neha,
    action: 'Just bought Camphor Remedies Guide',
    meta: 'Instant PDF Guide · Today',
    href: '/digital-products/camphor-remedies',
  },
  {
    id: 'vikram-coriander',
    name: 'Vikram Rathore',
    city: 'Delhi',
    avatar: AVATARS.vikram,
    action: 'Just purchased Coriander Remedies Guide',
    meta: 'Instant PDF Guide · Today',
    href: '/digital-products/coriander-remedies',
  },
  {
    id: 'priya-cinnamon',
    name: 'Priya Deshmukh',
    city: 'Pune',
    avatar: AVATARS.priya,
    action: 'Just bought Cinnamon Wonders Remedies',
    meta: 'Instant PDF Guide · Today',
    href: '/digital-products/cinnamon-wonders-remedies',
  },
];

const PERSON_POOL = [
  { name: 'Neha Kulkarni', city: 'Nagpur', avatar: AVATARS.neha },
  { name: 'Deepak Verma', city: 'Jaipur', avatar: AVATARS.deepak },
  { name: 'Priya Deshmukh', city: 'Pune', avatar: AVATARS.priya },
  { name: 'Ananya Sharma', city: 'Jaipur', avatar: AVATARS.ananya },
  { name: 'Vikram Rathore', city: 'Delhi', avatar: AVATARS.vikram },
  { name: 'Kavita Nair', city: 'Bengaluru', avatar: AVATARS.kavita },
];

function isDigitalProductPath(pathname: string): boolean {
  return pathname === '/digital-products' || pathname.startsWith('/digital-products/');
}

function isCoursePath(pathname: string): boolean {
  return (
    pathname === '/courses' ||
    pathname === '/programs' ||
    pathname.startsWith('/programs/')
  );
}

function isEligiblePath(pathname: string, isDesktop: boolean): boolean {
  if (pathname === '/') return isDesktop;
  return isDigitalProductPath(pathname) || isCoursePath(pathname);
}

const GENERAL_ENTRIES: SocialProofEntry[] = [
  COURSE_ENTRIES[0],
  DIGITAL_ENTRIES[0],
  COURSE_ENTRIES[1],
  DIGITAL_ENTRIES[1],
  COURSE_ENTRIES[2],
  DIGITAL_ENTRIES[2],
];

function readIsExpired(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (window.sessionStorage.getItem(EXPIRED_STORAGE_KEY) === '1') {
      return true;
    }
    const raw = window.sessionStorage.getItem(STARTED_AT_STORAGE_KEY);
    if (!raw) return false;
    const startedAt = Number(raw);
    if (Number.isFinite(startedAt) && Date.now() - startedAt >= MAX_ACTIVE_DURATION_MS) {
      window.sessionStorage.setItem(EXPIRED_STORAGE_KEY, '1');
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

function markExpired(): void {
  try {
    window.sessionStorage.setItem(EXPIRED_STORAGE_KEY, '1');
  } catch {
    // ignore storage errors
  }
}

export const SocialProofToast: React.FC<SocialProofToastProps> = ({
  currentPath,
  matchedProgram,
  matchedDigitalProduct,
  onNavigate,
}) => {
  const { state: lmsState } = useLms();
  const [dismissed, setDismissed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.sessionStorage.getItem(DISMISS_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [expired, setExpired] = useState<boolean>(readIsExpired);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isDesktop, setIsDesktop] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return true;
    return window.matchMedia(DESKTOP_MEDIA_QUERY).matches;
  });
  const hasMountedRef = useRef(false);
  const isHoveredRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mql = window.matchMedia(DESKTOP_MEDIA_QUERY);
    const handleChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mql.matches);
    if (typeof mql.addEventListener === 'function') {
      mql.addEventListener('change', handleChange);
      return () => mql.removeEventListener('change', handleChange);
    }
    mql.addListener(handleChange);
    return () => mql.removeListener(handleChange);
  }, []);

  useEffect(() => {
    isHoveredRef.current = isHovered;
  }, [isHovered]);

  const eligible = isEligiblePath(currentPath, isDesktop);

  const items = useMemo<SocialProofEntry[]>(() => {
    if (matchedProgram) {
      const tailored: SocialProofEntry[] = [
        {
          id: `prog-${matchedProgram.slug}-1`,
          name: PERSON_POOL[0].name,
          city: PERSON_POOL[0].city,
          avatar: PERSON_POOL[0].avatar,
          action: `Enrolled in ${matchedProgram.title}`,
          meta: 'Early Enrollment Offer',
          href: `/programs/${matchedProgram.slug}`,
        },
        {
          id: `prog-${matchedProgram.slug}-2`,
          name: PERSON_POOL[1].name,
          city: PERSON_POOL[1].city,
          avatar: PERSON_POOL[1].avatar,
          action: `Just today enrolled in ${matchedProgram.shortTitle}`,
          meta: 'Live Batch Seat Reserved',
          href: `/programs/${matchedProgram.slug}`,
        },
        {
          id: `prog-${matchedProgram.slug}-3`,
          name: PERSON_POOL[2].name,
          city: PERSON_POOL[2].city,
          avatar: PERSON_POOL[2].avatar,
          action: `Joined ${matchedProgram.shortTitle}`,
          meta: 'Enrolled Today',
          href: `/programs/${matchedProgram.slug}`,
        },
      ];
      const others = COURSE_ENTRIES.filter(
        (entry) => entry.href !== `/programs/${matchedProgram.slug}`,
      ).slice(0, 2);
      return [...tailored, ...others];
    }

    if (matchedDigitalProduct) {
      const tailored: SocialProofEntry[] = [
        {
          id: `dp-${matchedDigitalProduct.slug}-1`,
          name: PERSON_POOL[1].name,
          city: PERSON_POOL[1].city,
          avatar: PERSON_POOL[1].avatar,
          action: `Just bought ${matchedDigitalProduct.title}`,
          meta: 'Instant Digital Guide · Today',
          href: `/digital-products/${matchedDigitalProduct.slug}`,
        },
        {
          id: `dp-${matchedDigitalProduct.slug}-2`,
          name: PERSON_POOL[3].name,
          city: PERSON_POOL[3].city,
          avatar: PERSON_POOL[3].avatar,
          action: `Purchased ${matchedDigitalProduct.title}`,
          meta: `₹${matchedDigitalProduct.price} Digital Guide`,
          href: `/digital-products/${matchedDigitalProduct.slug}`,
        },
      ];
      const others = DIGITAL_ENTRIES.filter(
        (entry) => entry.href !== `/digital-products/${matchedDigitalProduct.slug}`,
      ).slice(0, 3);
      return [...tailored, ...others];
    }

    if (isDigitalProductPath(currentPath)) {
      return DIGITAL_ENTRIES;
    }

    if (currentPath === '/courses') {
      const lmsPublished = lmsState.courses
        .filter((c) => c.isPublished)
        .slice(0, 3)
        .map((course, idx) => {
          const person = PERSON_POOL[idx % PERSON_POOL.length];
          return {
            id: `lms-${course.id}`,
            name: person.name,
            city: person.city,
            avatar: person.avatar,
            action: `Enrolled in ${course.title}`,
            meta: 'Self-Paced LMS · Certificate Track',
            href: '/courses',
          };
        });
      return lmsPublished.length > 0 ? [...lmsPublished, ...COURSE_ENTRIES.slice(0, 3)] : COURSE_ENTRIES;
    }

    if (currentPath === '/') {
      return GENERAL_ENTRIES;
    }

    return COURSE_ENTRIES;
  }, [currentPath, matchedProgram, matchedDigitalProduct, lmsState.courses]);

  useEffect(() => {
    setActiveIndex(0);
    setIsVisible(false);
  }, [currentPath]);

  useEffect(() => {
    if (!eligible || dismissed || expired || items.length === 0) {
      setIsVisible(false);
      return;
    }

    let startedAt = Date.now();
    try {
      const stored = window.sessionStorage.getItem(STARTED_AT_STORAGE_KEY);
      const parsed = stored ? Number(stored) : NaN;
      if (Number.isFinite(parsed) && parsed > 0) {
        startedAt = parsed;
      } else {
        window.sessionStorage.setItem(STARTED_AT_STORAGE_KEY, String(startedAt));
      }
    } catch {
      // ignore storage errors
    }

    const remainingMs = MAX_ACTIVE_DURATION_MS - (Date.now() - startedAt);
    if (remainingMs <= 0) {
      markExpired();
      setIsVisible(false);
      setExpired(true);
      return;
    }

    const initialDelay = hasMountedRef.current ? INITIAL_DELAY_NAV_MS : INITIAL_DELAY_MS;
    hasMountedRef.current = true;

    let cancelled = false;
    let timerId: number | undefined;

    const expiryTimerId = window.setTimeout(() => {
      cancelled = true;
      if (timerId !== undefined) window.clearTimeout(timerId);
      markExpired();
      setIsVisible(false);
      setExpired(true);
    }, remainingMs);

    const scheduleShow = (delay: number) => {
      timerId = window.setTimeout(() => {
        if (cancelled) return;
        setIsVisible(true);
        scheduleHide(VISIBLE_DURATION_MS);
      }, delay);
    };

    const scheduleHide = (delay: number) => {
      timerId = window.setTimeout(() => {
        if (cancelled) return;
        if (isHoveredRef.current) {
          scheduleHide(1000);
          return;
        }
        setIsVisible(false);
        timerId = window.setTimeout(() => {
          if (cancelled) return;
          setActiveIndex((prev) => (prev + 1) % items.length);
          scheduleShow(260);
        }, GAP_BETWEEN_TOASTS_MS);
      }, delay);
    };

    if (initialDelay < remainingMs) {
      scheduleShow(initialDelay);
    }

    return () => {
      cancelled = true;
      window.clearTimeout(expiryTimerId);
      if (timerId !== undefined) window.clearTimeout(timerId);
    };
  }, [eligible, dismissed, expired, items.length, currentPath]);

  if (!eligible || dismissed || expired || items.length === 0) {
    return null;
  }

  const current = items[activeIndex % items.length];

  const handleDismiss = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setIsVisible(false);
    setDismissed(true);
    try {
      window.sessionStorage.setItem(DISMISS_STORAGE_KEY, '1');
    } catch {
      // ignore storage errors
    }
  };

  const handleOpen = () => {
    if (current.href && current.href !== currentPath) {
      onNavigate(current.href);
    }
  };

  return (
    <aside
      className={`social-proof-toast${isVisible ? ' is-visible' : ''}${currentPath === '/' ? ' is-home-desktop-only' : ''}`}
      role="status"
      aria-live="polite"
      aria-atomic="true"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleOpen}
    >
      <div className="social-proof-avatar-wrap">
        <img
          src={current.avatar}
          alt={`${current.name} from ${current.city}`}
          className="social-proof-avatar"
          width={46}
          height={46}
          loading="lazy"
        />
        <span className="social-proof-dot" aria-hidden="true" />
      </div>

      <div className="social-proof-body">
        <p className="social-proof-name">
          {current.name} ({current.city})
        </p>
        <p className="social-proof-action">{current.action}</p>
        <p className="social-proof-time">{current.meta}</p>
      </div>

      <button
        type="button"
        className="social-proof-close"
        aria-label="Dismiss notification"
        onClick={handleDismiss}
      >
        &times;
      </button>
    </aside>
  );
};
