import React from 'react';
import {
  ChevronRight,
  Clock,
  Diamond,
  Grid2x2,
  Home,
  Lock,
  Maximize,
  Minimize,
  Play,
  RotateCcw,
  Skull,
  Smartphone,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { formatTimeMs } from '../game/engine';
import { LEVELS } from '../game/levels';
import { LevelCompleteStats, SavedProgress } from '../game/types';

// =========================================================================
// 1. Atmospheric Title Screen
// =========================================================================
interface TitleScreenProps {
  onPlay: () => void;
  onOpenLevels: () => void;
  muted: boolean;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onToggleMute: () => void;
  hasProgress: boolean;
  totalShardsCollected: number;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  onPlay,
  onOpenLevels,
  muted,
  isFullscreen,
  onToggleFullscreen,
  onToggleMute,
  hasProgress,
  totalShardsCollected,
}) => {
  const totalPossible = LEVELS.length * 3;
  return (
    <div className="fixed inset-0 z-40 flex flex-col items-center justify-between bg-gradient-to-b from-[#07080C]/70 via-[#07080C]/45 to-[#07080C]/85 safe-top safe-bottom safe-x py-5 sm:py-8">
      {/* Top bar: subtle progress summary & fullscreen/mute icons */}
      <div className="flex w-full max-w-5xl items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-[#8FA2C2] tabular-nums">
          <Diamond className="h-3.5 w-3.5 fill-[#7CE8FF]/35 text-[#7CE8FF]" />
          <span>
            {totalShardsCollected}/{totalPossible} Shards
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onToggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#B9C8E2] transition-colors hover:bg-[#141926]/80 hover:text-[#E6FBFF]"
          >
            {isFullscreen ? <Minimize className="h-5 w-5 text-[#FFD27D]" /> : <Maximize className="h-5 w-5" />}
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#B9C8E2] transition-colors hover:bg-[#141926]/80 hover:text-[#E6FBFF]"
          >
            {muted ? <VolumeX className="h-5 w-5 text-[#FF8FA3]" /> : <Volume2 className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Central Atmospheric Brand & Primary CTA */}
      <div className="flex flex-col items-center text-center px-4">
        <p className="mb-2.5 text-xs font-medium tracking-[0.28em] text-[#7CE8FF]/80">
          13 CHAMBERS · SUBTERRANEAN TEMPLE
        </p>
        <h1 className="font-display text-4xl sm:text-6xl font-semibold tracking-[0.14em] text-[#F2F7FF] drop-shadow-[0_0_28px_rgba(124,232,255,0.28)]">
          AMBER ECHO
        </h1>
        <p className="mt-2.5 max-w-md text-sm sm:text-base text-[#9FB0CB] leading-relaxed">
          Illuminate forgotten ruins with sonar waves. Freeze falling stone, turrets, and sweeping light in golden stasis.
        </p>

        <div className="mt-6 sm:mt-8 flex flex-row flex-wrap items-center justify-center gap-3.5">
          <button
            type="button"
            onClick={onPlay}
            className="group flex min-h-[52px] min-w-[210px] items-center justify-center gap-3 rounded-xl border border-[#FFD27D]/65 bg-[#FFAA2B]/22 px-7 py-3 font-display text-sm sm:text-base font-semibold tracking-[0.16em] text-[#FFF3D6] shadow-[0_0_32px_rgba(255,170,43,0.24)] transition-all duration-150 hover:bg-[#FFAA2B]/34 hover:border-[#FFD27D] active:scale-[0.97]"
          >
            <Play className="h-4 w-4 fill-[#FFD27D] text-[#FFD27D]" />
            <span>{hasProgress ? 'CONTINUE' : 'TAP TO PLAY'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenLevels}
            className="flex min-h-[52px] items-center gap-2 rounded-xl border border-[#232C42] bg-[#141926]/80 px-5 py-3 text-sm font-medium text-[#C8D6EE] transition-colors hover:border-[#7CE8FF]/45 hover:text-[#E6FBFF] active:scale-[0.98]"
          >
            <Grid2x2 className="h-4 w-4 text-[#7CE8FF]" />
            <span>Level Select</span>
          </button>
        </div>
      </div>

      {/* Subtle Bottom Controls Legend */}
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-[#7E90AE]">
        <span>Landscape Dual-Thumb Controls</span>
        <span aria-hidden="true">·</span>
        <span className="hidden sm:inline">Desktop: A/D Move · Space Jump · E Echo · Mouse Drag Amber · P Pause</span>
        <span className="sm:hidden">Drag Amber to aim · Release to freeze</span>
      </div>
    </div>
  );
};

// =========================================================================
// 2. Portrait Orientation Enforcement Overlay (Auto-resumes on landscape rotation)
// =========================================================================
interface RotatePromptProps {
  onContinuePortrait: () => void;
}

export const RotatePrompt: React.FC<RotatePromptProps> = ({ onContinuePortrait }) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Rotate device to landscape"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#07080C]/88 p-6 text-center backdrop-blur-md"
    >
      <div className="flex h-24 w-24 items-center justify-center rounded-3xl border border-[#2A3550] bg-[#101626]/90 shadow-[0_0_40px_rgba(124,232,255,0.14)]">
        <Smartphone className="h-11 w-11 text-[#FFD27D] animate-rotate-landscape" strokeWidth={1.7} />
      </div>

      <h2 className="font-display mt-6 text-xl font-semibold tracking-wider text-[#F2F7FF]">
        Rotate Device to Landscape
      </h2>
      <p className="mt-2.5 max-w-xs text-sm leading-relaxed text-[#9BB0CE]">
        Amber Echo is crafted for wide horizontal sightlines and dual-thumb controls. Turn your device sideways to resume automatically.
      </p>

      <button
        type="button"
        onClick={onContinuePortrait}
        className="mt-8 min-h-[44px] rounded-xl border border-[#25304A] px-5 py-2 text-xs font-medium text-[#8EA2C2] transition-colors hover:border-[#3E5078] hover:text-[#E6FBFF]"
      >
        Continue in Portrait
      </button>
    </div>
  );
};

