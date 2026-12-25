import React, { useEffect, useState } from 'react';
import {
  motion,
  AnimatePresence,
  MotionValue,
  useScroll,
  useSpring,
  useTransform,
  useMotionValue,
} from 'framer-motion';

export interface BirthdayCameraRig {
  x: MotionValue<number>;
  y: MotionValue<number>;
  z: MotionValue<number>;
  yaw: MotionValue<number>;
  pitch: MotionValue<number>;
  roll: MotionValue<number>;
}
import {
  ChevronLeft,
  ChevronRight,
  Film,
  Layers,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import Tilt3DCard from './ui/Tilt3DCard';
import AdaptiveImageCanvas from './ui/AdaptiveImageCanvas';

/* -------------------------------------------------------------------------- */
/*  1. Scroll Progress Ribbon + Chapter Rail                                  */
/* -------------------------------------------------------------------------- */

export interface ChapterItem {
  id: string;
  label: string;
}

interface BirthdayScrollRailProps {
  chapters: ChapterItem[];
  activeChapter: string;
  onJump: (id: string) => void;
  scrollContainerRef?: React.RefObject<HTMLElement>;
}

export const BirthdayScrollRail: React.FC<BirthdayScrollRailProps> = ({
  chapters,
  activeChapter,
  onJump,
  scrollContainerRef,
}) => {
  const { scrollYProgress } = useScroll(
    scrollContainerRef ? { container: scrollContainerRef } : undefined
  );
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <>
      <motion.div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[3px] z-40 origin-left pointer-events-none"
        style={{
          scaleX,
          background: 'linear-gradient(90deg, #f472b6 0%, #fde68a 45%, #a855f7 80%, #38bdf8 100%)',
          willChange: 'transform',
        }}
      />

      {chapters.length > 1 && (
        <nav
          aria-label="Birthday story chapters"
          className="hidden lg:flex fixed right-5 top-1/2 -translate-y-1/2 z-30 flex-col items-end gap-3"
        >
          {chapters.map(ch => {
            const active = ch.id === activeChapter;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => onJump(ch.id)}
                className="group flex items-center gap-2.5 py-0.5 focus:outline-none"
              >
                <span
                  className={`text-[10px] font-mono uppercase tracking-[0.22em] transition-all duration-300 ${
                    active
                      ? 'text-amber-200 opacity-100 translate-x-0'
                      : 'text-white/45 opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0'
                  }`}
                >
                  {ch.label}
                </span>
                <span
                  className={`block rounded-full transition-all duration-300 ${
                    active
                      ? 'w-2.5 h-6 bg-gradient-to-b from-pink-400 via-amber-200 to-violet-400 shadow-[0_0_12px_rgba(251,191,36,0.7)]'
                      : 'w-2 h-2 bg-white/30 group-hover:bg-white/70'
                  }`}
                />
              </button>
            );
          })}
        </nav>
      )}
    </>
  );
};

/* -------------------------------------------------------------------------- */
/*  2. Multi-Plane GPU-Composited 3D Depth Backdrop                           */
/* -------------------------------------------------------------------------- */

interface BirthdayDepthBackdropProps {
  isMobile: boolean;
  reducedMotion: boolean;
  scrollContainerRef?: React.RefObject<HTMLElement>;
  cameraRig?: BirthdayCameraRig;
}

const FLOATING_GEMS = [
  { top: '14%', left: '8%', size: 18, color: '#f472b6', depth: 1.4, delay: 0 },
  { top: '26%', right: '11%', size: 14, color: '#fde68a', depth: -1.1, delay: 0.7 },
  { top: '58%', left: '6%', size: 12, color: '#38bdf8', depth: 1.0, delay: 1.3 },
  { top: '68%', right: '8%', size: 22, color: '#c084fc', depth: -1.5, delay: 0.4 },
  { top: '84%', left: '16%', size: 14, color: '#fde68a', depth: 0.85, delay: 1.8 },
];

/**
 * Places an element on a dedicated Blender 2.5D Z-depth plane driven by the shared camera rig.
 * Negative depth = behind focal plane (moves slower); positive = in front (moves faster).
 */
interface BlenderParallaxLayerProps {
  cameraRig: BirthdayCameraRig;
  depth?: number;
  className?: string;
  children: React.ReactNode;
  disabled?: boolean;
}

