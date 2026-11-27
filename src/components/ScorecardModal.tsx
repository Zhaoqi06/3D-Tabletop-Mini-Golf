import { RotateCcw, Trophy, X } from 'lucide-react';
import { COURSE_HOLES, TOTAL_COURSE_PAR } from '../game/courses';
import { formatParDelta } from '../game/storage';
import type { BestRecords } from '../game/types';

interface ScorecardModalProps {
  scores: Array<number | null>;
  currentHoleIdx: number;
  records: BestRecords;
  isRoundSummary: boolean;
  isNewBestRound: boolean;
  onClose: () => void;
  onRestartRound: () => void;
  onJumpToHole: (idx: number) => void;
}

export function ScorecardModal({
  scores,
  currentHoleIdx,
  records,
  isRoundSummary,
  isNewBestRound,
  onClose,
  onRestartRound,
  onJumpToHole,
}: ScorecardModalProps) {
  let completedStrokes = 0;
  let completedPar = 0;
  let roundAces = 0;

  COURSE_HOLES.forEach((h, i) => {
    const s = scores[i];
    if (s !== null) {
      completedStrokes += s;
      completedPar += h.par;
      if (s === 1) roundAces += 1;
    }
  });

  const delta = completedStrokes - completedPar;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#171310]/72">
      <div className="w-full max-w-2xl bg-[#231E1A] text-[#F7F4EE] border border-[#4D4239] rounded-2xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <div className="text-xs text-[#DDA942] font-medium mb-1">
              {isRoundSummary ? '9-Hole Clubhouse Summary' : 'Atelier Nine Scorecard'}
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              {isRoundSummary ? 'Round Complete' : 'Course Scorecard'}
            </h2>
          </div>

          {!isRoundSummary && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close scorecard"
              className="p-2 rounded-lg text-[#BEB5A7] hover:text-[#F7F4EE] hover:bg-[#332C26] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Summary KPI row */}
        <div className="grid grid-cols-3 gap-4 border-y border-[#3B322C] py-4 mb-5">
          <div>
            <div className="text-xs text-[#BEB5A7]">Total Strokes</div>
            <div className="font-mono-num text-2xl font-semibold mt-0.5">
              {completedStrokes > 0 ? completedStrokes : '—'}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#BEB5A7]">Relative to Par</div>
            <div
              className={`font-mono-num text-2xl font-semibold mt-0.5 ${
                completedStrokes === 0
                  ? 'text-[#BEB5A7]'
                  : delta < 0
                    ? 'text-[#67B78A]'
                    : delta === 0
                      ? 'text-[#F7F4EE]'
                      : 'text-[#E38576]'
              }`}
            >
              {completedStrokes > 0 ? formatParDelta(delta) : '—'}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#BEB5A7]">Best 9-Hole Round</div>
            <div className="font-mono-num text-2xl font-semibold text-[#DDA942] mt-0.5 flex items-center gap-2">
              <span>{records.bestRoundTotal ?? '—'}</span>
              {isNewBestRound && isRoundSummary && (
                <Trophy className="w-4 h-4 text-[#DDA942]" />
              )}
            </div>
          </div>
        </div>

        {isRoundSummary && roundAces > 0 && (
          <div className="mb-4 px-4 py-2.5 rounded-lg bg-[#2F2823] border border-[#C89B3C]/60 text-sm text-[#DDA942] font-medium">
            {roundAces} {roundAces === 1 ? 'Hole-in-One' : 'Holes-in-One'} recorded during this round!
          </div>
        )}

        {/* 9-Hole Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#3B322C] text-xs text-[#BEB5A7]">
                <th className="py-2 pr-3 font-medium">Hole</th>
                <th className="py-2 px-2 font-medium">Diorama</th>
                <th className="py-2 px-2 font-medium text-right">Par</th>
                <th className="py-2 px-2 font-medium text-right">Score</th>
                <th className="py-2 pl-2 font-medium text-right">Best</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#332B25]">
              {COURSE_HOLES.map((hole, idx) => {
                const s = scores[idx];
                const best = records.bestHoleScores[hole.id];
                const isCurrent = !isRoundSummary && idx === currentHoleIdx;
                const isAce = s === 1;
                const isUnder = s !== null && s < hole.par;
                const isOver = s !== null && s > hole.par;

                return (
                  <tr
                    key={hole.id}
                    onClick={() => onJumpToHole(idx)}
                    className={`cursor-pointer transition-colors hover:bg-[#2E2722] ${
                      isCurrent ? 'bg-[#2C251F]' : ''
                    }`}
                  >
                    <td className="py-2.5 pr-3 font-mono-num text-[#DDA942] font-semibold">
                      {String(hole.id).padStart(2, '0')}
                    </td>
                    <td className="py-2.5 px-2 text-[#F7F4EE]">
                      <span className="font-medium">{hole.name}</span>
                      <span className="hidden sm:inline text-xs text-[#9D9488] ml-2">
                        · {hole.featureTag}
                      </span>
                    </td>
                    <td className="py-2.5 px-2 font-mono-num text-right text-[#BEB5A7]">
                      {hole.par}
                    </td>
                    <td className="py-2.5 px-2 font-mono-num text-right font-semibold">
                      {s === null ? (
                        <span className="text-[#6F665D]">—</span>
                      ) : (
                        <span
                          className={
                            isAce
                              ? 'text-[#DDA942]'
                              : isUnder
                                ? 'text-[#67B78A]'
                                : isOver
                                  ? 'text-[#E38576]'
                                  : 'text-[#F7F4EE]'
                          }
                        >
                          {s}
                          {isAce ? ' ★' : ''}
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 pl-2 font-mono-num text-right text-[#BEB5A7]">
                      {best ?? '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t border-[#4D4239] font-semibold">
                <td className="pt-3 pr-3 text-xs text-[#BEB5A7]" colSpan={2}>
                  Course Total (Click any hole to jump)
                </td>
                <td className="pt-3 px-2 font-mono-num text-right text-[#F7F4EE]">
                  {TOTAL_COURSE_PAR}
                </td>
                <td className="pt-3 px-2 font-mono-num text-right text-[#DDA942]">
                  {completedStrokes > 0 ? completedStrokes : '—'}
                </td>
                <td className="pt-3 pl-2 font-mono-num text-right text-[#BEB5A7]">
                  {records.bestRoundTotal ?? '—'}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={onRestartRound}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#C89B3C] hover:bg-[#DDA942] text-[#1B1612] text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{isRoundSummary ? 'Play New 9-Hole Round' : 'Restart 9-Hole Round'}</span>
          </button>

          {!isRoundSummary && (
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-lg bg-[#2F2823] hover:bg-[#3A312B] text-[#F7F4EE] border border-[#4D423A] text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              Back to Course
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
