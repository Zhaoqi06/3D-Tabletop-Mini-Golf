import { Grid3X3, Home, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';

interface PauseModalProps {
  muted: boolean;
  onResume: () => void;
  onResetHole: () => void;
  onRestartRound: () => void;
  onOpenHoleSelect: () => void;
  onToggleMute: () => void;
  onReturnToTitle: () => void;
}

export function PauseModal({
  muted,
  onResume,
  onResetHole,
  onRestartRound,
  onOpenHoleSelect,
  onToggleMute,
  onReturnToTitle,
}: PauseModalProps) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#171310]/72">
      <div className="w-full max-w-sm bg-[#231E1A] text-[#F7F4EE] border border-[#4D4239] rounded-2xl p-6 shadow-2xl">
        <div className="text-xs text-[#DDA942] font-medium mb-1">Atelier Nine</div>
        <h2 className="font-display text-2xl font-bold tracking-tight mb-5">Paused</h2>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#C89B3C] hover:bg-[#DDA942] text-[#1B1612] text-sm font-semibold transition-colors cursor-pointer"
          >
            <Play className="w-4 h-4" />
            <span>Resume Game</span>
          </button>

          <button
            type="button"
            onClick={onResetHole}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#2F2823] hover:bg-[#3A312B] text-[#F7F4EE] border border-[#4D423A] text-sm font-medium transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-[#DDA942]" />
            <span>Reset Current Hole</span>
          </button>

          <button
            type="button"
            onClick={onRestartRound}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#2F2823] hover:bg-[#3A312B] text-[#F7F4EE] border border-[#4D423A] text-sm font-medium transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Restart 9-Hole Round</span>
          </button>

          <button
            type="button"
            onClick={onOpenHoleSelect}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#2F2823] hover:bg-[#3A312B] text-[#F7F4EE] border border-[#4D423A] text-sm font-medium transition-colors cursor-pointer"
          >
            <Grid3X3 className="w-4 h-4 text-[#DDA942]" />
            <span>Select Hole</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#2F2823] hover:bg-[#3A312B] text-[#F7F4EE] border border-[#4D423A] text-sm font-medium transition-colors cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-[#DDA942]" />}
            <span>{muted ? 'Sound: Off' : 'Sound: On'}</span>
          </button>

          <div className="h-px bg-[#3B322C] my-1" />

          <button
            type="button"
            onClick={onReturnToTitle}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-[#BEB5A7] hover:text-[#F7F4EE] hover:bg-[#2F2823] text-sm font-medium transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Return to Title</span>
          </button>
        </div>
      </div>
    </div>
  );
}
