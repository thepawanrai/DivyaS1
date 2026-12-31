import React, { useEffect, useState } from 'react';
import { ArrowRight, Clock } from 'lucide-react';

const STORAGE_KEY = 'ds-live-offerings-deadlines-v1';
const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

const INITIAL_WINDOW_MS: Record<string, number> = {
  'featured-live-batch': 1 * DAY_MS + 11 * HOUR_MS + 42 * 60 * 1000,
  'angel-nitika-activation': 1 * DAY_MS + 11 * HOUR_MS + 42 * 60 * 1000,
  'ws-angel-nitika': 1 * DAY_MS + 11 * HOUR_MS + 42 * 60 * 1000,
  'angel-reiki-healing': 2 * DAY_MS + 6 * HOUR_MS + 18 * 60 * 1000,
  'ws-angel-reiki': 2 * DAY_MS + 6 * HOUR_MS + 18 * 60 * 1000,
  'swar-vigyan': 1 * DAY_MS + 20 * HOUR_MS + 5 * 60 * 1000,
  'ws-swar-vigyan': 1 * DAY_MS + 20 * HOUR_MS + 5 * 60 * 1000,
  'pendulum-dowsing': 3 * DAY_MS + 4 * HOUR_MS + 29 * 60 * 1000,
  'ws-pendulum-dowsing': 3 * DAY_MS + 4 * HOUR_MS + 29 * 60 * 1000,
};

const ROLLOVER_CYCLE_MS = 2 * DAY_MS + 12 * HOUR_MS;

function getCanonicalKey(offeringKey: string): string {
  if (offeringKey === 'ws-angel-nitika') return 'angel-nitika-activation';
  if (offeringKey === 'ws-angel-reiki') return 'angel-reiki-healing';
  if (offeringKey === 'ws-swar-vigyan') return 'swar-vigyan';
  if (offeringKey === 'ws-pendulum-dowsing') return 'pendulum-dowsing';
  return offeringKey;
}

function loadDeadlines(): Record<string, number> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, number>) : {};
  } catch {
    return {};
  }
}

function saveDeadlines(deadlines: Record<string, number>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(deadlines));
  } catch {
    // ignore storage errors
  }
}

function resolveDeadline(offeringKey: string): number {
  const key = getCanonicalKey(offeringKey);
  const now = Date.now();
  const deadlines = loadDeadlines();
  const existing = Number(deadlines[key]);

  if (Number.isFinite(existing) && existing > now) {
    return existing;
  }

  const initialWindow = INITIAL_WINDOW_MS[key] ?? 2 * DAY_MS + 8 * HOUR_MS;
  const next = Number.isFinite(existing) && existing > 0
    ? now + ROLLOVER_CYCLE_MS
    : now + initialWindow;

  deadlines[key] = next;
  saveDeadlines(deadlines);
  return next;
}

interface RemainingParts {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  totalMs: number;
  isUrgent: boolean;
}

function getRemaining(deadlineMs: number): RemainingParts {
  const totalMs = Math.max(0, deadlineMs - Date.now());
  const totalSeconds = Math.floor(totalMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, '0');

  return {
    days: pad(days),
    hours: pad(hours),
    minutes: pad(minutes),
    seconds: pad(seconds),
    totalMs,
    isUrgent: totalMs <= 6 * HOUR_MS,
  };
}

interface LiveOfferingCountdownProps {
  offeringKey: string;
  variant?: 'banner' | 'compact' | 'subheader';
  label?: string;
  subtitle?: string;
  ctaLabel?: string;
  onCtaClick?: () => void;
  className?: string;
}