export const BlenderParallaxLayer: React.FC<BlenderParallaxLayerProps> = ({
  cameraRig,
  depth = 0,
  className = '',
  children,
  disabled = false,
}) => {
  const factor = depth / 220;
  const x = useTransform(cameraRig.x, v => v * -factor * 0.52);
  const y = useTransform(cameraRig.y, v => v * -factor * 0.42);
  const z = useTransform(cameraRig.z, v => depth + v * 0.14);

  if (disabled) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      style={{
        x,
        y,
        z,
        transformStyle: 'preserve-3d',
        willChange: 'transform',
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const BirthdayDepthBackdrop: React.FC<BirthdayDepthBackdropProps> = ({
  isMobile,
  reducedMotion,
  scrollContainerRef,
  cameraRig,
}) => {
  const { scrollY, scrollYProgress } = useScroll(
    scrollContainerRef ? { container: scrollContainerRef } : undefined
  );
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smoothMX = useSpring(mx, { stiffness: 65, damping: 24 });
  const smoothMY = useSpring(my, { stiffness: 65, damping: 24 });

  const fallbackZero = useMotionValue(0);
  const rigX = cameraRig?.x ?? fallbackZero;
  const rigY = cameraRig?.y ?? fallbackZero;
  const rigZ = cameraRig?.z ?? fallbackZero;
  const rigYaw = cameraRig?.yaw ?? fallbackZero;
  const rigPitch = cameraRig?.pitch ?? fallbackZero;
  const rigRoll = cameraRig?.roll ?? fallbackZero;

  // Scroll-coupled baseline shifts
  const farY = useTransform(scrollY, [0, 3600], [0, -140]);
  const midY = useTransform(scrollY, [0, 3600], [0, -320]);
  const ringSpin = useTransform(scrollYProgress, [0, 1], [0, 190]);
  const ringTilt = useTransform(scrollYProgress, [0, 1], [66, 54]);
  const gridShiftY = useTransform(scrollY, [0, 3600], [0, 180]);

  // Blender 2.5D multi-plane displacement multipliers (far = slowest, near = fastest)
  const farRigX = useTransform([smoothMX, rigX], ([p, cx]: number[]) => p * -18 - cx * 0.14);
  const farRigY = useTransform([farY, rigY], ([sy, cy]: number[]) => sy - cy * 0.12);
  const farPointerY = useTransform([smoothMY, rigY], ([p, cy]: number[]) => p * -12 - cy * 0.16);

  const midRigX = useTransform([smoothMX, rigX], ([p, cx]: number[]) => p * -34 - cx * 0.42);
  const midRigY = useTransform([midY, rigY], ([sy, cy]: number[]) => sy - cy * 0.36);
  const midPointerY = useTransform([smoothMY, rigY], ([p, cy]: number[]) => p * -22 - cy * 0.32);

  const nearRigX = useTransform([smoothMX, rigX], ([p, cx]: number[]) => p * 28 - cx * 0.78);
  const nearRigY = useTransform([smoothMY, rigY], ([p, cy]: number[]) => p * 18 - cy * 0.65);

  const astroRotateX = useTransform([ringTilt, rigPitch], ([rt, cp]: number[]) => rt + cp * 0.7);
  const astroRotateY = useTransform(rigYaw, y => y * 0.85);
  const astroRotateZ = useTransform([ringSpin, rigZ, rigRoll], ([rs, cz, rl]: number[]) => rs + cz * 0.24 + rl * 2.4);
  const astroScale = useTransform(rigZ, z => 1 + z * 0.0014);

  const gridDollyY = useTransform([gridShiftY, rigZ], ([sy, cz]: number[]) => sy + cz * 1.15);
  const gridPanX = useTransform(rigX, x => -x * 0.95);
  const gridRotateZ = useTransform(rigYaw, y => y * -0.35);

  const shaftRotateZ = useTransform(rigYaw, y => y * 0.65);
  const shaftX = useTransform(rigX, x => -x * 0.52);

  useEffect(() => {
    if (isMobile || reducedMotion) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      mx.set((e.clientX / window.innerWidth) * 2 - 1);
      my.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [mx, my, isMobile, reducedMotion]);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden z-0 select-none"
      style={{
        background:
          'radial-gradient(ellipse 110% 80% at 50% 0%, #241046 0%, #100722 46%, #05030e 100%)',
      }}
    >
      {/* Pre-feathered radial aurora washes — ZERO runtime filter:blur() for silky 60fps */}
      <motion.div
        style={{
          x: isMobile || reducedMotion ? 0 : farRigX,
          y: isMobile || reducedMotion ? 0 : farRigY,
          willChange: 'transform',
          background:
            'radial-gradient(circle, rgba(236,72,153,0.34) 0%, rgba(168,85,247,0.16) 38%, rgba(0,0,0,0) 70%)',
        }}
        className="absolute -top-[18vh] -left-[12vw] w-[62vw] h-[62vw] min-w-[340px] min-h-[340px] max-w-[780px] max-h-[780px] rounded-full"
      />
      <motion.div
        style={{
          x: isMobile || reducedMotion ? 0 : midRigX,
          y: isMobile || reducedMotion ? 0 : midRigY,
          willChange: 'transform',
          background:
            'radial-gradient(circle, rgba(56,189,248,0.22) 0%, rgba(139,92,246,0.14) 42%, rgba(0,0,0,0) 72%)',
        }}
        className="absolute top-[20vh] -right-[14vw] w-[58vw] h-[58vw] min-w-[320px] min-h-[320px] max-w-[760px] max-h-[760px] rounded-full"
      />
      <motion.div
        style={{
          x: isMobile || reducedMotion ? 0 : nearRigX,
          y: isMobile || reducedMotion ? 0 : farPointerY,
          willChange: 'transform',
          background:
            'radial-gradient(circle, rgba(251,191,36,0.2) 0%, rgba(244,114,182,0.09) 45%, rgba(0,0,0,0) 72%)',
        }}
        className="absolute -bottom-[14vh] left-[22vw] w-[54vw] h-[54vw] min-w-[300px] min-h-[300px] max-w-[680px] max-h-[680px] rounded-full"
      />

      {/* Plane Z-1: Volumetric Cinema Light Shafts (sweeping with camera yaw) */}
      {!isMobile && !reducedMotion && (
        <motion.div
          style={{ x: shaftX, rotateZ: shaftRotateZ, willChange: 'transform' }}
          className="absolute inset-0 opacity-20"
        >
          <div
            className="absolute -top-[20vh] left-[16%] w-72 h-[140vh] -rotate-12"
            style={{
              background:
                'linear-gradient(180deg, rgba(253,230,138,0.32) 0%, rgba(244,114,182,0.12) 45%, rgba(0,0,0,0) 85%)',
            }}
          />
          <div
            className="absolute -top-[20vh] right-[14%] w-64 h-[140vh] rotate-12"
            style={{
              background:
                'linear-gradient(180deg, rgba(56,189,248,0.25) 0%, rgba(192,132,252,0.1) 45%, rgba(0,0,0,0) 85%)',
            }}
          />
        </motion.div>
      )}

      {/* Plane Z-0: True 3D Celestial Orbital Astrolabe (camera-rig locked!) */}
      {!isMobile && (
        <motion.div
          style={{
            x: midRigX,
            y: midPointerY,
            perspective: '1200px',
            willChange: 'transform',
          }}
          className="absolute inset-0 flex items-center justify-center opacity-35"
        >
          <motion.div
            style={{
              rotateX: reducedMotion ? 66 : astroRotateX,
              rotateY: reducedMotion ? 0 : astroRotateY,
              rotateZ: reducedMotion ? 0 : astroRotateZ,
              scale: reducedMotion ? 1 : astroScale,
              transformStyle: 'preserve-3d',
              willChange: 'transform',
            }}
            className="w-[740px] h-[740px] lg:w-[920px] lg:h-[920px]"
          >
            <svg viewBox="0 0 200 200" className="w-full h-full">
              <defs>
                <linearGradient id="bdayOrbitGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#f472b6" stopOpacity="0.8" />
                  <stop offset="50%" stopColor="#fde68a" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.6" />
                </linearGradient>
              </defs>
              <circle
                cx="100"
                cy="100"
                r="95"
                fill="none"
                stroke="url(#bdayOrbitGrad)"
                strokeWidth="0.4"
                strokeDasharray="2 5"
              />
              <circle
                cx="100"
                cy="100"
                r="76"
                fill="none"
                stroke="#fde68a"
                strokeOpacity="0.45"
                strokeWidth="0.45"
              />
              <circle
                cx="100"
                cy="100"
                r="55"
                fill="none"
                stroke="#c084fc"
                strokeOpacity="0.5"
                strokeWidth="0.4"
                strokeDasharray="1 4"
              />
              {[0, 45, 90, 135].map(deg => (
                <ellipse
                  key={deg}
                  cx="100"
                  cy="100"
                  rx="86"
                  ry="24"
                  fill="none"
                  stroke="#f9a8d4"
                  strokeOpacity="0.22"
                  strokeWidth="0.35"
                  transform={`rotate(${deg} 100 100)`}
                />
              ))}
              {/* Orbital jewel nodes */}
              {[0, 90, 180, 270].map(deg => {
                const rad = (deg * Math.PI) / 180;
                return (
                  <circle
                    key={deg}
                    cx={100 + Math.cos(rad) * 76}
                    cy={100 + Math.sin(rad) * 76}
                    r="1.8"
                    fill="#fff7d6"
                  />
                );
              })}
            </svg>
          </motion.div>
        </motion.div>
      )}

      {/* Plane Z-3: Perspective Horizon Synth-Crystal Floor Grid (dollies with camera!) */}
      {!isMobile && (
        <div
          className="absolute inset-x-0 bottom-0 h-[44vh] overflow-hidden opacity-25"
          style={{
            perspective: '520px',
            WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0) 90%)',
            maskImage: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0) 90%)',
          }}
        >
          <motion.div
            style={{
              rotateX: 72,
              rotateZ: reducedMotion ? 0 : gridRotateZ,
              x: reducedMotion ? 0 : gridPanX,
              y: reducedMotion ? 0 : gridDollyY,
              transformOrigin: 'bottom center',
              backgroundImage:
                'linear-gradient(rgba(255,255,255,0.16) 1px, transparent 1px), linear-gradient(90deg, rgba(244,114,182,0.18) 1px, transparent 1px)',
              backgroundSize: '56px 56px',
              willChange: 'transform',
            }}
            className="w-[180%] -ml-[40%] h-[260%] -mt-[80%]"
          />
        </div>
      )}

      {/* Plane Z-4: Floating 3D Prismatic Star Gems (fastest foreground parallax!) */}
      {!isMobile &&
        !reducedMotion &&
        FLOATING_GEMS.map((gem, idx) => (
          <motion.div
            key={idx}
            style={{
              top: gem.top,
              left: gem.left,
              right: gem.right,
              x: gem.depth > 0 ? midRigX : nearRigX,
              y: gem.depth > 0 ? midPointerY : nearRigY,
              willChange: 'transform',
            }}
            className="absolute"
          >
            <motion.div
              animate={{
                y: [0, -14 * Math.abs(gem.depth), 0],
                rotateZ: [0, 180, 360],
                scale: [1, 1.12, 1],
              }}
              transition={{
                duration: 8 + idx * 1.4,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: gem.delay,
              }}
              style={{
                width: gem.size,
                height: gem.size,
                background: `radial-gradient(circle at 30% 30%, #ffffff, ${gem.color} 55%, rgba(0,0,0,0) 75%)`,
                transform: 'rotate(45deg)',
                borderRadius: '26%',
                opacity: 0.65,
              }}
            />
          </motion.div>
        ))}

      {/* Subtle architectural noise overlay (zero animation cost) */}
      <div className="absolute inset-0 studio-noise opacity-25" />
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  3. Scroll-Linked 3D Depth Section Wrapper                                 */
/* -------------------------------------------------------------------------- */

interface BirthdayParallaxSectionProps {
  id?: string;
  children: React.ReactNode;
  className?: string;
  isMobile: boolean;
  reducedMotion: boolean;
  tiltDirection?: 'left' | 'right' | 'forward';
}

export const BirthdayParallaxSection: React.FC<BirthdayParallaxSectionProps> = ({
  id,
  children,
  className = '',
  isMobile,
  reducedMotion,
  tiltDirection = 'forward',
}) => {
  if (isMobile || reducedMotion) {
    return (
      <section id={id} className={`relative ${className}`}>
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          {children}
        </motion.div>
      </section>
    );
  }

  const initialTransform =
    tiltDirection === 'left'
      ? { opacity: 0, y: 44, rotateY: -10, scale: 0.94 }
      : tiltDirection === 'right'
        ? { opacity: 0, y: 44, rotateY: 10, scale: 0.94 }
        : { opacity: 0, y: 48, rotateX: 12, scale: 0.93 };

  return (
    <section id={id} className={`relative ${className}`} style={{ perspective: '1400px' }}>
      <motion.div
        initial={initialTransform}
        whileInView={{ opacity: 1, y: 0, rotateX: 0, rotateY: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.16 }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        style={{ transformStyle: 'preserve-3d', willChange: 'transform, opacity' }}
      >
        {children}
      </motion.div>
    </section>
  );
};

/* -------------------------------------------------------------------------- */
/*  4. Interactive 3D Gift Box Reveal Portal                                  */
/* -------------------------------------------------------------------------- */

interface BirthdayGiftBox3DProps {
  recipientName: string;
  senderName: string;
  opening: boolean;
  onOpen: () => void;
  isMobile: boolean;
}

export const BirthdayGiftBox3D: React.FC<BirthdayGiftBox3DProps> = ({
  recipientName,
  senderName,
  opening,
  onOpen,
  isMobile,
}) => {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-1, 1], [10, -10]), { stiffness: 170, damping: 22 });
  const ry = useSpring(useTransform(mx, [-1, 1], [-14, 14]), { stiffness: 170, damping: 22 });

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-5 overflow-hidden"
      style={{
        background:
          'radial-gradient(ellipse 92% 78% at 50% 38%, #21113d 0%, #0d071b 58%, #04020a 100%)',
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.06 }}
      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
      onPointerMove={
        isMobile
          ? undefined
          : e => {
              mx.set((e.clientX / window.innerWidth) * 2 - 1);
              my.set((e.clientY / window.innerHeight) * 2 - 1);
            }
      }
    >
      {/* Subtle Ambient Portal Glow */}
      <motion.div
        aria-hidden="true"
        className="absolute w-[460px] h-[460px] sm:w-[580px] sm:h-[580px] rounded-full pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(246,223,154,0.22) 0%, rgba(168,85,247,0.14) 38%, rgba(0,0,0,0) 70%)',
        }}
        animate={opening ? { scale: 2.9, opacity: 0.95 } : { scale: [1, 1.09, 1], opacity: 0.72 }}
        transition={
          opening
            ? { duration: 0.78, ease: [0.16, 1, 0.3, 1] }
            : { duration: 4.4, repeat: Infinity, ease: 'easeInOut' }
        }
      />

      {/* Delicate Drifting Ambient Motes */}
      {!isMobile &&
        [
          { left: '22%', top: '28%', delay: 0, dur: 5.4, size: 4 },
          { left: '76%', top: '24%', delay: 0.8, dur: 6.2, size: 3.5 },
          { left: '16%', top: '64%', delay: 1.4, dur: 5.8, size: 3 },
          { left: '82%', top: '60%', delay: 0.4, dur: 6.6, size: 4.5 },
        ].map((m, i) => (
          <motion.span
            key={i}
            aria-hidden="true"
            style={{ left: m.left, top: m.top, width: m.size, height: m.size }}
            className="pointer-events-none absolute rounded-full bg-[#FCEBA7]/70"
            animate={{ y: [0, -18, 0], opacity: [0.25, 0.85, 0.25], scale: [0.9, 1.25, 0.9] }}
            transition={{ duration: m.dur, delay: m.delay, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))}

      <div className="relative z-10 w-full max-w-md flex flex-col items-center text-center">
        {/* Perfectly Centered Keepsake Gift Box */}
        <motion.button
          type="button"
          onClick={onOpen}
          disabled={opening}
          aria-label="Unwrap your surprise"
          className="relative mb-9 flex flex-col items-center justify-end focus:outline-none group"
          style={{ perspective: '950px', width: 200, height: 196 }}
          whileHover={opening ? undefined : { scale: 1.03 }}
          whileTap={{ scale: 0.96 }}
        >
          <motion.div
            style={{
              rotateX: isMobile ? 0 : rx,
              rotateY: isMobile ? 0 : ry,
              transformStyle: 'preserve-3d',
              willChange: 'transform',
            }}
            animate={
              opening
                ? { y: 6, scale: 1.06 }
                : { y: [0, -8, 0] }
            }
            transition={
              opening
                ? { duration: 0.42, ease: [0.22, 1, 0.36, 1] }
                : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
            }
            className="relative flex flex-col items-center justify-end"
          >
            {/* Expanding Golden Light Shaft (erupts from inside box when opened!) */}
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-12 w-32 h-52 rounded-full"
              style={{
                transformOrigin: '50% 100%',
                background:
                  'linear-gradient(to top, rgba(255,249,220,0.92) 0%, rgba(252,235,167,0.5) 45%, rgba(252,235,167,0) 100%)',
              }}
              initial={{ opacity: 0, scaleY: 0.1, scaleX: 0.4 }}
              animate={
                opening
                  ? { opacity: 1, scaleY: 2.35, scaleX: 2.2 }
                  : { opacity: 0, scaleY: 0.1, scaleX: 0.4 }
              }
              transition={{ duration: 0.62, ease: [0.16, 1, 0.3, 1] }}
            />

            {/* LID + SCULPTED BOW (shares exact flex vertical centerline — never shifts off-axis!) */}
            <motion.div
              className="relative z-20 flex flex-col items-center"
              style={{ transformOrigin: '50% 100%' }}
              animate={
                opening
                  ? { y: -118, rotateX: 52, rotateZ: -14, opacity: 0 }
                  : { y: [0, -2, 0], rotateZ: [0, 0.6, -0.6, 0] }
              }
              transition={
                opening
                  ? { duration: 0.68, ease: [0.16, 1, 0.3, 1] }
                  : { duration: 2.8, repeat: Infinity, ease: 'easeInOut' }
              }
            >
              {/* Sculpted Satin Gold Bow */}
              <div className="relative h-8 w-24 flex items-end justify-center -mb-1">
                {/* Left bow loop */}
                <div
                  className="w-9 h-7 rounded-[100%_100%_100%_20%] border border-[#FFF5C8]/80 shadow-md -mr-1.5"
                  style={{
                    background: 'linear-gradient(135deg, #FFF5C8 0%, #E5C158 55%, #A67C23 100%)',
                    transform: 'rotate(-16deg)',
                  }}
                />
                {/* Center knot */}
                <div
                  className="relative z-10 w-5 h-5 rounded-full border border-[#FFF8DA]/90 shadow-lg mb-0.5"
                  style={{
                    background: 'radial-gradient(circle at 35% 30%, #FFFBE5, #D4AF37 65%, #8A6728 100%)',
                  }}
                />
                {/* Right bow loop */}
                <div
                  className="w-9 h-7 rounded-[100%_100%_20%_100%] border border-[#FFF5C8]/80 shadow-md -ml-1.5"
                  style={{
                    background: 'linear-gradient(225deg, #FFF5C8 0%, #E5C158 55%, #A67C23 100%)',
                    transform: 'rotate(16deg)',
                  }}
                />
              </div>

              {/* Lid Bar (8px overhang on each side over the 128px box base = 144px) */}
              <div
                className="relative w-36 h-8 rounded-[10px] border border-[#F6DF9A]/45 flex items-center justify-center overflow-hidden"
                style={{
                  background: 'linear-gradient(160deg, #4b235a 0%, #2d143d 55%, #190c26 100%)',
                  boxShadow:
                    '0 10px 20px rgba(0,0,0,0.48), inset 0 1px 0 rgba(255,245,200,0.42)',
                }}
              >
                {/* Vertical satin ribbon aligned with base */}
                <div
                  className="w-6 h-full"
                  style={{
                    background: 'linear-gradient(90deg, #9C7422 0%, #FCEBA7 48%, #B88928 100%)',
                  }}
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent" />
              </div>
            </motion.div>

            {/* BOX BASE (exact 128px width centered directly underneath 144px lid!) */}
            <div
              className="relative z-10 w-32 h-[88px] -mt-[2px] rounded-b-2xl border border-t-0 border-[#F6DF9A]/35 overflow-hidden flex items-center justify-center"
              style={{
                background: 'linear-gradient(165deg, #3c1b4c 0%, #231032 58%, #13081e 100%)',
                boxShadow:
                  '0 28px 54px rgba(0,0,0,0.62), inset 0 6px 14px rgba(0,0,0,0.42), inset 0 -10px 24px rgba(246,223,154,0.08)',
              }}
            >
              {/* Soft shadow directly under lid lip */}
              <div className="absolute inset-x-0 top-0 h-2.5 bg-gradient-to-b from-black/55 to-transparent" />
              {/* Horizontal subtle cross-ribbon */}
              <div
                className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-3.5 opacity-90"
                style={{
                  background: 'linear-gradient(180deg, #B88928 0%, #FCEBA7 48%, #8F671B 100%)',
                }}
              />
              {/* Vertical center satin ribbon */}
              <div
                className="relative z-10 h-full w-6"
                style={{
                  background: 'linear-gradient(90deg, #9C7422 0%, #FCEBA7 48%, #B88928 100%)',
                }}
              />
              {/* Subtle travelling satin sheen (GPU transform only — zero layout thrash!) */}
              {!opening && (
                <motion.div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-2/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/18 to-transparent"
                  animate={{ x: ['-160%', '280%'] }}
                  transition={{ duration: 3.8, repeat: Infinity, repeatDelay: 1.8, ease: 'easeInOut' }}
                  style={{ willChange: 'transform' }}
                />
              )}
            </div>
          </motion.div>

          {/* Grounded Contact Reflection Shadow (breathes opposite the floating box!) */}
          <motion.div
            aria-hidden="true"
            className="mt-4 w-28 h-3 rounded-full pointer-events-none"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(0,0,0,0.68) 0%, rgba(246,223,154,0.16) 55%, rgba(0,0,0,0) 78%)',
            }}
            animate={opening ? { scale: 0.5, opacity: 0.1 } : { scale: [1, 0.86, 1], opacity: [0.85, 0.55, 0.85] }}
            transition={{ duration: opening ? 0.45 : 3.4, repeat: opening ? 0 : Infinity, ease: 'easeInOut' }}
          />
        </motion.button>

        {/* Mysterious Editorial Invitation Copy (ZERO spoilers / no mention of "3D") */}
        <motion.div
          animate={opening ? { opacity: 0, y: 14 } : { opacity: 1, y: 0 }}
          transition={{ duration: 0.42 }}
          className="space-y-2.5 flex flex-col items-center"
        >
          <p className="text-[10px] sm:text-[11px] font-sans uppercase tracking-[0.4em] text-[#F6DF9A]/85">
            A Little Secret
          </p>
          <h2 className="font-royal text-3xl sm:text-5xl font-semibold text-[#FFFDF7] tracking-[0.04em] leading-tight break-words max-w-[90vw]">
            For {recipientName}
          </h2>
          <p className="font-serif italic text-lg sm:text-xl text-[#FFF6E5]/75 max-w-xs leading-relaxed">
            {senderName} left something special waiting inside.
          </p>

          <motion.button
            type="button"
            onClick={onOpen}
            disabled={opening}
            whileHover={{ scale: 1.04, y: -1 }}
            whileTap={{ scale: 0.96 }}
            className="mt-5 inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full font-semibold text-sm text-[#140F22] bg-[#F6DF9A] hover:bg-[#FCEBA7] shadow-[0_14px_34px_rgba(246,223,154,0.28)] transition-colors"
          >
            <Sparkles className="w-4 h-4 text-[#8A6728]" />
            <span>Unwrap It</span>
          </motion.button>
        </motion.div>
      </div>
    </motion.div>
  );
};

