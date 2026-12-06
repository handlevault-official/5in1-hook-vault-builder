import React from 'react';
import { Scissors, Shuffle } from 'lucide-react';

interface DeskCompanionsProps {
  primaryHookText: string;
  wordCount: number;
  estimatedSeconds: number;
  tightened: boolean;
  onToggleTighten: () => void;
  onFlipAngle: () => void;
  onShufflePreset: () => void;
}

function MochiSvg() {
  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="48" height="48" rx="12" fill="#FEF3C7" />
      <path d="M12 18L16 9L22 15H26L32 9L36 18V31C36 35.4183 32.4183 39 28 39H20C15.5817 39 12 35.4183 12 31V18Z" fill="#FFFBEB" stroke="#92400E" strokeWidth="2" strokeLinejoin="round" />
      <path d="M15 15L17 11L20 14" fill="#F59E0B" />
      <path d="M33 15L31 11L28 14" fill="#F59E0B" />
      <circle cx="19.5" cy="24.5" r="1.8" fill="#1C1917" />
      <circle cx="28.5" cy="24.5" r="1.8" fill="#1C1917" />
      <ellipse cx="24" cy="27.5" rx="2.2" ry="1.5" fill="#451A03" />
      <path d="M21.5 30.5C22.3 31.4 23.3 31.6 24 30.7C24.7 31.6 25.7 31.4 26.5 30.5" stroke="#451A03" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="16.5" cy="27.5" r="2" fill="#FDBA74" fillOpacity="0.65" />
      <circle cx="31.5" cy="27.5" r="2" fill="#FDBA74" fillOpacity="0.65" />
    </svg>
  );
}

function SesameSvg() {
  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="48" height="48" rx="12" fill="#E2E8F0" />
      <path d="M12 19L15 9L21 15H27L33 9L36 19V31C36 35.4183 32.4183 39 28 39H20C15.5817 39 12 35.4183 12 31V19Z" fill="#334155" stroke="#0F172A" strokeWidth="2" strokeLinejoin="round" />
      <path d="M18 29C18 25.6863 20.6863 23 24 23C27.3137 23 30 25.6863 30 29V39H18V29Z" fill="#F8FAFC" />
      <circle cx="19.5" cy="22.5" r="1.8" fill="#F8FAFC" />
      <circle cx="28.5" cy="22.5" r="1.8" fill="#F8FAFC" />
      <ellipse cx="24" cy="26.8" rx="2" ry="1.4" fill="#0F172A" />
      <path d="M21.5 29.8C22.3 30.7 23.3 30.9 24 30C24.7 30.9 25.7 30.7 26.5 29.8" stroke="#0F172A" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export const DeskCompanions: React.FC<DeskCompanionsProps> = ({
  wordCount,
  estimatedSeconds,
  tightened,
  onToggleTighten,
  onFlipAngle,
  onShufflePreset,
}) => {
  const isTight = estimatedSeconds <= 3.5;

  return (
    <section
      aria-label="Mochi and Sesame Desk Companions"
      className="studio-surface rounded-xl p-5"
    >
      <div className="flex items-center justify-between gap-4 pb-3 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
        <h3 className="font-display text-sm font-semibold">
          Desk Companions · Mochi &amp; Sesame
        </h3>
        <span className="font-mono-tabular text-xs" style={{ color: 'var(--text-muted)' }}>
          {wordCount} words · {estimatedSeconds}s read
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
        <div className="flex flex-col justify-between gap-3">
          <div className="flex items-start gap-3">
            <MochiSvg />
            <div className="min-w-0">
              <p className="font-display text-sm font-semibold">Mochi · Pacing Check</p>
              <p className="text-xs leading-relaxed mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                {isTight
                  ? 'Lands inside the 3.5s window cleanly.'
                  : 'Running slightly long for spoken 3s delivery. Trim filler words.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleTighten}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            style={{
              backgroundColor: tightened ? 'var(--accent)' : 'var(--bg-subtle)',
              color: tightened ? 'var(--accent-fg)' : 'var(--text-primary)',
            }}
          >
            <Scissors className="w-3.5 h-3.5" />
            {tightened ? 'Tightened Mode On' : 'Tighten Filler Words'}
          </button>
        </div>

        <div className="flex flex-col justify-between gap-3">
          <div className="flex items-start gap-3">
            <SesameSvg />
            <div className="min-w-0">
              <p className="font-display text-sm font-semibold">Sesame · Angle Twist</p>
              <p className="text-xs leading-relaxed mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                Test a fresh framing angle or load another starter scenario.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onFlipAngle}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <Shuffle className="w-3.5 h-3.5" />
              Flip Angle
            </button>
            <button
              type="button"
              onClick={onShufflePreset}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              Next Preset
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