export const LiveOfferingCountdown: React.FC<LiveOfferingCountdownProps> = ({
  offeringKey,
  variant = 'compact',
  label,
  subtitle,
  ctaLabel,
  onCtaClick,
  className = '',
}) => {
  const [deadline, setDeadline] = useState<number>(() => resolveDeadline(offeringKey));
  const [remaining, setRemaining] = useState<RemainingParts>(() => getRemaining(deadline));

  useEffect(() => {
    const nextDeadline = resolveDeadline(offeringKey);
    setDeadline(nextDeadline);
    setRemaining(getRemaining(nextDeadline));
  }, [offeringKey]);

  useEffect(() => {
    const tick = () => {
      const now = Date.now();
      if (now >= deadline) {
        const rolled = resolveDeadline(offeringKey);
        setDeadline(rolled);
        setRemaining(getRemaining(rolled));
        return;
      }
      setRemaining(getRemaining(deadline));
    };

    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [deadline, offeringKey]);

  if (variant === 'subheader') {
    return (
      <div
        className={`ds-urgency-subheader${remaining.isUrgent ? ' is-urgent' : ''} ${className}`.trim()}
        role="timer"
        aria-live="off"
        aria-label={`${label || 'Live batch enrollment closes in'} ${remaining.days} days, ${remaining.hours} hours, ${remaining.minutes} minutes, ${remaining.seconds} seconds`}
      >
        <div className="container ds-urgency-subheader-inner">
          <div className="ds-urgency-subheader-label">
            <span className="ds-urgency-dot" aria-hidden="true" />
            <span>{label || 'Live Batch Closing Soon'}</span>
          </div>

          <div className="ds-urgency-subheader-timer tabular-nums" aria-hidden="true">
            <span className="ds-urgency-sh-pill">
              <strong>{remaining.days}</strong>
              <small>d</small>
            </span>
            <span className="ds-urgency-sh-sep">:</span>
            <span className="ds-urgency-sh-pill">
              <strong>{remaining.hours}</strong>
              <small>h</small>
            </span>
            <span className="ds-urgency-sh-sep">:</span>
            <span className="ds-urgency-sh-pill">
              <strong>{remaining.minutes}</strong>
              <small>m</small>
            </span>
            <span className="ds-urgency-sh-sep">:</span>
            <span className="ds-urgency-sh-pill">
              <strong>{remaining.seconds}</strong>
              <small>s</small>
            </span>
          </div>

          {ctaLabel && onCtaClick && (
            <button
              type="button"
              className="btn btn-primary btn-sm ds-urgency-sh-cta"
              onClick={onCtaClick}
            >
              <span>{ctaLabel}</span>
              <ArrowRight size={13} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    );
  }

  if (variant === 'banner') {
    return (
      <div
        className={`ds-urgency-banner${remaining.isUrgent ? ' is-urgent' : ''} ${className}`.trim()}
        role="timer"
        aria-live="off"
        aria-label={`${label || 'Live offering enrollment closes in'} ${remaining.days} days, ${remaining.hours} hours, ${remaining.minutes} minutes, ${remaining.seconds} seconds`}
      >
        <div className="ds-urgency-banner-copy">
          <div className="ds-urgency-eyebrow">
            <span className="ds-urgency-dot" aria-hidden="true" />
            <span>{label || 'Next Live Batch Closing Soon'}</span>
          </div>
          {subtitle && <p className="ds-urgency-sub">{subtitle}</p>}
        </div>

        <div className="ds-urgency-units tabular-nums" aria-hidden="true">
          <div className="ds-urgency-unit">
            <span className="ds-urgency-val">{remaining.days}</span>
            <span className="ds-urgency-lbl">Days</span>
          </div>
          <span className="ds-urgency-sep">:</span>
          <div className="ds-urgency-unit">
            <span className="ds-urgency-val">{remaining.hours}</span>
            <span className="ds-urgency-lbl">Hrs</span>
          </div>
          <span className="ds-urgency-sep">:</span>
          <div className="ds-urgency-unit">
            <span className="ds-urgency-val">{remaining.minutes}</span>
            <span className="ds-urgency-lbl">Min</span>
          </div>
          <span className="ds-urgency-sep">:</span>
          <div className="ds-urgency-unit">
            <span className="ds-urgency-val">{remaining.seconds}</span>
            <span className="ds-urgency-lbl">Sec</span>
          </div>
        </div>

        {ctaLabel && onCtaClick && (
          <button
            type="button"
            className="btn btn-primary btn-sm ds-urgency-cta"
            onClick={onCtaClick}
          >
            <span>{ctaLabel}</span>
            <ArrowRight size={14} aria-hidden="true" />
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      className={`ds-urgency-compact${remaining.isUrgent ? ' is-urgent' : ''} ${className}`.trim()}
      role="timer"
      aria-live="off"
      aria-label={`${label || 'Registration closes in'} ${remaining.days} days, ${remaining.hours} hours, ${remaining.minutes} minutes, ${remaining.seconds} seconds`}
    >
      <span className="ds-urgency-dot" aria-hidden="true" />
      <Clock size={13} strokeWidth={2.2} className="ds-urgency-icon" aria-hidden="true" />
      <span className="ds-urgency-compact-label">{label || 'Batch closes in'}</span>
      <span className="ds-urgency-compact-time tabular-nums">
        {remaining.days}d : {remaining.hours}h : {remaining.minutes}m : {remaining.seconds}s
      </span>
    </div>
  );
};
