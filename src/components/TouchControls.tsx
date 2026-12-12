import React, { useRef, useState } from 'react';
import { ArrowUp, Radio, RotateCcw, Sparkles } from 'lucide-react';
import { soundEngine } from '../game/audio';
import { GameEngine } from '../game/engine';
import { HudSnapshot } from '../game/types';

interface TouchControlsProps {
  engineRef: React.RefObject<GameEngine | null>;
  hud: HudSnapshot;
}

export const TouchControls: React.FC<TouchControlsProps> = ({ engineRef, hud }) => {
  // Left floating virtual thumbstick state
  const stickPointerId = useRef<number | null>(null);
  const stickOrigin = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [stickActive, setStickActive] = useState(false);
  const [stickDelta, setStickDelta] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [stickAnchor, setStickAnchor] = useState<{ x: number; y: number } | null>(null);

  // Jump button state
  const jumpPointerId = useRef<number | null>(null);
  const [jumpActive, setJumpActive] = useState(false);

  // Amber Aim-Stick / Recall button state
  const amberPointerId = useRef<number | null>(null);
  const amberOrigin = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const amberMoved = useRef(false);
  const [amberDragging, setAmberDragging] = useState(false);
  const [amberKnob, setAmberKnob] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Echo button flash feedback
  const [echoPressed, setEchoPressed] = useState(false);

  const STICK_MAX_R = 46;
  const AMBER_MAX_R = 38;

  // --- LEFT VIRTUAL THUMBSTICK ---
  const handleStickDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    soundEngine.unlock();
    if (stickPointerId.current !== null) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    stickPointerId.current = e.pointerId;

    const rect = e.currentTarget.getBoundingClientRect();
    const localX = Math.max(54, Math.min(rect.width - 54, e.clientX - rect.left));
    const localY = Math.max(54, Math.min(rect.height - 54, e.clientY - rect.top));

    stickOrigin.current = { x: e.clientX, y: e.clientY };
    setStickAnchor({ x: localX, y: localY });
    setStickDelta({ x: 0, y: 0 });
    setStickActive(true);
  };

  const handleStickMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (stickPointerId.current !== e.pointerId) return;
    e.preventDefault();
    const dx = e.clientX - stickOrigin.current.x;
    const dy = e.clientY - stickOrigin.current.y;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(STICK_MAX_R, dist);
    const angle = Math.atan2(dy, dx);
    const nx = dist > 0.01 ? Math.cos(angle) * clamped : 0;
    const ny = dist > 0.01 ? Math.sin(angle) * clamped : 0;

    setStickDelta({ x: nx, y: ny });

    const engine = engineRef.current;
    if (engine) {
      const rawAxis = nx / STICK_MAX_R;
      // Smooth deadzone + slight boost near outer edge for crisp mobile control
      engine.input.moveX = Math.abs(rawAxis) < 0.14 ? 0 : Math.sign(rawAxis) * Math.min(1, Math.abs(rawAxis) * 1.15);
    }
  };

  const handleStickUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (stickPointerId.current !== e.pointerId) return;
    e.preventDefault();
    stickPointerId.current = null;
    setStickActive(false);
    setStickDelta({ x: 0, y: 0 });
    setStickAnchor(null);
    const engine = engineRef.current;
    if (engine) {
      engine.input.moveX = 0;
    }
  };

  // --- JUMP BUTTON ---
  const handleJumpDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    soundEngine.unlock();
    if (jumpPointerId.current !== null) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    jumpPointerId.current = e.pointerId;
    setJumpActive(true);
    const engine = engineRef.current;
    if (engine) {
      engine.input.jumpPressed = true;
      engine.input.jumpJustPressed = true;
    }
  };

  const handleJumpUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (jumpPointerId.current !== e.pointerId) return;
    e.preventDefault();
    jumpPointerId.current = null;
    setJumpActive(false);
    const engine = engineRef.current;
    if (engine) {
      engine.input.jumpPressed = false;
    }
  };

  // --- ECHO PULSE BUTTON ---
  const handleEchoDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    soundEngine.unlock();
    setEchoPressed(true);
    const engine = engineRef.current;
    if (engine) {
      engine.input.echoJustPressed = true;
    }
    setTimeout(() => setEchoPressed(false), 160);
  };

  // --- AMBER ORB AIM-STICK / RECALL BUTTON ---
  const orbIsDeployed = hud.orbState === 'active' || hud.orbState === 'flying';

  const handleAmberDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    soundEngine.unlock();
    const engine = engineRef.current;
    if (!engine) return;

    // If orb is already active or flying, single tap recalls it immediately!
    if (engine.amberOrb.state === 'active' || engine.amberOrb.state === 'flying') {
      engine.input.pendingRecall = true;
      return;
    }

    if (amberPointerId.current !== null) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    amberPointerId.current = e.pointerId;
    amberOrigin.current = { x: e.clientX, y: e.clientY };
    amberMoved.current = false;
    setAmberDragging(true);
    setAmberKnob({ x: 0, y: 0 });

    // Default aim angle slightly forward-upward in player's facing direction
    const defaultAngle = engine.player.facing === 1 ? -0.3 : Math.PI + 0.3;
    engine.input.isAiming = true;
    engine.input.aimAngle = defaultAngle;
  };

  const handleAmberMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (amberPointerId.current !== e.pointerId) return;
    e.preventDefault();
    const dx = e.clientX - amberOrigin.current.x;
    const dy = e.clientY - amberOrigin.current.y;
    const dist = Math.hypot(dx, dy);

    if (dist > 8) {
      amberMoved.current = true;
      const angle = Math.atan2(dy, dx);
      const clamped = Math.min(AMBER_MAX_R, dist);
      setAmberKnob({ x: Math.cos(angle) * clamped, y: Math.sin(angle) * clamped });
      const engine = engineRef.current;
      if (engine) {
        engine.input.isAiming = true;
        engine.input.aimAngle = angle;
      }
    }
  };

  const handleAmberUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (amberPointerId.current !== e.pointerId) return;
    e.preventDefault();
    amberPointerId.current = null;
    setAmberDragging(false);
    setAmberKnob({ x: 0, y: 0 });

    const engine = engineRef.current;
    if (engine) {
      const throwAngle = engine.input.aimAngle;
      engine.input.isAiming = false;
      engine.input.pendingThrow = { angle: throwAngle };
    }
  };

  const handleAmberCancel = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (amberPointerId.current !== e.pointerId) return;
    amberPointerId.current = null;
    setAmberDragging(false);
    setAmberKnob({ x: 0, y: 0 });
    if (engineRef.current) {
      engineRef.current.input.isAiming = false;
    }
  };

  // SVG ring metrics for Echo cooldown progress ring
  const ringRadius = 29;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * hud.echoCooldownRatio;

  return (
    <div className="pointer-events-none fixed inset-0 z-20">
      {/* BOTTOM-LEFT: Floating Virtual Thumbstick Zone (anchored 24px from bottom-left corner) */}
      <div
        onPointerDown={handleStickDown}
        onPointerMove={handleStickMove}
        onPointerUp={handleStickUp}
        onPointerCancel={handleStickUp}
        onContextMenu={(e) => e.preventDefault()}
        className="pointer-events-auto absolute h-40 w-44 sm:h-44 sm:w-48 touch-none select-none"
        style={{
          bottom: 'max(24px, env(safe-area-inset-bottom))',
          left: 'max(24px, env(safe-area-inset-left))',
        }}
        aria-label="Movement thumbstick"
      >
        <div
          className="absolute flex h-28 w-28 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border transition-colors duration-150"
          style={{
            left: stickAnchor ? `${stickAnchor.x}px` : '3.5rem',
            top: stickAnchor ? `${stickAnchor.y}px` : 'calc(100% - 3.5rem)',
            borderColor: stickActive ? 'rgba(124, 232, 255, 0.55)' : 'rgba(148, 175, 208, 0.22)',
            backgroundColor: stickActive ? 'rgba(20, 25, 38, 0.55)' : 'rgba(12, 16, 26, 0.36)',
          }}
        >
          {/* Subtle left/right directional chevrons */}
          <span className="pointer-events-none absolute left-3 text-xs text-[#7CE8FF]/45">‹</span>
          <span className="pointer-events-none absolute right-3 text-xs text-[#7CE8FF]/45">›</span>

          {/* Inner Thumb Knob */}
          <div
            className="h-12 w-12 rounded-full border transition-transform duration-75"
            style={{
              transform: `translate3d(${stickDelta.x}px, ${stickDelta.y * 0.25}px, 0)`,
              borderColor: stickActive ? '#7CE8FF' : 'rgba(124, 232, 255, 0.4)',
              background: stickActive
                ? 'radial-gradient(circle, rgba(230,251,255,0.45) 0%, rgba(124,232,255,0.22) 100%)'
                : 'rgba(35, 44, 66, 0.72)',
              boxShadow: stickActive ? '0 0 18px rgba(124, 232, 255, 0.35)' : 'none',
            }}
          />
        </div>
      </div>

      {/* BOTTOM-RIGHT: 3-Button Ergonomic Action Cluster (anchored 24px from bottom-right corner) */}
      <div
        className="pointer-events-none absolute h-40 w-48 sm:h-44 sm:w-52"
        style={{
          bottom: 'max(24px, env(safe-area-inset-bottom))',
          right: 'max(24px, env(safe-area-inset-right))',
        }}
      >
        {/* 1. AMBER ORB Aim-Stick / Recall Button (Above-left of Jump) */}
        <button
          type="button"
          onPointerDown={handleAmberDown}
          onPointerMove={handleAmberMove}
          onPointerUp={handleAmberUp}
          onPointerCancel={handleAmberCancel}
          onContextMenu={(e) => e.preventDefault()}
          aria-label={orbIsDeployed ? 'Recall Amber Orb' : 'Aim and throw Amber Orb'}
          className="pointer-events-auto absolute right-[5.5rem] bottom-[4.7rem] flex h-[68px] w-[68px] touch-none select-none flex-col items-center justify-center rounded-full border transition-transform duration-100"
          style={{
            borderColor: amberDragging
              ? '#FFD27D'
              : orbIsDeployed
                ? '#FFAA2B'
                : 'rgba(255, 170, 43, 0.52)',
            backgroundColor: amberDragging
              ? 'rgba(255, 170, 43, 0.28)'
              : orbIsDeployed
                ? 'rgba(255, 170, 43, 0.22)'
                : 'rgba(18, 22, 34, 0.68)',
            boxShadow:
              amberDragging || orbIsDeployed
                ? '0 0 22px rgba(255, 170, 43, 0.38)'
                : '0 4px 16px rgba(0,0,0,0.45)',
          }}
        >
          <div
            className="flex flex-col items-center justify-center"
            style={{
              transform: amberDragging ? `translate3d(${amberKnob.x * 0.45}px, ${amberKnob.y * 0.45}px, 0)` : 'none',
            }}
          >
            {orbIsDeployed ? (
              <RotateCcw className="h-5 w-5 text-[#FFD27D]" strokeWidth={2.2} />
            ) : (
              <Sparkles className="h-5 w-5 text-[#FFD27D]" strokeWidth={2.1} />
            )}
            <span className="mt-0.5 text-[10px] font-semibold tracking-wider text-[#FFD27D]">
              {orbIsDeployed ? 'RECALL' : 'AMBER'}
            </span>
          </div>
        </button>

        {/* 2. ECHO PULSE Button (Left of Jump, with circular cooldown progress ring) */}
        <button
          type="button"
          onPointerDown={handleEchoDown}
          onContextMenu={(e) => e.preventDefault()}
          aria-label="Emit Echo Pulse"
          className="pointer-events-auto absolute right-[6.2rem] bottom-[0.35rem] flex h-[64px] w-[64px] touch-none select-none flex-col items-center justify-center rounded-full transition-transform duration-100 active:scale-95"
          style={{
            backgroundColor: echoPressed
              ? 'rgba(124, 232, 255, 0.28)'
              : hud.echoReady
                ? 'rgba(18, 25, 40, 0.72)'
                : 'rgba(12, 16, 26, 0.56)',
            boxShadow: hud.echoReady ? '0 0 18px rgba(124, 232, 255, 0.22)' : 'none',
          }}
        >
          {/* SVG Circular Cooldown Ring */}
          <svg className="pointer-events-none absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 64 64">
            <circle
              cx="32"
              cy="32"
              r={ringRadius}
              fill="none"
              stroke="rgba(124, 232, 255, 0.16)"
              strokeWidth="2.5"
            />
            <circle
              cx="32"
              cy="32"
              r={ringRadius}
              fill="none"
              stroke={hud.echoReady ? '#7CE8FF' : 'rgba(124, 232, 255, 0.65)'}
              strokeWidth="2.8"
              strokeDasharray={ringCircumference}
              strokeDashoffset={ringOffset}
              strokeLinecap="round"
            />
          </svg>
          <Radio
            className={`h-5 w-5 ${hud.echoReady ? 'text-[#7CE8FF]' : 'text-[#7CE8FF]/45'}`}
            strokeWidth={2.1}
          />
          <span
            className={`mt-0.5 text-[10px] font-semibold tracking-wider ${
              hud.echoReady ? 'text-[#E6FBFF]' : 'text-[#7CE8FF]/45'
            }`}
          >
            ECHO
          </span>
        </button>

        {/* 3. JUMP Button (Large primary thumb position, Bottom-Right) */}
        <button
          type="button"
          onPointerDown={handleJumpDown}
          onPointerUp={handleJumpUp}
          onPointerCancel={handleJumpUp}
          onContextMenu={(e) => e.preventDefault()}
          aria-label="Jump"
          className="pointer-events-auto absolute right-0 bottom-0 flex h-[80px] w-[80px] touch-none select-none flex-col items-center justify-center rounded-full border transition-transform duration-75"
          style={{
            transform: jumpActive ? 'scale(0.93)' : 'scale(1)',
            borderColor: jumpActive ? '#E6FBFF' : 'rgba(124, 232, 255, 0.45)',
            backgroundColor: jumpActive ? 'rgba(124, 232, 255, 0.28)' : 'rgba(20, 28, 44, 0.74)',
            boxShadow: jumpActive
              ? '0 0 24px rgba(124, 232, 255, 0.4)'
              : '0 6px 20px rgba(0, 0, 0, 0.5)',
          }}
        >
          <ArrowUp className="h-6 w-6 text-[#E6FBFF]" strokeWidth={2.4} />
          <span className="mt-0.5 text-[11px] font-semibold tracking-wider text-[#E6FBFF]">JUMP</span>
        </button>
      </div>
    </div>
  );
};
