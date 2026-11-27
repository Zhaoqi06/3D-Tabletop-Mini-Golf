import type { BestRecords } from './types';

const STORAGE_KEY = 'atelier_nine_records_v1';

const EMPTY_RECORDS: BestRecords = {
  bestHoleScores: {},
  holeInOneIds: [],
  bestRoundTotal: null,
};

export function loadBestRecords(): BestRecords {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...EMPTY_RECORDS, bestHoleScores: {}, holeInOneIds: [] };
    const parsed = JSON.parse(raw) as Partial<BestRecords>;
    const bestHoleScores: Record<number, number> = {};
    if (parsed.bestHoleScores && typeof parsed.bestHoleScores === 'object') {
      for (const [key, val] of Object.entries(parsed.bestHoleScores)) {
        const holeId = Number(key);
        if (Number.isInteger(holeId) && typeof val === 'number' && val > 0) {
          bestHoleScores[holeId] = val;
        }
      }
    }
    const holeInOneIds = Array.isArray(parsed.holeInOneIds)
      ? parsed.holeInOneIds.filter((id): id is number => Number.isInteger(id))
      : [];
    const bestRoundTotal =
      typeof parsed.bestRoundTotal === 'number' && parsed.bestRoundTotal > 0
        ? parsed.bestRoundTotal
        : null;
    return { bestHoleScores, holeInOneIds, bestRoundTotal };
  } catch {
    return { ...EMPTY_RECORDS, bestHoleScores: {}, holeInOneIds: [] };
  }
}

export function saveBestRecords(records: BestRecords): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota or sandbox restrictions
  }
}

export function recordHoleScore(
  current: BestRecords,
  holeId: number,
  strokes: number,
): { records: BestRecords; isNewBest: boolean } {
  const prevBest = current.bestHoleScores[holeId];
  const isNewBest = prevBest === undefined || strokes < prevBest;
  const nextHoleScores = {
    ...current.bestHoleScores,
    [holeId]: isNewBest ? strokes : prevBest,
  };
  const nextAces =
    strokes === 1 && !current.holeInOneIds.includes(holeId)
      ? [...current.holeInOneIds, holeId]
      : current.holeInOneIds;

  const updated: BestRecords = {
    ...current,
    bestHoleScores: nextHoleScores,
    holeInOneIds: nextAces,
  };
  saveBestRecords(updated);
  return { records: updated, isNewBest };
}

export function recordRoundTotal(
  current: BestRecords,
  totalStrokes: number,
): { records: BestRecords; isNewBestRound: boolean } {
  const isNewBestRound =
    current.bestRoundTotal === null || totalStrokes < current.bestRoundTotal;
  const updated: BestRecords = {
    ...current,
    bestRoundTotal: isNewBestRound ? totalStrokes : current.bestRoundTotal,
  };
  saveBestRecords(updated);
  return { records: updated, isNewBestRound };
}

export function getScoreTerm(strokes: number, par: number): {
  label: string;
  tone: 'ace' | 'under' | 'par' | 'over';
} {
  if (strokes === 1) {
    return { label: 'Hole-in-One!', tone: 'ace' };
  }
  const diff = strokes - par;
  if (diff <= -3) return { label: 'Albatross', tone: 'under' };
  if (diff === -2) return { label: 'Eagle', tone: 'under' };
  if (diff === -1) return { label: 'Birdie', tone: 'under' };
  if (diff === 0) return { label: 'Par', tone: 'par' };
  if (diff === 1) return { label: 'Bogey', tone: 'over' };
  if (diff === 2) return { label: 'Double Bogey', tone: 'over' };
  return { label: `+${diff} Over Par`, tone: 'over' };
}

export function formatParDelta(delta: number): string {
  if (delta === 0) return 'E';
  return delta > 0 ? `+${delta}` : `${delta}`;
}