// =========================================================================
// 3. 13-Level Select Grid Overlay (Sequential Unlocking + Best Records)
// =========================================================================
interface LevelSelectModalProps {
  progress: SavedProgress;
  currentLevelIndex: number;
  onSelectLevel: (index: number) => void;
  onClose: () => void;
}

export const LevelSelectModal: React.FC<LevelSelectModalProps> = ({
  progress,
  currentLevelIndex,
  onSelectLevel,
  onClose,
}) => {
  const totalCollected = LEVELS.reduce((acc, lvl) => acc + (progress.bestShards[lvl.index] ?? 0), 0);
  const totalPossible = LEVELS.length * 3;
  const totalBestTimeMs = LEVELS.reduce((acc, lvl) => {
    const t = progress.bestTimes[lvl.index];
    return typeof t === 'number' ? acc + t : acc;
  }, 0);
  const completedCount = progress.completedLevels.length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#07080C]/88 p-3 sm:p-5 backdrop-blur-md">
      <div className="flex max-h-[90dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#232C42] bg-[#0E1320]">
        {/* Header with Campaign Totals */}
        <div className="flex items-start sm:items-center justify-between gap-3 border-b border-[#1D2538] px-5 py-3.5">
          <div className="min-w-0">
            <h2 className="font-display text-base sm:text-lg font-semibold tracking-wider text-[#F0F5FF]">
              Temple Chambers
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#9BB0CE] tabular-nums">
              <span className="inline-flex items-center gap-1 text-[#7CE8FF]">
                <Diamond className="h-3 w-3 fill-[#7CE8FF]/40 text-[#7CE8FF]" />
                {totalCollected}/{totalPossible} Shards
              </span>
              <span aria-hidden="true" className="text-[#475569]">
                ·
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3 w-3 text-[#FFD27D]" />
                Best Total:{' '}
                <strong className="font-mono text-[#E8EEF9]">
                  {completedCount > 0 ? formatTimeMs(totalBestTimeMs) : '—'}
                </strong>
              </span>
              <span aria-hidden="true" className="text-[#475569]">
                ·
              </span>
              <span className="inline-flex items-center gap-1">
                <Skull className="h-3 w-3 text-[#FF8FA3]" />
                Total Deaths: <strong className="text-[#E8EEF9]">{progress.totalDeaths}</strong>
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close level select"
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl text-[#95A7C4] hover:bg-[#192136] hover:text-[#E8EEF9]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable 13-Level Responsive Grid */}
        <div className="overflow-y-auto p-3.5 sm:p-5">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {LEVELS.map((lvl) => {
              const isLocked = lvl.index > progress.unlockedLevel;
              const isCompleted = progress.completedLevels.includes(lvl.index);
              const shards = progress.bestShards[lvl.index] ?? 0;
              const bestTime = progress.bestTimes[lvl.index];
              const bestDeaths = progress.bestDeaths[lvl.index];
              const isCurrent = lvl.index === currentLevelIndex && !isLocked;

              return (
                <button
                  key={lvl.index}
                  type="button"
                  disabled={isLocked}
                  onClick={() => !isLocked && onSelectLevel(lvl.index)}
                  className={`flex min-h-[96px] flex-col justify-between rounded-xl border p-3.5 text-left transition-all ${
                    isLocked
                      ? 'cursor-not-allowed border-[#171E30] bg-[#0B0F1A]/75 opacity-60'
                      : isCurrent
                        ? 'border-[#7CE8FF]/60 bg-[#162036] active:scale-[0.98]'
                        : isCompleted
                          ? 'border-[#2D3B59] bg-[#131A2C] hover:border-[#49608F] active:scale-[0.98]'
                          : 'border-[#1E273C] bg-[#111624] hover:border-[#344568] active:scale-[0.98]'
                  }`}
                >
                  {/* Top row: Level number + Shards or Padlock */}
                  <div className="flex w-full items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs text-[#8A9BB8]">
                      <span
                        className={`font-display font-semibold tabular-nums ${
                          isLocked ? 'text-[#5A6B88]' : 'text-[#FFAA2B]'
                        }`}
                      >
                        {String(lvl.index + 1).padStart(2, '0')}
                      </span>
                      {lvl.isMilestone && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className={isLocked ? 'text-[#5A6B88]' : 'text-[#FFD27D]'}>
                            Milestone
                          </span>
                        </>
                      )}
                    </div>

                    {isLocked ? (
                      <Lock className="h-3.5 w-3.5 text-[#586885]" aria-label="Locked" />
                    ) : (
                      <div
                        className="flex items-center gap-1"
                        aria-label={`${shards} of ${lvl.shards.length} Memory Shards`}
                      >
                        {[0, 1, 2].map((slot) => (
                          <Diamond
                            key={slot}
                            className={`h-3 w-3 ${
                              slot < shards
                                ? 'fill-[#7CE8FF] text-[#E6FBFF]'
                                : 'fill-transparent text-[#394866]'
                            }`}
                            strokeWidth={2}
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Middle row: Level name */}
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <span
                      className={`font-display truncate text-sm font-semibold ${
                        isLocked ? 'text-[#6A7B98]' : 'text-[#F0F5FF]'
                      }`}
                    >
                      {lvl.name}
                    </span>
                    {!isLocked && <ChevronRight className="h-4 w-4 shrink-0 text-[#6F82A3]" />}
                  </div>

                  {/* Bottom row: Best Time & Fewest Deaths */}
                  <div className="mt-2 flex items-center justify-between border-t border-[#1C2438]/90 pt-2 text-[11px] text-[#8396B5] tabular-nums">
                    {isLocked ? (
                      <span className="text-[#566682]">
                        Clear Level {String(lvl.index).padStart(2, '0')} to unlock
                      </span>
                    ) : (
                      <>
                        <span className="inline-flex items-center gap-1 font-mono" title="Best Time">
                          <Clock className="h-3 w-3 text-[#7CE8FF]/75" />
                          {bestTime !== undefined ? formatTimeMs(bestTime) : '—'}
                        </span>
                        <span className="inline-flex items-center gap-1" title="Fewest Deaths">
                          <Skull className="h-3 w-3 text-[#FF8FA3]/80" />
                          {bestDeaths !== undefined ? bestDeaths : '—'}
                        </span>
                      </>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 4. Atmospheric Pause Overlay
// =========================================================================
interface PauseModalProps {
  levelIndex: number;
  totalLevels: number;
  levelName: string;
  elapsedTimeMs: number;
  deaths: number;
  onResume: () => void;
  onRestart: () => void;
  onOpenLevels: () => void;
  onTitle: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  levelIndex,
  totalLevels,
  levelName,
  elapsedTimeMs,
  deaths,
  onResume,
  onRestart,
  onOpenLevels,
  onTitle,
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Game paused"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#07080C]/82 p-3 sm:p-5 backdrop-blur-md"
    >
      <div className="max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#26324B] bg-[#0E1320]/94 p-5 sm:p-6 text-center shadow-[0_0_52px_rgba(7,8,12,0.88)]">
        <p className="font-display text-[11px] font-semibold tracking-[0.26em] text-[#7CE8FF]/85 tabular-nums">
          PAUSED · LEVEL {String(levelIndex + 1).padStart(2, '0')}/{String(totalLevels).padStart(2, '0')}
        </p>
        <h2 className="font-display mt-1 text-xl sm:text-2xl font-semibold tracking-wide text-[#F2F7FF]">
          {levelName}
        </h2>

        {/* Current Run Time & Deaths (Clean unboxed tabular metadata) */}
        <div className="mt-3.5 flex items-center justify-center gap-4 border-y border-[#1C253A] py-2.5 text-sm tabular-nums">
          <div className="flex items-center gap-1.5 text-[#D8E5FA] font-mono">
            <Clock className="h-4 w-4 text-[#7CE8FF]" strokeWidth={2} />
            <span>{formatTimeMs(elapsedTimeMs)}</span>
          </div>
          <span aria-hidden="true" className="text-[#475569]">
            ·
          </span>
          <div className="flex items-center gap-1.5 text-[#D8E5FA]">
            <Skull
              className={`h-4 w-4 ${deaths > 0 ? 'text-[#FF8FA3]' : 'text-[#8FA2C2]'}`}
              strokeWidth={2}
            />
            <span>
              {deaths} {deaths === 1 ? 'Death' : 'Deaths'}
            </span>
          </div>
        </div>

        {/* 4 Large Mobile-Friendly Action Buttons */}
        <div className="mt-4 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-[#FFD27D]/60 bg-[#FFAA2B]/22 font-display text-sm font-semibold tracking-wider text-[#FFF3D6] shadow-[0_0_24px_rgba(255,170,43,0.18)] transition-all hover:bg-[#FFAA2B]/34 active:scale-[0.98]"
          >
            <Play className="h-4 w-4 fill-[#FFD27D] text-[#FFD27D]" />
            <span>Resume</span>
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onRestart}
              className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#232C42] bg-[#141926] px-3 text-sm font-medium text-[#D5E1F5] transition-all hover:border-[#3E5078] hover:text-[#F0F5FF] active:scale-[0.98] whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4 shrink-0 text-[#7CE8FF]" />
              <span>Restart Level</span>
            </button>

            <button
              type="button"
              onClick={onOpenLevels}
              className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#232C42] bg-[#141926] px-3 text-sm font-medium text-[#D5E1F5] transition-all hover:border-[#3E5078] hover:text-[#F0F5FF] active:scale-[0.98] whitespace-nowrap"
            >
              <Grid2x2 className="h-4 w-4 shrink-0 text-[#7CE8FF]" />
              <span>Level Select</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onTitle}
            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-[#1C2438] bg-[#101522] text-sm font-medium text-[#9BB0CE] transition-all hover:border-[#324161] hover:text-[#E8EEF9] active:scale-[0.98]"
          >
            <Home className="h-4 w-4" />
            <span>Main Menu</span>
          </button>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 5. Level Complete Summary Modal (Time vs Best, Deaths vs Best, Shards)
// =========================================================================
interface LevelCompleteModalProps {
  stats: LevelCompleteStats;
  isFinalLevel: boolean;
  onNextLevel: () => void;
  onReplay: () => void;
  onOpenLevels: () => void;
}

export const LevelCompleteModal: React.FC<LevelCompleteModalProps> = ({
  stats,
  isFinalLevel,
  onNextLevel,
  onReplay,
  onOpenLevels,
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Level complete summary"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#07080C]/85 p-3 sm:p-4 backdrop-blur-md"
    >
      <div className="max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#2C3752] bg-[#0E1320]/96 p-5 sm:p-6 shadow-[0_0_48px_rgba(255,170,43,0.12)]">
        <div className="text-center">
          <p className="text-xs font-medium tracking-[0.22em] text-[#FFD27D]">
            {isFinalLevel
              ? 'THE TEMPLE HEART AWAKENS'
              : `LEVEL ${String(stats.levelIndex + 1).padStart(2, '0')} COMPLETE`}
          </p>
          <h2 className="font-display mt-1 text-xl sm:text-2xl font-semibold text-[#F4F8FF]">
            {stats.levelName}
          </h2>
        </div>

        {/* Clean Summary Table (No Nested Cards, Hairline Dividers, Tabular Figures) */}
        <div className="mt-4 divide-y divide-[#1D253A] border-y border-[#1D253A] text-sm tabular-nums">
          {/* Row 1: Time vs Best Time */}
          <div className="flex items-center justify-between py-2.5">
            <div className="flex items-center gap-2 text-[#9BB0CE]">
              <Clock className="h-4 w-4 text-[#7CE8FF]" />
              <span>Time</span>
            </div>
            <div className="text-right">
              <div className="flex items-center justify-end gap-2">
                {stats.isNewTimeRecord && (
                  <span className="text-[11px] font-bold tracking-wider text-[#FFD27D]">
                    NEW RECORD
                  </span>
                )}
                <span className="font-mono font-semibold text-[#F0F5FF]">
                  {formatTimeMs(stats.timeMs)}
                </span>
              </div>
              <div className="mt-0.5 font-mono text-xs text-[#7E90AE]">
                Best: {formatTimeMs(stats.bestTimeMs)}
              </div>
            </div>
          </div>

          {/* Row 2: Deaths vs Best Deaths */}
          <div className="flex items-center justify-between py-2.5">
            <div className="flex items-center gap-2 text-[#9BB0CE]">
              <Skull className="h-4 w-4 text-[#FF8FA3]" />
              <span>Deaths</span>
            </div>
            <div className="text-right">
              <div className="flex items-center justify-end gap-2">
                {stats.isFlawless && (
                  <span className="text-[11px] font-bold tracking-wider text-[#7CE8FF]">
                    FLAWLESS
                  </span>
                )}
                <span className="font-semibold text-[#F0F5FF]">{stats.deaths}</span>
              </div>
              <div className="mt-0.5 text-xs text-[#7E90AE]">Best: {stats.bestDeaths}</div>
            </div>
          </div>

          {/* Row 3: Memory Shards */}
          <div className="flex items-center justify-between py-2.5">
            <div className="flex items-center gap-2 text-[#9BB0CE]">
              <Diamond className="h-4 w-4 fill-[#7CE8FF]/40 text-[#7CE8FF]" />
              <span>Memory Shards</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                {[0, 1, 2].map((slot) => (
                  <Diamond
                    key={slot}
                    className={`h-3.5 w-3.5 ${
                      slot < stats.shards
                        ? 'fill-[#7CE8FF] text-[#E6FBFF]'
                        : 'fill-transparent text-[#3A4A6B]'
                    }`}
                    strokeWidth={2}
                  />
                ))}
              </div>
              <span className="font-semibold text-[#E6FBFF]">
                {stats.shards}/{stats.totalShards}
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-5 flex flex-col gap-2.5">
          {!isFinalLevel ? (
            <button
              type="button"
              onClick={onNextLevel}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-[#FFD27D]/60 bg-[#FFAA2B]/22 font-display text-sm font-semibold tracking-wider text-[#FFF3D6] transition-colors hover:bg-[#FFAA2B]/34 active:scale-[0.98]"
            >
              <span>Next Level</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenLevels}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-[#FFD27D]/60 bg-[#FFAA2B]/22 font-display text-sm font-semibold tracking-wider text-[#FFF3D6] transition-colors hover:bg-[#FFAA2B]/34 active:scale-[0.98]"
            >
              <span>Level Select</span>
            </button>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onReplay}
              className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#232C42] bg-[#141926] text-sm font-medium text-[#D5E1F5] hover:border-[#39496B] active:scale-[0.98]"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Replay</span>
            </button>
            <button
              type="button"
              onClick={onOpenLevels}
              className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#232C42] bg-[#141926] text-sm font-medium text-[#D5E1F5] hover:border-[#39496B] active:scale-[0.98]"
            >
              <Grid2x2 className="h-4 w-4" />
              <span>Level Select</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
