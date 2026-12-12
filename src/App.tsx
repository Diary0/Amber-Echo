import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  LevelCompleteModal,
  LevelSelectModal,
  PauseModal,
  RotatePrompt,
  TitleScreen,
} from './components/GameModals';
import { HudOverlay } from './components/HudOverlay';
import { TouchControls } from './components/TouchControls';
import { soundEngine } from './game/audio';
import { GameEngine, loadProgress } from './game/engine';
import { LEVELS } from './game/levels';
import { GameRenderer } from './game/renderer';
import { GameScreen, HudSnapshot, LevelCompleteStats, SavedProgress } from './game/types';

function getViewportSize(): { width: number; height: number } {
  const vv = window.visualViewport;
  return {
    width: Math.max(1, Math.round(vv ? vv.width : window.innerWidth)),
    height: Math.max(1, Math.round(vv ? vv.height : window.innerHeight)),
  };
}

async function tryLockLandscapeOrientation(): Promise<void> {
  try {
    const orientation = screen.orientation as ScreenOrientation & {
      lock?: (type: string) => Promise<void>;
    };
    if (orientation && typeof orientation.lock === 'function') {
      await orientation.lock('landscape');
    }
  } catch {
    // Gracefully ignored on browsers/devices restricting orientation lock
  }
}

