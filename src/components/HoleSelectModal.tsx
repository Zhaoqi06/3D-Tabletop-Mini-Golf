import { Sparkles, X } from 'lucide-react';
import { COURSE_HOLES } from '../game/courses';
import type { BestRecords } from '../game/types';

interface HoleSelectModalProps {
  currentHoleIdx: number;
  records: BestRecords;
  onSelectHole: (idx: number) => void;
  onStartFullRound: () => void;
  onClose: () => void;
}

export function HoleSelectModal({
  currentHoleIdx,
  records,
  onSelectHole,
  onStartFullRound,
  onClose,
}: HoleSelectModalProps) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#171310]/72">
      <div className="w-full max-w-3xl bg-[#231E1A] text-[#F7F4EE] border border-[#4D4239] rounded-2xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <div className="text-xs text-[#DDA942] font-medium mb-1">
              Free Hole Select
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Choose a Diorama
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close hole selector"
            className="p-2 rounded-lg text-[#BEB5A7] hover:text-[#F7F4EE] hover:bg-[#332C26] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {COURSE_HOLES.map((hole, idx) => {
            const best = records.bestHoleScores[hole.id];
            const hasAce = records.holeInOneIds.includes(hole.id);
            const isSelected = idx === currentHoleIdx;

            return (
              <button
                key={hole.id}
                type="button"
                onClick={() => onSelectHole(idx)}
                className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#332B24] border-[#C89B3C]'
                    : 'bg-[#2A241F] border-[#3F3630] hover:border-[#8D6F34] hover:bg-[#312A24]'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-mono-num mb-1.5">
                  <span className="text-[#DDA942] font-semibold">
                    Hole {String(hole.id).padStart(2, '0')}
                  </span>
                  <span className="text-[#BEB5A7]">Par {hole.par}</span>
                </div>

                <div className="font-display text-base font-semibold text-[#F7F4EE] leading-snug">
                  {hole.name}
                </div>

                <div className="text-xs text-[#B6ACA0] mt-1 leading-relaxed">
                  {hole.featureTag}
                </div>

                <div className="mt-3 pt-2.5 border-t border-[#3B322C] flex items-center justify-between text-xs font-mono-num text-[#BEB5A7]">
                  <span>Best: {best ?? '—'}</span>
                  {hasAce && (
                    <span className="flex items-center gap-1 text-[#DDA942] font-medium">
                      <Sparkles className="w-3 h-3" />
                      <span>Ace</span>
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex items-center justify-between gap-3 pt-4 border-t border-[#3B322C]">
          <button
            type="button"
            onClick={onStartFullRound}
            className="px-4 py-2.5 rounded-lg bg-[#C89B3C] hover:bg-[#DDA942] text-[#1B1612] text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            Play Full 9-Hole Round
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-lg bg-[#2F2823] hover:bg-[#3A312B] text-[#F7F4EE] border border-[#4D423A] text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
