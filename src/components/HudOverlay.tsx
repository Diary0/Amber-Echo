import React from 'react';
import {
  Clock,
  Diamond,
  Grid2x2,
  Maximize,
  Minimize,
  Pause,
  RotateCcw,
  Skull,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { formatTimeMs } from '../game/engine';
import { HudSnapshot } from '../game/types';

interface HudOverlayProps {
  hud: HudSnapshot;
  muted: boolean;
  isFullscreen: boolean;
  onPause: () => void;
  onRestart: () => void;
  onOpenLevels: () => void;
  onToggleFullscreen: () => void;
  onToggleMute: () => void;
}

export const HudOverlay: React.FC<HudOverlayProps> = ({
  hud,
  muted,
  isFullscreen,
  onPause,
  onRestart,
  onOpenLevels,
  onToggleFullscreen,
  onToggleMute,
}) => {
  return (
    <header className="pointer-events-none fixed top-0 left-0 right-0 z-30 flex items-center justify-between gap-2 sm:gap-4 bg-gradient-to-b from-[#07080C]/88 via-[#07080C]/42 to-transparent safe-top safe-x pb-3">
      {/* Left: Clean unboxed level number & title */}
      <div className="flex min-w-0 items-baseline gap-2">
        <span className="font-display text-xs font-semibold tracking-widest text-[#FFAA2B] tabular-nums shrink-0">
          {String(hud.levelIndex + 1).padStart(2, '0')}/{String(hud.totalLevels).padStart(2, '0')}
        </span>
        <span className="text-xs text-[#64748B]" aria-hidden="true">
          ·
        </span>
        <h1 className="font-display truncate text-xs sm:text-sm md:text-base font-semibold tracking-wide text-[#E8EEF9]">
          {hud.levelName}
        </h1>
      </div>

      {/* Right: Live Run Stats (Timer, Deaths, Shards) + Ergonomic Icon Buttons (>=44px touch targets) */}
      <div className="pointer-events-auto flex items-center gap-0.5 sm:gap-1 shrink-0">
        {/* Clean unboxed run metrics */}
        <div className="mr-1.5 sm:mr-2.5 flex items-center gap-2.5 sm:gap-3.5 text-xs sm:text-sm font-medium tabular-nums">
          {/* Live Level Timer */}
          <div
            className="flex items-center gap-1 text-[#D8E5FA] font-mono"
            aria-label={`Current run time ${formatTimeMs(hud.elapsedTimeMs)}`}
          >
            <Clock className="h-3.5 w-3.5 text-[#7CE8FF]/80 shrink-0" strokeWidth={2} />
            <span className="w-[62px] sm:w-[70px] text-left">{formatTimeMs(hud.elapsedTimeMs)}</span>
          </div>

          {/* Live Run Deaths */}
          <div
            className="flex items-center gap-1 text-[#CBD5E1]"
            aria-label={`Current run deaths: ${hud.deaths}`}
          >
            <Skull
              className={`h-3.5 w-3.5 shrink-0 ${hud.deaths > 0 ? 'text-[#FF8FA3]' : 'text-[#7E90AE]'}`}
              strokeWidth={2}
            />
            <span>{hud.deaths}</span>
          </div>

          {/* Memory Shards */}
          <div
            className="flex items-center gap-1 text-[#E6FBFF]"
            aria-label={`Memory Shards collected: ${hud.shardsCollected} of ${hud.totalShards}`}
          >
            <Diamond className="h-3.5 w-3.5 fill-[#7CE8FF]/40 text-[#7CE8FF] shrink-0" strokeWidth={2} />
            <span>
              {hud.shardsCollected}/{hud.totalShards}
            </span>
          </div>
        </div>

        {/* Pause Button */}
        <button
          type="button"
          onClick={onPause}
          aria-label="Pause game"
          title="Pause (Esc / P)"
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#24304A]/80 bg-[#111828]/70 text-[#E6FBFF] transition-colors hover:border-[#7CE8FF]/55 hover:bg-[#182238] active:scale-95"
        >
          <Pause className="h-[17px] w-[17px] fill-current" strokeWidth={2} />
        </button>

        {/* Restart Run */}
        <button
          type="button"
          onClick={onRestart}
          aria-label="Restart level"
          title="Restart (R)"
          className="flex min-h-[44px] min-w-[40px] sm:min-w-[44px] items-center justify-center rounded-xl text-[#B9C8E2] transition-colors hover:bg-[#1A2235]/80 hover:text-[#E6FBFF] active:scale-95"
        >
          <RotateCcw className="h-[17px] w-[17px]" strokeWidth={2} />
        </button>

        {/* Level Select */}
        <button
          type="button"
          onClick={onOpenLevels}
          aria-label="Level select"
          title="Level Select"
          className="flex min-h-[44px] min-w-[40px] sm:min-w-[44px] items-center justify-center rounded-xl text-[#B9C8E2] transition-colors hover:bg-[#1A2235]/80 hover:text-[#E6FBFF] active:scale-95"
        >
          <Grid2x2 className="h-[17px] w-[17px]" strokeWidth={2} />
        </button>

        {/* Fullscreen */}
        <button
          type="button"
          onClick={onToggleFullscreen}
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          className="flex min-h-[44px] min-w-[40px] sm:min-w-[44px] items-center justify-center rounded-xl text-[#B9C8E2] transition-colors hover:bg-[#1A2235]/80 hover:text-[#E6FBFF] active:scale-95"
        >
          {isFullscreen ? (
            <Minimize className="h-[17px] w-[17px] text-[#FFD27D]" strokeWidth={2} />
          ) : (
            <Maximize className="h-[17px] w-[17px]" strokeWidth={2} />
          )}
        </button>

        {/* SFX Mute / Unmute */}
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Unmute audio' : 'Mute audio'}
          title={muted ? 'Unmute' : 'Mute'}
          className="flex min-h-[44px] min-w-[40px] sm:min-w-[44px] items-center justify-center rounded-xl text-[#B9C8E2] transition-colors hover:bg-[#1A2235]/80 hover:text-[#E6FBFF] active:scale-95"
        >
          {muted ? (
            <VolumeX className="h-[17px] w-[17px] text-[#FF8FA3]" strokeWidth={2} />
          ) : (
            <Volume2 className="h-[17px] w-[17px]" strokeWidth={2} />
          )}
        </button>
      </div>
    </header>
  );
};