async function tryEnterFullscreenAndLandscape(): Promise<boolean> {
  try {
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
      await document.documentElement.requestFullscreen();
    }
  } catch {
    // Gracefully ignored if blocked by browser or iframe sandbox
  }
  await tryLockLandscapeOrientation();
  return Boolean(document.fullscreenElement);
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const rendererRef = useRef<GameRenderer | null>(null);

  const [screen, setScreen] = useState<GameScreen>('TITLE');
  const screenRef = useRef<GameScreen>('TITLE');
  const prevScreenBeforeLevels = useRef<GameScreen>('TITLE');

  const [progress, setProgress] = useState<SavedProgress>(() => loadProgress());
  const [muted, setMuted] = useState<boolean>(() => soundEngine.isMuted());
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [completionStats, setCompletionStats] = useState<LevelCompleteStats | null>(null);

  const [hud, setHud] = useState<HudSnapshot>({
    levelIndex: 0,
    levelName: LEVELS[0].name,
    totalLevels: LEVELS.length,
    shardsCollected: 0,
    totalShards: LEVELS[0].shards.length,
    echoCooldownRatio: 0,
    echoReady: true,
    orbState: 'idle',
    deaths: 0,
    elapsedTimeMs: 0,
  });

  // Portrait orientation enforcement (automatically resumes once rotated horizontally)
  const [isPortrait, setIsPortrait] = useState<boolean>(() => {
    const { width, height } = getViewportSize();
    return height > width;
  });
  const [allowPortraitOverride, setAllowPortraitOverride] = useState<boolean>(false);
  const portraitPausedRef = useRef<boolean>(false);

  const showRotateOverlay =
    isPortrait && !allowPortraitOverride && (screen === 'PLAYING' || screen === 'TITLE');

  useEffect(() => {
    portraitPausedRef.current = showRotateOverlay;
    if (showRotateOverlay) {
      soundEngine.stopAmberHum();
      engineRef.current?.clearInputs();
    }
  }, [showRotateOverlay]);

  useEffect(() => {
    screenRef.current = screen;
    if (screen !== 'PLAYING') {
      soundEngine.stopAmberHum();
      engineRef.current?.clearInputs();
    }
  }, [screen]);

  // Auto-pause cleanly when the browser tab/app goes into the background
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && screenRef.current === 'PLAYING') {
        mouseAimingRef.current = false;
        const engine = engineRef.current;
        if (engine) {
          engine.clearInputs();
          setHud(engine.getHudSnapshot());
        }
        soundEngine.stopAmberHum();
        setScreen('PAUSED');
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // Monitor orientation, visualViewport, and fullscreen state
  useEffect(() => {
    const syncOrientation = () => {
      const { width, height } = getViewportSize();
      const portrait = height > width;
      setIsPortrait(portrait);
      if (!portrait) {
        setAllowPortraitOverride(false);
      }
    };

    const syncFullscreen = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    syncOrientation();
    syncFullscreen();

    window.addEventListener('resize', syncOrientation);
    window.addEventListener('orientationchange', syncOrientation);
    window.visualViewport?.addEventListener('resize', syncOrientation);
    document.addEventListener('fullscreenchange', syncFullscreen);

    return () => {
      window.removeEventListener('resize', syncOrientation);
      window.removeEventListener('orientationchange', syncOrientation);
      window.visualViewport?.removeEventListener('resize', syncOrientation);
      document.removeEventListener('fullscreenchange', syncFullscreen);
    };
  }, []);

  // Initialize Game Engine, Renderer, and 60 FPS requestAnimationFrame Loop
  useEffect(() => {
    const engine = new GameEngine();
    const renderer = new GameRenderer();
    engineRef.current = engine;
    rendererRef.current = renderer;

    engine.setCallbacks(
      (stats) => {
        setProgress(loadProgress());
        setCompletionStats(stats);
        setTimeout(() => {
          setScreen('LEVEL_COMPLETE');
        }, 380);
      },
      (snapshot) => {
        setHud(snapshot);
      }
    );

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let viewportW = getViewportSize().width;
    let viewportH = getViewportSize().height;

    const resizeCanvas = () => {
      const sz = getViewportSize();
      viewportW = sz.width;
      viewportH = sz.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(viewportW * dpr));
      canvas.height = Math.max(1, Math.floor(viewportH * dpr));
      canvas.style.width = `${viewportW}px`;
      canvas.style.height = `${viewportH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    window.visualViewport?.addEventListener('resize', resizeCanvas);

    let rafId = 0;
    let lastTs = performance.now();

    const frame = (ts: number) => {
      const dt = (ts - lastTs) / 1000;
      lastTs = ts;

      const curScreen = screenRef.current;
      if (curScreen === 'PLAYING' && !portraitPausedRef.current) {
        engine.update(dt);
      } else if (curScreen === 'TITLE' && !portraitPausedRef.current) {
        engine.updateAmbientOnly(dt);
      }
      // When PAUSED, LEVEL_SELECT, LEVEL_COMPLETE, or portrait-paused:
      // Physics loop and Level Timer stay completely frozen (deltaTime = 0).

      renderer.render(ctx, engine, viewportW, viewportH, curScreen === 'TITLE');
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resizeCanvas);
      window.visualViewport?.removeEventListener('resize', resizeCanvas);
      soundEngine.stopAmberHum();
    };
  }, []);

  // Desktop Keyboard Controls Fallback
  useEffect(() => {
    const keys = { left: false, right: false };

    const syncMoveX = () => {
      const engine = engineRef.current;
      if (!engine) return;
      engine.input.moveX = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      soundEngine.unlock();
      const engine = engineRef.current;
      if (!engine) return;

      if (e.code === 'Escape' || (e.code === 'KeyP' && !e.repeat)) {
        if (screenRef.current === 'PLAYING') {
          keys.left = false;
          keys.right = false;
          mouseAimingRef.current = false;
          engine.clearInputs();
          setHud(engine.getHudSnapshot());
          setScreen('PAUSED');
        } else if (screenRef.current === 'PAUSED') {
          setScreen('PLAYING');
        } else if (e.code === 'Escape' && screenRef.current === 'LEVEL_SELECT') {
          setScreen(prevScreenBeforeLevels.current);
        }
        return;
      }

      if (screenRef.current !== 'PLAYING' || portraitPausedRef.current) return;

      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        keys.left = true;
        syncMoveX();
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        keys.right = true;
        syncMoveX();
      } else if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        if (!e.repeat) {
          engine.input.jumpJustPressed = true;
        }
        engine.input.jumpPressed = true;
      } else if (e.code === 'KeyE' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        if (!e.repeat) {
          engine.input.echoJustPressed = true;
        }
      } else if (e.code === 'KeyQ' || e.code === 'KeyF') {
        if (!e.repeat) {
          if (engine.amberOrb.state === 'active' || engine.amberOrb.state === 'flying') {
            engine.input.pendingRecall = true;
          } else {
            const angle = engine.player.facing === 1 ? -0.28 : Math.PI + 0.28;
            engine.input.pendingThrow = { angle };
          }
        }
      } else if (e.code === 'KeyR' && !e.repeat) {
        engine.loadLevel(engine.levelIndex);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const engine = engineRef.current;
      if (!engine) return;

      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        keys.left = false;
        syncMoveX();
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        keys.right = false;
        syncMoveX();
      } else if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        engine.input.jumpPressed = false;
      }
    };

    const onBlurOrHide = () => {
      keys.left = false;
      keys.right = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlurOrHide);
    document.addEventListener('visibilitychange', onBlurOrHide);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlurOrHide);
      document.removeEventListener('visibilitychange', onBlurOrHide);
    };
  }, []);

  // Desktop Mouse Aim-and-Release Fallback directly on Canvas
  const mouseAimingRef = useRef(false);

  const computeMouseAimAngle = (clientX: number, clientY: number): number => {
    const engine = engineRef.current;
    if (!engine) return 0;
    const { width: vw, height: vh } = getViewportSize();
    const portrait = vh > vw;
    const scale = Math.min(vw / (portrait ? 620 : 940), vh / (portrait ? 660 : 520));
    const viewW = vw / scale;
    const viewH = vh / scale;
    const camX = Math.max(
      0,
      Math.min(Math.max(0, engine.level.width - viewW), engine.camera.x - viewW * 0.5)
    );
    const camY = Math.max(
      0,
      Math.min(Math.max(0, engine.level.height - viewH), engine.camera.y - viewH * 0.5)
    );

    const worldMouseX = camX + clientX / scale;
    const worldMouseY = camY + clientY / scale;
    const px = engine.player.x + engine.player.w * 0.5;
    const py = engine.player.y + engine.player.h * 0.5;
    return Math.atan2(worldMouseY - py, worldMouseX - px);
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType !== 'mouse' || screenRef.current !== 'PLAYING' || portraitPausedRef.current)
      return;
    soundEngine.unlock();
    const engine = engineRef.current;
    if (!engine) return;

    if (e.button === 2 || engine.amberOrb.state === 'active' || engine.amberOrb.state === 'flying') {
      engine.input.pendingRecall = true;
      return;
    }

    if (e.button === 0) {
      mouseAimingRef.current = true;
      engine.input.isAiming = true;
      engine.input.aimAngle = computeMouseAimAngle(e.clientX, e.clientY);
    }
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!mouseAimingRef.current || e.pointerType !== 'mouse') return;
    const engine = engineRef.current;
    if (!engine) return;
    engine.input.aimAngle = computeMouseAimAngle(e.clientX, e.clientY);
  };

  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!mouseAimingRef.current || e.pointerType !== 'mouse') return;
    mouseAimingRef.current = false;
    const engine = engineRef.current;
    if (!engine) return;
    const angle = computeMouseAimAngle(e.clientX, e.clientY);
    engine.input.isAiming = false;
    engine.input.pendingThrow = { angle };
  };

  // UI Action Handlers
  const handleToggleFullscreen = useCallback(async () => {
    soundEngine.unlock();
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        setIsFullscreen(false);
      } else {
        const entered = await tryEnterFullscreenAndLandscape();
        setIsFullscreen(entered);
      }
    } catch {
      // Gracefully ignored on restricted browsers
    }
  }, []);

  const handleStartPlay = useCallback(() => {
    soundEngine.unlock();
    void tryEnterFullscreenAndLandscape().then((entered) => {
      if (entered) setIsFullscreen(true);
    });
    const latest = loadProgress();
    setProgress(latest);
    const engine = engineRef.current;
    if (engine) {
      const targetIdx = Math.min(LEVELS.length - 1, latest.unlockedLevel);
      engine.loadLevel(targetIdx);
    }
    setCompletionStats(null);
    setScreen('PLAYING');
  }, []);

  const handleSelectLevel = useCallback((idx: number) => {
    const latest = loadProgress();
    if (idx > latest.unlockedLevel) return;
    soundEngine.unlock();
    void tryLockLandscapeOrientation();
    const engine = engineRef.current;
    if (engine) {
      engine.loadLevel(idx);
    }
    setCompletionStats(null);
    setScreen('PLAYING');
  }, []);

  const handlePause = useCallback(() => {
    soundEngine.unlock();
    mouseAimingRef.current = false;
    const engine = engineRef.current;
    if (engine) {
      engine.clearInputs();
      setHud(engine.getHudSnapshot());
    }
    setScreen('PAUSED');
  }, []);

  const handleResume = useCallback(() => {
    soundEngine.unlock();
    setScreen('PLAYING');
  }, []);

  const handleRestart = useCallback(() => {
    soundEngine.unlock();
    mouseAimingRef.current = false;
    const engine = engineRef.current;
    if (engine) {
      engine.clearInputs();
      engine.loadLevel(engine.levelIndex);
    }
    setCompletionStats(null);
    setScreen('PLAYING');
  }, []);

  const handleToggleMute = useCallback(() => {
    soundEngine.unlock();
    const nextMuted = soundEngine.toggleMute();
    setMuted(nextMuted);
  }, []);

  const handleOpenLevels = useCallback((from: GameScreen) => {
    soundEngine.unlock();
    prevScreenBeforeLevels.current = from;
    setProgress(loadProgress());
    setScreen('LEVEL_SELECT');
  }, []);

  const handleNextLevel = useCallback(() => {
    const nextIdx = (completionStats?.levelIndex ?? 0) + 1;
    if (nextIdx < LEVELS.length) {
      handleSelectLevel(nextIdx);
    } else {
      handleOpenLevels('TITLE');
    }
  }, [completionStats, handleSelectLevel, handleOpenLevels]);

  const totalShardsCollected = LEVELS.reduce(
    (acc, lvl) => acc + (progress.bestShards[lvl.index] ?? 0),
    0
  );

  return (
    <main
      className="relative h-[100dvh] w-[100dvw] overflow-hidden bg-[#07080C] select-none touch-none"
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* Full-Screen 60 FPS Atmospheric Canvas */}
      <canvas
        ref={canvasRef}
        onPointerDown={handleCanvasPointerDown}
        onPointerMove={handleCanvasPointerMove}
        onPointerUp={handleCanvasPointerUp}
        onContextMenu={(e) => e.preventDefault()}
        className="block h-full w-full touch-none"
      />

      {/* Active Gameplay HUD & Dual-Thumb Touch Controls (Touch controls hidden while paused or rotated) */}
      {screen === 'PLAYING' && (
        <>
          <HudOverlay
            hud={hud}
            muted={muted}
            isFullscreen={isFullscreen}
            onPause={handlePause}
            onRestart={handleRestart}
            onOpenLevels={() => handleOpenLevels('PLAYING')}
            onToggleFullscreen={handleToggleFullscreen}
            onToggleMute={handleToggleMute}
          />
          {!showRotateOverlay && <TouchControls engineRef={engineRef} hud={hud} />}
        </>
      )}

      {/* Atmospheric Title Screen */}
      {screen === 'TITLE' && (
        <TitleScreen
          onPlay={handleStartPlay}
          onOpenLevels={() => handleOpenLevels('TITLE')}
          muted={muted}
          isFullscreen={isFullscreen}
          onToggleFullscreen={handleToggleFullscreen}
          onToggleMute={handleToggleMute}
          hasProgress={progress.completedLevels.length > 0}
          totalShardsCollected={totalShardsCollected}
        />
      )}

      {/* Sleek Portrait-to-Landscape Overlay (Auto-pauses & auto-resumes when rotated horizontally) */}
      {showRotateOverlay && (
        <RotatePrompt onContinuePortrait={() => setAllowPortraitOverride(true)} />
      )}

      {/* Atmospheric Pause Overlay */}
      {screen === 'PAUSED' && (
        <PauseModal
          levelIndex={hud.levelIndex}
          totalLevels={hud.totalLevels}
          levelName={hud.levelName}
          elapsedTimeMs={hud.elapsedTimeMs}
          deaths={hud.deaths}
          onResume={handleResume}
          onRestart={handleRestart}
          onOpenLevels={() => handleOpenLevels('PAUSED')}
          onTitle={() => setScreen('TITLE')}
        />
      )}

      {/* 13-Level Select Grid Overlay */}
      {screen === 'LEVEL_SELECT' && (
        <LevelSelectModal
          progress={progress}
          currentLevelIndex={hud.levelIndex}
          onSelectLevel={handleSelectLevel}
          onClose={() => setScreen(prevScreenBeforeLevels.current)}
        />
      )}

      {/* Level Complete Summary Modal */}
      {screen === 'LEVEL_COMPLETE' && completionStats && (
        <LevelCompleteModal
          stats={completionStats}
          isFinalLevel={completionStats.levelIndex >= LEVELS.length - 1}
          onNextLevel={handleNextLevel}
          onReplay={handleRestart}
          onOpenLevels={() => handleOpenLevels('TITLE')}
        />
      )}
    </main>
  );
}
