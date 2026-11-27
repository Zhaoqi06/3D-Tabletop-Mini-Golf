import {
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Compass,
  Eye,
  Grid3X3,
  Pause,
  RotateCcw,
  Target,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { formatParDelta } from '../game/storage';
import type { AimHudState, CameraPreset, HoleDefinition, PlayMode } from '../game/types';

interface HudOverlayProps {
  hole: HoleDefinition;
  playMode: PlayMode;
  strokes: number;
  roundTotalStrokes: number;
  roundParDelta: number;
  aim: AimHudState;
  isBallMoving: boolean;
  muted: boolean;
  dockOpen: boolean;
  toastMessage: string | null;
  onToggleDock: () => void;
  onCameraPreset: (preset: CameraPreset) => void;
  onResetHole: () => void;
  onOpenScorecard: () => void;
  onOpenHoleSelect: () => void;
  onToggleMute: () => void;
  onOpenPause: () => void;
}

export function HudOverlay({
  hole,
  playMode,
  strokes,
  roundTotalStrokes,
  roundParDelta,
  aim,
  isBallMoving,
  muted,
  dockOpen,
  toastMessage,
  onToggleDock,
  onCameraPreset,
  onResetHole,
  onOpenScorecard,
  onOpenHoleSelect,
  onToggleMute,
  onOpenPause,
}: HudOverlayProps) {
  const powerPct = Math.round(aim.power * 100);
  const powerBarColor =
    aim.cancelled || powerPct < 3
      ? 'bg-[#8E8578]'
      : powerPct < 60
        ? 'bg-[#4E9F74]'
        : powerPct < 85
          ? 'bg-[#DDA942]'
          : 'bg-[#C94A38]';

  return (
    <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between p-4 sm:p-5">
      {/* Top Perimeter Bar */}
      <div className="flex items-start justify-between gap-4">
        {/* Top-Left Hole & Par Readout (unboxed typographic hierarchy inside clean solid walnut bar) */}
        <div className="pointer-events-auto bg-[#231E1A]/94 text-[#F7F4EE] border border-[#433932] rounded-xl px-4 py-3 shadow-lg">
          <div className="flex items-baseline gap-2.5">
            <span className="font-mono-num text-xs font-semibold text-[#DDA942]">
              {String(hole.id).padStart(2, '0')} / 09
            </span>
            <h1 className="font-display text-base sm:text-lg font-semibold leading-tight tracking-tight text-[#F7F4EE]">
              {hole.name}
            </h1>
          </div>

          <div className="mt-1.5 flex items-center gap-2 text-xs text-[#BEB5A7] font-mono-num">
            <span>Par {hole.par}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#F7F4EE] font-semibold">Stroke {strokes}</span>
            {playMode === 'round' ? (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  Round {roundTotalStrokes + strokes} ({formatParDelta(roundParDelta)})
                </span>
              </>
            ) : (
              <>
                <span aria-hidden="true">·</span>
                <span>Free Play</span>
              </>
            )}
          </div>
        </div>

        {/* Top-Right Compact Utility Actions */}
        <div className="pointer-events-auto flex items-center gap-2 bg-[#231E1A]/94 text-[#F7F4EE] border border-[#433932] rounded-xl p-1.5 shadow-lg">
          <button
            type="button"
            onClick={onOpenScorecard}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-[#E9E4DA] hover:bg-[#332C26] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C89B3C]"
          >
            <ClipboardList className="w-3.5 h-3.5 text-[#DDA942]" />
            <span className="hidden sm:inline">Scorecard</span>
          </button>

          <button
            type="button"
            onClick={onOpenHoleSelect}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-[#E9E4DA] hover:bg-[#332C26] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C89B3C]"
          >
            <Grid3X3 className="w-3.5 h-3.5 text-[#DDA942]" />
            <span className="hidden sm:inline">Holes</span>
          </button>

          <div className="w-px h-5 bg-[#433932]" aria-hidden="true" />

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute sound' : 'Mute sound'}
            title={muted ? 'Unmute sound (M)' : 'Mute sound (M)'}
            className="p-2 rounded-lg text-[#E9E4DA] hover:bg-[#332C26] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C89B3C]"
          >
            {muted ? <VolumeX className="w-4 h-4 text-[#BEB5A7]" /> : <Volume2 className="w-4 h-4 text-[#DDA942]" />}
          </button>

          <button
            type="button"
            onClick={onOpenPause}
            aria-label="Pause game"
            title="Pause (Esc)"
            className="p-2 rounded-lg text-[#E9E4DA] hover:bg-[#332C26] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C89B3C]"
          >
            <Pause className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Transient Event Toast (OOB / Ace / Hole Notice) */}
      <div className="flex flex-col items-center gap-2 pointer-events-none">
        {toastMessage && (
          <div className="bg-[#231E1A]/95 text-[#F7F4EE] border border-[#C89B3C] rounded-lg px-4 py-2 text-sm font-medium shadow-lg">
            {toastMessage}
          </div>
        )}
      </div>

      {/* Bottom Center: Live Power Readout + Collapsible Tabletop Control Dock */}
      <div className="flex flex-col items-center gap-2">
        {/* Live Slingshot Aim Power Strip (shown only while actively pulling back) */}
        {aim.isAiming && (
          <div className="bg-[#231E1A]/95 text-[#F7F4EE] border border-[#433932] rounded-xl px-4 py-2.5 shadow-lg min-w-[240px]">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-[#BEB5A7]">
                {aim.cancelled ? 'Cancel Shot' : 'Putt Power'}
              </span>
              <span className="font-mono-num font-semibold text-[#F7F4EE]">
                {aim.cancelled ? '0%' : `${powerPct}%`}
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-[#3A312A] overflow-hidden">
              <div
                className={`h-full transition-transform duration-75 origin-left ${powerBarColor}`}
                style={{ transform: `scaleX(${aim.cancelled ? 0 : aim.power})` }}
              />
            </div>
          </div>
        )}

        {/* Subtle ready prompt on stroke 0 before first drag */}
        {!aim.isAiming && !isBallMoving && strokes === 0 && (
          <div className="bg-[#231E1A]/88 text-[#D8D0C5] border border-[#433932] rounded-lg px-3.5 py-1.5 text-xs">
            Drag from the ball to aim and putt · Drag table to orbit
          </div>
        )}

        {/* Collapsible Control Dock */}
        <div className="pointer-events-auto flex flex-col items-center">
          <button
            type="button"
            onClick={onToggleDock}
            className="flex items-center gap-1 px-3 py-1 rounded-t-lg bg-[#231E1A]/94 text-[#BEB5A7] hover:text-[#F7F4EE] border border-b-0 border-[#433932] text-[11px] font-medium transition-colors cursor-pointer"
            title="Toggle Controls (H)"
          >
            {dockOpen ? (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span>Hide Controls</span>
              </>
            ) : (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>Show Controls</span>
              </>
            )}
          </button>

          <div
            className={`hud-ease transition-all duration-200 overflow-hidden ${
              dockOpen
                ? 'opacity-100 translate-y-0 max-h-24'
                : 'opacity-0 translate-y-4 max-h-0 pointer-events-none'
            }`}
          >
            <div className="flex flex-wrap items-center justify-center gap-1.5 bg-[#231E1A]/95 text-[#F7F4EE] border border-[#433932] rounded-xl px-2.5 py-2 shadow-xl">
              <button
                type="button"
                onClick={() => onCameraPreset('ball')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#E9E4DA] hover:bg-[#332C26] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                title="Focus behind ball (1)"
              >
                <Target className="w-3.5 h-3.5 text-[#DDA942]" />
                <span>Ball View</span>
              </button>

              <button
                type="button"
                onClick={() => onCameraPreset('overview')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#E9E4DA] hover:bg-[#332C26] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                title="Diorama overview (2)"
              >
                <Eye className="w-3.5 h-3.5 text-[#DDA942]" />
                <span>Overview</span>
              </button>

              <button
                type="button"
                onClick={() => onCameraPreset('top')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#E9E4DA] hover:bg-[#332C26] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                title="Architectural plan view (3)"
              >
                <Compass className="w-3.5 h-3.5 text-[#DDA942]" />
                <span>Top Plan</span>
              </button>

              <div className="w-px h-5 bg-[#433932] mx-0.5" aria-hidden="true" />

              <button
                type="button"
                onClick={onResetHole}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#E9E4DA] hover:bg-[#332C26] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                title="Reset current hole (R)"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#C94A38]" />
                <span>Reset Hole</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