/* -------------------------------------------------------------------------- */
/*  5. Interactive 3D Make-a-Wish Birthday Cake                               */
/* -------------------------------------------------------------------------- */

interface Birthday3DCakeArtifactProps {
  recipientName: string;
  onWishGranted: () => void;
}

export const Birthday3DCakeArtifact: React.FC<Birthday3DCakeArtifactProps> = ({
  recipientName,
  onWishGranted,
}) => {
  const [lit, setLit] = useState(true);
  const [wishedOnce, setWishedOnce] = useState(false);

  const handleBlowCandles = () => {
    if (lit) {
      setLit(false);
      setWishedOnce(true);
      onWishGranted();
    } else {
      setLit(true);
    }
  };

  return (
    <Tilt3DCard
      maxTilt={10}
      glareColor="rgba(253, 230, 138, 0.24)"
      className="max-w-xl mx-auto rounded-[1.75rem] sm:rounded-[2rem] p-5 sm:p-10 border border-white/15 bg-[#120b22]/88 sm:bg-transparent sm:bg-gradient-to-b sm:from-white/[0.09] sm:to-white/[0.03] sm:backdrop-blur-md text-center overflow-hidden"
    >
      <div className="space-y-1 mb-4 sm:mb-6">
        <span className="inline-block text-[10px] font-mono uppercase tracking-[0.28em] text-amber-200/90">
          Make a Wish
        </span>
        <h3 className="font-display text-xl sm:text-3xl font-bold text-white leading-snug">
          {lit ? 'Tap the Candles to Blow Them Out' : `Happy Birthday, ${recipientName}!`}
        </h3>
      </div>

      {/* Crisp Interactive Layered Cake SVG with 3D Shading & Animated Flames */}
      <button
        type="button"
        onClick={handleBlowCandles}
        className="relative mx-auto block w-52 sm:w-72 focus:outline-none group"
        aria-label={lit ? 'Blow out birthday candles' : 'Relight birthday candles'}
      >
        {/* Warm glow halo behind flames */}
        <motion.div
          aria-hidden="true"
          className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-28 rounded-full pointer-events-none"
          style={{
            background:
              'radial-gradient(circle, rgba(253,230,138,0.48) 0%, rgba(251,146,60,0.2) 45%, rgba(0,0,0,0) 75%)',
          }}
          animate={lit ? { opacity: [0.7, 1, 0.78], scale: [1, 1.08, 0.98] } : { opacity: 0, scale: 0.6 }}
          transition={{ duration: lit ? 1.8 : 0.4, repeat: lit ? Infinity : 0, ease: 'easeInOut' }}
        />

        <svg viewBox="0 0 280 220" className="w-full h-auto relative z-10 overflow-visible">
          <defs>
            <linearGradient id="plateGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#94a3b8" />
              <stop offset="50%" stopColor="#f8fafc" />
              <stop offset="100%" stopColor="#64748b" />
            </linearGradient>
            <linearGradient id="tierBottom" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#9d174d" />
              <stop offset="40%" stopColor="#f472b6" />
              <stop offset="75%" stopColor="#db2777" />
              <stop offset="100%" stopColor="#701a75" />
            </linearGradient>
            <linearGradient id="tierTop" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#6d28d9" />
              <stop offset="42%" stopColor="#c084fc" />
              <stop offset="75%" stopColor="#9333ea" />
              <stop offset="100%" stopColor="#4c1d95" />
            </linearGradient>
            <linearGradient id="creamIcing" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fffdf7" />
              <stop offset="100%" stopColor="#fde68a" />
            </linearGradient>
            <linearGradient id="flameGrad" x1="50%" y1="100%" x2="50%" y2="0%">
              <stop offset="0%" stopColor="#f97316" />
              <stop offset="55%" stopColor="#fde047" />
              <stop offset="100%" stopColor="#ffffff" />
            </linearGradient>
          </defs>

          {/* Pedestal Shadow */}
          <ellipse cx="140" cy="204" rx="108" ry="12" fill="rgba(0,0,0,0.45)" />
          {/* Pedestal Plate */}
          <ellipse cx="140" cy="196" rx="104" ry="14" fill="url(#plateGrad)" />
          <ellipse cx="140" cy="193" rx="96" ry="11" fill="#f1f5f9" />

          {/* Bottom Tier */}
          <path d="M58 140 L58 184 A82 14 0 0 0 222 184 L222 140 Z" fill="url(#tierBottom)" />
          <ellipse cx="140" cy="140" rx="82" ry="14" fill="#fbcfe8" />
          {/* Gold bead trim */}
          {[74, 92, 110, 128, 146, 164, 182, 200].map(cx => (
            <circle key={cx} cx={cx} cy={184 + (Math.abs(140 - cx) < 40 ? 6 : 2)} r="4" fill="#fde68a" />
          ))}

          {/* Cream frosting drips bottom tier */}
          <path
            d="M58 140 Q70 156 80 144 Q92 162 104 146 Q116 158 128 144 Q140 165 152 146 Q164 160 176 144 Q190 162 202 146 Q212 154 222 140 A82 14 0 0 0 58 140 Z"
            fill="url(#creamIcing)"
          />

          {/* Top Tier */}
          <path d="M84 96 L84 134 A56 11 0 0 0 196 134 L196 96 Z" fill="url(#tierTop)" />
          <ellipse cx="140" cy="96" rx="56" ry="11" fill="#f5d0fe" />
          <path
            d="M84 96 Q96 112 106 100 Q118 116 130 102 Q142 118 154 102 Q166 114 178 100 Q188 108 196 96 A56 11 0 0 0 84 96 Z"
            fill="url(#creamIcing)"
          />

          {/* 3 Striped Candles */}
          {[112, 140, 168].map((cx, i) => (
            <g key={cx}>
              <rect
                x={cx - 5}
                y={i === 1 ? 52 : 58}
                width="10"
                height={i === 1 ? 42 : 36}
                rx="3"
                fill={i === 1 ? '#fde68a' : i === 0 ? '#f9a8d4' : '#7dd3fc'}
                stroke="rgba(255,255,255,0.6)"
                strokeWidth="0.8"
              />
              <line x1={cx} y1={i === 1 ? 52 : 58} x2={cx} y2={i === 1 ? 45 : 51} stroke="#1f2937" strokeWidth="1.8" />

              {lit ? (
                <motion.g
                  animate={{
                    scaleY: [1, 1.18, 0.94, 1.12, 1],
                    scaleX: [1, 0.92, 1.06, 0.96, 1],
                    rotate: [-3, 4, -2, 3, -3],
                  }}
                  transition={{
                    duration: 1.1 + i * 0.2,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  style={{ transformOrigin: `${cx}px ${i === 1 ? 45 : 51}px` }}
                >
                  <path
                    d={`M${cx} ${i === 1 ? 22 : 28} C${cx + 8} ${i === 1 ? 34 : 40}, ${cx + 7} ${i === 1 ? 44 : 50}, ${cx} ${i === 1 ? 45 : 51} C${cx - 7} ${i === 1 ? 44 : 50}, ${cx - 8} ${i === 1 ? 34 : 40}, ${cx} ${i === 1 ? 22 : 28} Z`}
                    fill="url(#flameGrad)"
                  />
                </motion.g>
              ) : (
                <motion.path
                  initial={{ opacity: 0.85, y: 0 }}
                  animate={{ opacity: 0, y: -26 }}
                  transition={{ duration: 1.4, ease: 'easeOut' }}
                  d={`M${cx} ${i === 1 ? 44 : 50} Q${cx + 6} ${i === 1 ? 34 : 40} ${cx - 2} ${i === 1 ? 22 : 28}`}
                  stroke="rgba(255,255,255,0.65)"
                  strokeWidth="2.5"
                  fill="none"
                  strokeLinecap="round"
                />
              )}
            </g>
          ))}
        </svg>
      </button>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={handleBlowCandles}
          className="px-5 py-2.5 rounded-full text-xs font-bold tracking-wide transition-all flex items-center gap-2 border"
          style={
            lit
              ? {
                  background: 'linear-gradient(135deg, #fde68a, #f9a8d4)',
                  color: '#1e1b4b',
                  borderColor: 'rgba(255,255,255,0.6)',
                }
              : {
                  background: 'rgba(255,255,255,0.1)',
                  color: '#fde68a',
                  borderColor: 'rgba(253,230,138,0.4)',
                }
          }
        >
          {lit ? (
            <>
              <Sparkles className="w-3.5 h-3.5" /> Blow Out Candles
            </>
          ) : (
            <>
              <RotateCcw className="w-3.5 h-3.5" /> Relight Candles
            </>
          )}
        </button>

        {wishedOnce && !lit && (
          <motion.span
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-xs font-mono text-emerald-300"
          >
            ✨ Wish launched into the stars!
          </motion.span>
        )}
      </div>
    </Tilt3DCard>
  );
};

/* -------------------------------------------------------------------------- */
/*  6. 3D Memory Theater Carousel & Parallax Gallery Wall                     */
/* -------------------------------------------------------------------------- */

interface Birthday3DMemoryStageProps {
  photos: string[];
  recipientName: string;
  isMobile: boolean;
}

export const Birthday3DMemoryStage: React.FC<Birthday3DMemoryStageProps> = ({
  photos,
  recipientName,
  isMobile,
}) => {
  const [viewMode, setViewMode] = useState<'stage' | 'wall'>('stage');
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    if (viewMode !== 'stage' || !isPlaying || photos.length <= 1 || lightboxIdx !== null) return;
    const t = window.setInterval(() => {
      setActiveIdx(i => (i + 1) % photos.length);
    }, 3800);
    return () => clearInterval(t);
  }, [viewMode, isPlaying, photos.length, lightboxIdx]);

  if (photos.length === 0) return null;

  const prevIdx = (activeIdx - 1 + photos.length) % photos.length;
  const nextIdx = (activeIdx + 1) % photos.length;
  const wingOffset = isMobile ? 120 : 250;

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header + Mode Switch */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-7">
        <div className="text-center sm:text-left">
          <span className="block text-[10px] font-mono uppercase tracking-[0.28em] text-pink-300/90">
            3D Memory Reel
          </span>
          <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-white">
            Moments With {recipientName}
          </h2>
        </div>

        <div className="inline-flex gap-1 p-1 rounded-full bg-white/[0.08] border border-white/15">
          <button
            type="button"
            onClick={() => setViewMode('stage')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all ${
              viewMode === 'stage'
                ? 'bg-gradient-to-r from-pink-500 to-violet-500 text-white shadow'
                : 'text-white/65 hover:text-white'
            }`}
          >
            <Film className="w-3.5 h-3.5" />
            <span>3D Stage</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('wall')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all ${
              viewMode === 'wall'
                ? 'bg-gradient-to-r from-pink-500 to-violet-500 text-white shadow'
                : 'text-white/65 hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Depth Wall</span>
          </button>
        </div>
      </div>

      {viewMode === 'stage' ? (
        <div
          className="relative rounded-[2rem] border border-white/15 py-8 sm:py-10 px-4 sm:px-8 overflow-hidden select-none"
          style={{
            background:
              'linear-gradient(165deg, rgba(255,255,255,0.08) 0%, rgba(30,15,58,0.68) 60%, rgba(10,5,24,0.82) 100%)',
          }}
        >
          {/* Perspective Stage */}
          <div
            className="relative z-10 flex items-center justify-center min-h-[280px] sm:min-h-[370px]"
            style={{ perspective: '1500px', transformStyle: 'preserve-3d' }}
          >
            {/* Left Wing */}
            {photos.length > 1 && (
              <motion.button
                type="button"
                key={`left-${prevIdx}`}
                initial={{ opacity: 0, x: -wingOffset * 1.15, rotateY: 32, scale: 0.65 }}
                animate={{ opacity: 0.5, x: -wingOffset, rotateY: 26, scale: 0.74 }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => {
                  setIsPlaying(false);
                  setActiveIdx(prevIdx);
                }}
                aria-label="Previous memory"
                className="hidden sm:block absolute w-[235px] cursor-pointer z-10 hover:opacity-80 transition-opacity focus:outline-none"
              >
                <div className="rounded-2xl p-2 bg-white/10 border border-white/20 overflow-hidden shadow-2xl">
                  <AdaptiveImageCanvas src={photos[prevIdx]} alt="Previous memory" mode="natural" maxHeight="250px" />
                </div>
              </motion.button>
            )}

            {/* Right Wing */}
            {photos.length > 2 && (
              <motion.button
                type="button"
                key={`right-${nextIdx}`}
                initial={{ opacity: 0, x: wingOffset * 1.15, rotateY: -32, scale: 0.65 }}
                animate={{ opacity: 0.5, x: wingOffset, rotateY: -26, scale: 0.74 }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => {
                  setIsPlaying(false);
                  setActiveIdx(nextIdx);
                }}
                aria-label="Next memory"
                className="hidden sm:block absolute w-[235px] cursor-pointer z-10 hover:opacity-80 transition-opacity focus:outline-none"
              >
                <div className="rounded-2xl p-2 bg-white/10 border border-white/20 overflow-hidden shadow-2xl">
                  <AdaptiveImageCanvas src={photos[nextIdx]} alt="Next memory" mode="natural" maxHeight="250px" />
                </div>
              </motion.button>
            )}

            {/* Active Center Frame with Swipe */}
            <AnimatePresence exitBeforeEnter>
              <motion.div
                key={`center-${activeIdx}`}
                initial={{ opacity: 0, scale: 0.9, rotateY: 16 }}
                animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                exit={{ opacity: 0, scale: 0.92, rotateY: -16 }}
                transition={{ duration: 0.62, ease: [0.16, 1, 0.3, 1] }}
                drag={photos.length > 1 ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.22}
                onDragEnd={(_, info) => {
                  if (info.offset.x > 60) {
                    setIsPlaying(false);
                    setActiveIdx(prevIdx);
                  } else if (info.offset.x < -60) {
                    setIsPlaying(false);
                    setActiveIdx(nextIdx);
                  }
                }}
                className="relative z-30 w-full max-w-[320px] sm:max-w-[440px]"
              >
                <Tilt3DCard
                  maxTilt={11}
                  glareColor="rgba(249, 168, 212, 0.28)"
                  onClick={() => setLightboxIdx(activeIdx)}
                  className="cursor-pointer rounded-3xl p-2.5 sm:p-3.5 border border-white/25 bg-white/[0.08] shadow-[0_28px_64px_rgba(0,0,0,0.55)] group"
                >
                  <div className="relative rounded-2xl overflow-hidden bg-black/55 border border-white/15">
                    <AdaptiveImageCanvas
                      src={photos[activeIdx]}
                      alt={`Memory ${activeIdx + 1}`}
                      mode="natural"
                      maxHeight={isMobile ? '300px' : '380px'}
                      imgClassName="group-hover:scale-[1.02] transition-transform duration-700"
                    />
                    <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/55 border border-white/25 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Maximize2 className="w-3.5 h-3.5" />
                    </div>
                  </div>
                  <div className="mt-2.5 px-1.5 flex items-center justify-between text-xs text-white/80">
                    <span className="font-serif italic text-sm text-amber-100">
                      Memory 0{activeIdx + 1}
                    </span>
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-white/10 border border-white/15">
                      0{activeIdx + 1} / 0{photos.length}
                    </span>
                  </div>
                </Tilt3DCard>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Controls + Thumbnails */}
          {photos.length > 1 && (
            <div className="relative z-30 mt-6 flex flex-col items-center gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setActiveIdx(prevIdx);
                  }}
                  aria-label="Previous photo"
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsPlaying(p => !p)}
                  className="px-4 py-1.5 rounded-full text-xs font-semibold text-slate-950 flex items-center gap-1.5 shadow"
                  style={{
                    background: 'linear-gradient(120deg, #fde68a, #f9a8d4)',
                  }}
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                  <span>{isPlaying ? 'Pause' : 'Play'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setActiveIdx(nextIdx);
                  }}
                  aria-label="Next photo"
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap justify-center gap-2">
                {photos.map((url, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setActiveIdx(idx);
                    }}
                    className={`w-12 h-9 rounded-lg overflow-hidden border transition-all ${
                      idx === activeIdx
                        ? 'scale-110 border-amber-300 opacity-100 shadow-[0_0_12px_rgba(253,230,138,0.45)]'
                        : 'opacity-50 hover:opacity-85 border-white/15 scale-95'
                    }`}
                  >
                    <img src={url} alt={`Thumb ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {photos.map((url, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 24, rotateY: idx % 2 === 0 ? -8 : 8 }}
              whileInView={{ opacity: 1, y: 0, rotateY: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.65, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
              style={{ perspective: '1000px' }}
            >
              <Tilt3DCard
                maxTilt={10}
                glareColor="rgba(253,230,138,0.25)"
                onClick={() => setLightboxIdx(idx)}
                className="cursor-pointer rounded-2xl p-2.5 bg-white/[0.08] border border-white/20 shadow-xl group"
              >
                <div className="relative rounded-xl overflow-hidden bg-black/45">
                  <AdaptiveImageCanvas src={url} alt={`Memory ${idx + 1}`} mode="natural" maxHeight="340px" />
                </div>
                <div className="pt-2 px-1 flex items-center justify-between text-xs text-white/75">
                  <span className="font-serif italic text-amber-100">Memory 0{idx + 1}</span>
                  <Maximize2 className="w-3 h-3 opacity-60 group-hover:opacity-100" />
                </div>
              </Tilt3DCard>
            </motion.div>
          ))}
        </div>
      )}

      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {lightboxIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-[70] bg-black/90 backdrop-blur-xl flex items-center justify-center p-4"
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Close photo"
              className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
            <motion.img
              key={lightboxIdx}
              src={photos[lightboxIdx]}
              alt={`Memory ${lightboxIdx + 1}`}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              onClick={e => e.stopPropagation()}
              className="max-w-[92vw] max-h-[84vh] object-contain rounded-2xl border border-white/20 shadow-2xl"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

