import { TOTAL_COURSE_PAR } from '../game/courses';
import { formatParDelta } from '../game/storage';
import type { BestRecords } from '../game/types';

interface TitleOverlayProps {
  records: BestRecords;
  onStartRound: () => void;
  onOpenHoleSelect: () => void;
}

export function TitleOverlay({
  records,
  onStartRound,
  onOpenHoleSelect,
}: TitleOverlayProps) {
  const bestDelta =
    records.bestRoundTotal !== null ? records.bestRoundTotal - TOTAL_COURSE_PAR : null;

  return (
    <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between p-6 sm:p-10">
      {/* Subtle top-left studio mark in calm negative space */}
      <div className="flex items-start justify-between">
        <div className="pointer-events-auto max-w-md bg-[#231E1A]/94 text-[#F7F4EE] border border-[#433932] rounded-xl px-7 py-6 shadow-xl">
          {/* Bespoke inline SVG Title Lockup */}
          <svg
            viewBox="0 0 340 82"
            className="w-64 sm:w-72 h-auto mb-3"
            role="img"
            aria-label="Atelier Nine — Tabletop Mini-Golf"
          >
            {/* Architectural drafting compass & flag emblem */}
            <g transform="translate(4, 6)">
              <circle
                cx="26"
                cy="32"
                r="23"
                fill="none"
                stroke="#C89B3C"
                strokeWidth="1.5"
                strokeDasharray="3 3"
              />
              <circle cx="26" cy="32" r="17" fill="#2F2823" stroke="#C89B3C" strokeWidth="1.25" />
              {/* Flagstick */}
              <line x1="24" y1="44" x2="24" y2="18" stroke="#F7F4EE" strokeWidth="2" strokeLinecap="round" />
              <polygon points="25,18 40,23.5 25,29" fill="#C94A38" />
              {/* Cup lip */}
              <ellipse cx="24" cy="45" rx="7" ry="2.6" fill="#C89B3C" />
            </g>

            {/* Wordmark */}
            <text
              x="68"
              y="38"
              fill="#F7F4EE"
              fontFamily="Fraunces, Georgia, serif"
              fontWeight="700"
              fontSize="33"
              letterSpacing="-0.5"
            >
              Atelier Nine
            </text>
            <line x1="68" y1="49" x2="294" y2="49" stroke="#C89B3C" strokeOpacity="0.45" strokeWidth="1" />
            <text
              x="68"
              y="66"
              fill="#BEB5A7"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontWeight="500"
              fontSize="12.5"
              letterSpacing="1.6"
            >
              TABLETOP MINI-GOLF DIORAMAS
            </text>
          </svg>

          <p className="text-sm leading-relaxed text-[#D8D0C5] mb-5">
            Nine handcrafted architectural wood-and-felt courses featuring inclined ramps,
            sliding brass bumpers, rotating windmills, and tactile slingshot putting.
          </p>

          {/* Clean unboxed metadata strip */}
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#BEB5A7] mb-6 font-mono-num">
            <span>9 Holes</span>
            <span aria-hidden="true">·</span>
            <span>Par {TOTAL_COURSE_PAR}</span>
            {records.bestRoundTotal !== null && bestDelta !== null && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#DDA942]">
                  Best Round {records.bestRoundTotal} ({formatParDelta(bestDelta)})
                </span>
              </>
            )}
            {records.holeInOneIds.length > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#DDA942]">
                  {records.holeInOneIds.length}{' '}
                  {records.holeInOneIds.length === 1 ? 'Ace' : 'Aces'}
                </span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onStartRound}
              className="px-5 py-2.5 rounded-lg bg-[#C89B3C] hover:bg-[#DDA942] active:translate-y-px text-[#1B1612] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DDA942]"
            >
              Play 9-Hole Round
            </button>
            <button
              type="button"
              onClick={onOpenHoleSelect}
              className="px-4 py-2.5 rounded-lg bg-[#2F2823] hover:bg-[#3A312B] text-[#F7F4EE] border border-[#4D423A] text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C89B3C]"
            >
              Select Hole
            </button>
          </div>
        </div>
      </div>

      {/* Single flat bottom control-hint line */}
      <div className="flex justify-center">
        <div className="bg-[#231E1A]/90 text-[#D8D0C5] border border-[#433932] rounded-lg px-4 py-2 text-xs tracking-wide whitespace-nowrap">
          Drag Ball to Putt · Drag Table to Orbit · Scroll Zoom · R Reset · Enter Start
        </div>
      </div>
    </div>
  );
}
