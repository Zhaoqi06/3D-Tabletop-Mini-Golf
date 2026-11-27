/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { HoleCompleteModal } from './components/HoleCompleteModal';
import { HoleSelectModal } from './components/HoleSelectModal';
import { HudOverlay } from './components/HudOverlay';
import { PauseModal } from './components/PauseModal';
import { ScorecardModal } from './components/ScorecardModal';
import { TitleOverlay } from './components/TitleOverlay';
import { GolfAudioEngine } from './game/audio';
import { COURSE_HOLES } from './game/courses';
import { GolfEngine } from './game/GolfEngine';
import {
  getScoreTerm,
  loadBestRecords,
  recordHoleScore,
  recordRoundTotal,
} from './game/storage';
import type {
  AimHudState,
  BestRecords,
  CameraPreset,
  GameScreen,
  ModalView,
  PlayMode,
} from './game/types';

function emptyScoreArray(): Array<number | null> {
  return Array.from({ length: COURSE_HOLES.length }, () => null);
}

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<GolfEngine | null>(null);
  const audioRef = useRef<GolfAudioEngine | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [screen, setScreen] = useState<GameScreen>('title');
  const [playMode, setPlayMode] = useState<PlayMode>('round');
  const [modal, setModal] = useState<ModalView>('none');
  const [currentHoleIdx, setCurrentHoleIdx] = useState(0);
  const [strokes, setStrokes] = useState(0);
  const [scores, setScores] = useState<Array<number | null>>(emptyScoreArray);
  const [isBallMoving, setIsBallMoving] = useState(false);
  const [aim, setAim] = useState<AimHudState>({
    isAiming: false,
    power: 0,
    cancelled: false,
  });
  const [muted, setMuted] = useState(false);
  const [dockOpen, setDockOpen] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [records, setRecords] = useState<BestRecords>(() => loadBestRecords());
  const [lastHoleNewBest, setLastHoleNewBest] = useState(false);
  const [lastRoundNewBest, setLastRoundNewBest] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  // Refs synced with React state for stable engine callbacks
  const holeIdxRef = useRef(currentHoleIdx);
  const playModeRef = useRef(playMode);
  const scoresRef = useRef(scores);
  const recordsRef = useRef(records);
  holeIdxRef.current = currentHoleIdx;
  playModeRef.current = playMode;
  scoresRef.current = scores;
  recordsRef.current = records;

  const showToast = useCallback((msg: string, durationMs = 2200) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, durationMs);
  }, []);

  // Initialize isolated Three.js engine once on mount
  useEffect(() => {
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    const audio = new GolfAudioEngine();
    audioRef.current = audio;

    const engine = new GolfEngine(mountEl, audio, {
      onStroke: (nextStrokes) => {
        setStrokes(nextStrokes);
      },
      onBallStateChange: (moving) => {
        setIsBallMoving(moving);
      },
      onAimChange: (nextAim) => {
        setAim(nextAim);
      },
      onOutOfBounds: (nextStrokes) => {
        setStrokes(nextStrokes);
        showToast('Out of Bounds · +1 Penalty Stroke');
      },
      onHoleSunk: (finalStrokes, isHoleInOne) => {
        const idx = holeIdxRef.current;
        const hole = COURSE_HOLES[idx];

        const nextScores = [...scoresRef.current];
        nextScores[idx] = finalStrokes;
        setScores(nextScores);

        const { records: updatedRecs, isNewBest } = recordHoleScore(
          recordsRef.current,
          hole.id,
          finalStrokes,
        );
        setRecords(updatedRecs);
        setLastHoleNewBest(isNewBest);

        if (isHoleInOne) {
          showToast('Hole-in-One!', 3200);
        } else {
          const term = getScoreTerm(finalStrokes, hole.par);
          showToast(`${term.label} · ${finalStrokes} ${finalStrokes === 1 ? 'Stroke' : 'Strokes'}`, 2200);
        }

        // Brief beat to admire the cup drop & particle burst before showing summary card
        window.setTimeout(() => {
          setScreen('holeComplete');
        }, isHoleInOne ? 1050 : 680);
      },
      onWebGLContextLost: (lost) => {
        setContextLost(lost);
      },
    });

    engineRef.current = engine;

    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      engine.dispose();
      audio.dispose();
      engineRef.current = null;
      audioRef.current = null;
    };
  }, [showToast]);

  // Sync pause state with engine whenever Pause / Modal opens
  useEffect(() => {
    const shouldPause = modal === 'pause';
    engineRef.current?.setPaused(shouldPause);
  }, [modal]);

  const startNineHoleRound = useCallback(() => {
    audioRef.current?.unlock();
    audioRef.current?.playUiClick();
    setPlayMode('round');
    setScores(emptyScoreArray());
    setCurrentHoleIdx(0);
    setStrokes(0);
    setLastHoleNewBest(false);
    setLastRoundNewBest(false);
    setModal('none');
    setScreen('playing');
    engineRef.current?.setTitleMode(false);
    engineRef.current?.loadHole(0, false);
  }, []);

  const jumpToHoleFreePlay = useCallback((idx: number) => {
    audioRef.current?.unlock();
    audioRef.current?.playUiClick();
    setPlayMode('freePlay');
    setCurrentHoleIdx(idx);
    setStrokes(0);
    setLastHoleNewBest(false);
    setModal('none');
    setScreen('playing');
    engineRef.current?.setTitleMode(false);
    engineRef.current?.loadHole(idx, false);
  }, []);

  const handleResetHole = useCallback(() => {
    audioRef.current?.playUiClick();
    setModal('none');
    setScreen('playing');
    setStrokes(0);
    engineRef.current?.resetCurrentHole();
  }, []);

  const handleNextHole = useCallback(() => {
    audioRef.current?.playUiClick();
    const isFinal = currentHoleIdx >= COURSE_HOLES.length - 1;

    if (playMode === 'round' && isFinal) {
      const totalStrokes = scores.reduce<number>((sum, s) => sum + (s ?? 0), 0);
      const { records: updated, isNewBestRound } = recordRoundTotal(
        recordsRef.current,
        totalStrokes,
      );
      setRecords(updated);
      setLastRoundNewBest(isNewBestRound);
      setScreen('roundComplete');
      return;
    }

    const nextIdx = isFinal ? 0 : currentHoleIdx + 1;
    setCurrentHoleIdx(nextIdx);
    setStrokes(0);
    setLastHoleNewBest(false);
    setScreen('playing');
    engineRef.current?.loadHole(nextIdx, false);
  }, [currentHoleIdx, playMode, scores]);

  const handleCameraPreset = useCallback((preset: CameraPreset) => {
    audioRef.current?.playUiClick();
    engineRef.current?.setCameraPreset(preset);
  }, []);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      audioRef.current?.setMuted(next);
      if (!next) {
        audioRef.current?.unlock();
        audioRef.current?.playUiClick();
      }
      return next;
    });
  }, []);

  const handleReturnToTitle = useCallback(() => {
    audioRef.current?.playUiClick();
    setModal('none');
    setScreen('title');
    setCurrentHoleIdx(0);
    engineRef.current?.loadHole(0, true);
    engineRef.current?.setTitleMode(true);
  }, []);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;

      if (e.code === 'Escape') {
        if (engineRef.current?.getIsAiming()) {
          engineRef.current.cancelAim();
          return;
        }
        if (modal !== 'none') {
          setModal('none');
          return;
        }
        if (screen === 'playing') {
          setModal('pause');
        }
        return;
      }

      if (modal !== 'none') return;

      if (screen === 'title' && (e.code === 'Enter' || e.code === 'Space')) {
        e.preventDefault();
        startNineHoleRound();
        return;
      }

      if (screen === 'holeComplete' && (e.code === 'Enter' || e.code === 'Space')) {
        e.preventDefault();
        handleNextHole();
        return;
      }

      if (screen === 'playing') {
        if (e.code === 'KeyR') {
          handleResetHole();
        } else if (e.code === 'Digit1') {
          handleCameraPreset('ball');
        } else if (e.code === 'Digit2') {
          handleCameraPreset('overview');
        } else if (e.code === 'Digit3') {
          handleCameraPreset('top');
        } else if (e.code === 'KeyM') {
          handleToggleMute();
        } else if (e.code === 'KeyH') {
          setDockOpen((open) => !open);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    screen,
    modal,
    startNineHoleRound,
    handleNextHole,
    handleResetHole,
    handleCameraPreset,
    handleToggleMute,
  ]);

  const currentHole = COURSE_HOLES[currentHoleIdx];

  const { roundTotalStrokes, roundParDelta } = useMemo(() => {
    let completedStrokes = 0;
    let completedPar = 0;
    COURSE_HOLES.forEach((h, i) => {
      if (i !== currentHoleIdx && scores[i] !== null) {
        completedStrokes += scores[i]!;
        completedPar += h.par;
      }
    });
    const currentCompleted = scores[currentHoleIdx];
    const effectiveDelta =
      currentCompleted !== null
        ? completedStrokes + currentCompleted - (completedPar + currentHole.par)
        : completedStrokes - completedPar;
    return {
      roundTotalStrokes: completedStrokes,
      roundParDelta: effectiveDelta,
    };
  }, [scores, currentHoleIdx, currentHole.par]);

  return (
    <main className="relative w-full h-full overflow-hidden bg-[#E9E4DA]">
      {/* Isolated WebGL Mount Container — zero React children inside */}
      <div
        ref={canvasMountRef}
        className="fixed inset-0 w-full h-full"
        aria-label="Atelier Nine 3D Tabletop Mini-Golf Viewport"
      />

      {/* Graceful WebGL Context Loss Fallback */}
      {contextLost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#231E1A] text-[#F7F4EE] p-6">
          <div className="max-w-sm text-center">
            <h2 className="font-display text-2xl font-bold mb-2">
              Graphics Context Restoring
            </h2>
            <p className="text-sm text-[#BEB5A7]">
              The 3D tabletop renderer paused briefly. Please wait a moment or reload to continue.
            </p>
          </div>
        </div>
      )}

      {/* Title Screen Shell */}
      {screen === 'title' && (
        <TitleOverlay
          records={records}
          onStartRound={startNineHoleRound}
          onOpenHoleSelect={() => {
            audioRef.current?.unlock();
            audioRef.current?.playUiClick();
            setModal('holeSelect');
          }}
        />
      )}

      {/* Active Gameplay Low-Occlusion HUD */}
      {(screen === 'playing' || screen === 'holeComplete') && (
        <HudOverlay
          hole={currentHole}
          playMode={playMode}
          strokes={strokes}
          roundTotalStrokes={roundTotalStrokes}
          roundParDelta={roundParDelta}
          aim={aim}
          isBallMoving={isBallMoving}
          muted={muted}
          dockOpen={dockOpen}
          toastMessage={toastMessage}
          onToggleDock={() => setDockOpen((o) => !o)}
          onCameraPreset={handleCameraPreset}
          onResetHole={handleResetHole}
          onOpenScorecard={() => {
            audioRef.current?.playUiClick();
            setModal('scorecard');
          }}
          onOpenHoleSelect={() => {
            audioRef.current?.playUiClick();
            setModal('holeSelect');
          }}
          onToggleMute={handleToggleMute}
          onOpenPause={() => {
            audioRef.current?.playUiClick();
            setModal('pause');
          }}
        />
      )}

      {/* Hole Complete Celebration Card */}
      {screen === 'holeComplete' && modal === 'none' && (
        <HoleCompleteModal
          hole={currentHole}
          strokes={strokes}
          isNewBest={lastHoleNewBest}
          playMode={playMode}
          isFinalHole={currentHoleIdx === COURSE_HOLES.length - 1}
          onNextHole={handleNextHole}
          onReplayHole={handleResetHole}
          onOpenScorecard={() => {
            audioRef.current?.playUiClick();
            setModal('scorecard');
          }}
        />
      )}

      {/* Scorecard & Round Complete Summary Modal */}
      {(modal === 'scorecard' || screen === 'roundComplete') && (
        <ScorecardModal
          scores={scores}
          currentHoleIdx={currentHoleIdx}
          records={records}
          isRoundSummary={screen === 'roundComplete'}
          isNewBestRound={lastRoundNewBest}
          onClose={() => setModal('none')}
          onRestartRound={startNineHoleRound}
          onJumpToHole={jumpToHoleFreePlay}
        />
      )}

      {/* 9-Hole Diorama Selector Modal */}
      {modal === 'holeSelect' && (
        <HoleSelectModal
          currentHoleIdx={currentHoleIdx}
          records={records}
          onSelectHole={jumpToHoleFreePlay}
          onStartFullRound={startNineHoleRound}
          onClose={() => setModal('none')}
        />
      )}

      {/* Pause Modal */}
      {modal === 'pause' && (
        <PauseModal
          muted={muted}
          onResume={() => {
            audioRef.current?.playUiClick();
            setModal('none');
          }}
          onResetHole={handleResetHole}
          onRestartRound={startNineHoleRound}
          onOpenHoleSelect={() => {
            audioRef.current?.playUiClick();
            setModal('holeSelect');
          }}
          onToggleMute={handleToggleMute}
          onReturnToTitle={handleReturnToTitle}
        />
      )}
    </main>
  );
}
