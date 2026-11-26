import React, { useEffect, useRef, useState } from 'react';
import { Clock, Lock, AlertTriangle } from 'lucide-react';
import { Language } from '../types/astro';

export interface CountdownTimerProps {
  expiresAt: number;
  totalMinutes: number;
  onExpire: () => void;
  lang: Language;
  compact?: boolean;
}

export function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs.toString().padStart(2, '0')}:${mins
      .toString()
      .padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export const CountdownTimer: React.FC<CountdownTimerProps> = ({
  expiresAt,
  totalMinutes,
  onExpire,
  lang,
  compact = false,
}) => {
  const [secondsLeft, setSecondsLeft] = useState<number>(() =>
    Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000))
  );
  const expiredNotifiedRef = useRef<boolean>(false);

  useEffect(() => {
    expiredNotifiedRef.current = false;

    const tick = () => {
      const remaining = Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining <= 0 && !expiredNotifiedRef.current) {
        expiredNotifiedRef.current = true;
        onExpire();
      }
    };

    tick();
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, [expiresAt, onExpire]);

  const totalDurationSeconds = Math.max(1, totalMinutes * 60);
  const pctRemaining = Math.max(
    0,
    Math.min(100, Math.round((secondsLeft / totalDurationSeconds) * 100))
  );
  const isExpired = secondsLeft <= 0;
  const isWarning = !isExpired && secondsLeft <= 60;

  if (compact) {
    return (
      <div
        className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-1.5 font-mono text-base font-bold tabular-nums transition-colors ${
          isExpired
            ? 'border-red-400/50 bg-red-950/65 text-red-200'
            : isWarning
              ? 'border-amber-400/70 bg-amber-950/60 text-amber-300'
              : 'border-emerald-400/40 bg-emerald-950/40 text-emerald-200'
        }`}
        aria-live="polite"
      >
        {isExpired ? (
          <Lock className="h-4 w-4 shrink-0" />
        ) : isWarning ? (
          <AlertTriangle className="h-4 w-4 shrink-0" />
        ) : (
          <Clock className="h-4 w-4 shrink-0" />
        )}
        <span>{formatCountdown(secondsLeft)}</span>
      </div>
    );
  }

  return (
    <div
      className={`rounded-xl border px-3.5 py-2.5 min-w-[200px] transition-colors ${
        isExpired
          ? 'border-red-400/50 bg-red-950/55 text-red-200'
          : isWarning
            ? 'border-amber-400/60 bg-amber-950/50 text-amber-200'
            : 'border-emerald-400/35 bg-emerald-950/35 text-emerald-200'
      }`}
      aria-live="polite"
    >
      <div className="flex items-center justify-between gap-4">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium opacity-90">
          {isExpired ? (
            <>
              <Lock className="h-3.5 w-3.5 shrink-0" />
              {lang === 'hi' ? 'सत्र समाप्त' : 'Session Ended'}
            </>
          ) : isWarning ? (
            <>
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              {lang === 'hi' ? 'समय समाप्त होने वाला है' : 'Expiring Soon'}
            </>
          ) : (
            <>
              <Clock className="h-3.5 w-3.5 shrink-0" />
              {lang === 'hi' ? 'शेष समय' : 'Time Left'}
            </>
          )}
        </span>

        <span className="font-mono text-lg font-bold tabular-nums tracking-tight">
          {formatCountdown(secondsLeft)}
        </span>
      </div>

      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-900/80">
        <div
          className={`h-full transition-all duration-500 ${
            isExpired
              ? 'bg-red-500'
              : isWarning
                ? 'bg-amber-400'
                : 'bg-emerald-400'
          }`}
          style={{ width: `${pctRemaining}%` }}
        />
      </div>
    </div>
  );
};
