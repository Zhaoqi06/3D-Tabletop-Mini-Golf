import { ArrowRight, ClipboardList, RotateCcw, Sparkles } from 'lucide-react';
import { formatParDelta, getScoreTerm } from '../game/storage';
import type { HoleDefinition, PlayMode } from '../game/types';

interface HoleCompleteModalProps {
  hole: HoleDefinition;
  strokes: number;
  isNewBest: boolean;
  playMode: PlayMode;
  isFinalHole: boolean;
  onNextHole: () => void;
  onReplayHole: () => void;
  onOpenScorecard: () => void;
}

export function HoleCompleteModal({
  hole,
  strokes,
  isNewBest,
  playMode,
  isFinalHole,
  onNextHole,
  onReplayHole,
  onOpenScorecard,
}: HoleCompleteModalProps) {
  const term = getScoreTerm(strokes, hole.par);
  const diff = strokes - hole.par;

  const accentText =
    term.tone === 'ace'
      ? 'text-[#DDA942]'
      : term.tone === 'under'
        ? 'text-[#67B78A]'
        : term.tone === 'par'
          ? 'text-[#F7F4EE]'
          : 'text-[#E38576]';

  return (
    <div className="fixed inset-0 z-30 pointer-events-none flex items-end sm:items-center justify-center p-5">
      <div className="pointer-events-auto w-full max-w-md bg-[#231E1A]/96 text-[#F7F4EE] border border-[#4D4239] rounded-2xl p-6 shadow-2xl">
        <div className="flex items-center justify-between text-xs text-[#BEB5A7] font-mono-num mb-2">
          <span>
            Hole {String(hole.id).padStart(2, '0')} · {hole.name}
          </span>
          {isNewBest && (
            <span className="text-[#DDA942] font-semibold">New Personal Best</span>
          )}
        </div>

        <div className="flex items-center gap-2.5 mb-4">
          {term.tone === 'ace' && <Sparkles className="w-6 h-6 text-[#DDA942] shrink-0" />}
          <h2 className={`font-display text-3xl font-bold tracking-tight ${accentText}`}>
            {term.label}
          </h2>
        </div>

        {/* Clean tabular metric strip */}
        <div className="grid grid-cols-3 gap-3 border-y border-[#3B322C] py-3.5 mb-5">
          <div>
            <div className="text-[11px] text-[#BEB5A7]">Strokes</div>
            <div className="font-mono-num text-xl font-semibold text-[#F7F4EE] mt-0.5">
              {strokes}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[#BEB5A7]">Par</div>
            <div className="font-mono-num text-xl font-semibold text-[#F7F4EE] mt-0.5">
              {hole.par}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[#BEB5A7]">Relative</div>
            <div className={`font-mono-num text-xl font-semibold mt-0.5 ${accentText}`}>
              {formatParDelta(diff)}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onNextHole}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#C89B3C] hover:bg-[#DDA942] text-[#1B1612] text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <span>
              {playMode === 'round' && isFinalHole
                ? 'View Final Summary'
                : isFinalHole
                  ? 'Hole 01'
                  : `Next: Hole ${String(hole.id + 1).padStart(2, '0')}`}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onReplayHole}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-[#2F2823] hover:bg-[#3A312B] text-[#F7F4EE] border border-[#4D423A] text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Replay</span>
          </button>

          <button
            type="button"
            onClick={onOpenScorecard}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-[#2F2823] hover:bg-[#3A312B] text-[#F7F4EE] border border-[#4D423A] text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
          >
            <ClipboardList className="w-3.5 h-3.5 text-[#DDA942]" />
            <span>Card</span>
          </button>
        </div>
      </div>
    </div>
  );
}
