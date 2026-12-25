import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Pause,
  RotateCcw,
  Maximize2,
  Minimize2,
  MapPin,
  Calendar,
  Heart,
  Sparkles,
  ChevronRight,
  Layers,
  X,
  Film,
} from 'lucide-react';
import { ColorTheme } from '../utils/colorTheme';
import AdaptiveImageCanvas from './ui/AdaptiveImageCanvas';
import {
  GoldFiligreeCorner,
  GoldCrownDivider,
  SilkBotanicalBloom3D,
  SilkBotanicalFoliage3D,
} from './RoyalOrnaments';
import { useTransparentCutoutInfo } from '../utils/useHasTransparentBg';
import { useIsMobile } from '../utils/useIsMobile';

const makeChamferClip = (cutPx: number) =>
  `polygon(${cutPx}px 0%, calc(100% - ${cutPx}px) 0%, 100% ${cutPx}px, 100% calc(100% - ${cutPx}px), calc(100% - ${cutPx}px) 100%, ${cutPx}px 100%, 0% calc(100% - ${cutPx}px), 0% ${cutPx}px)`;

interface FilmPortraitSlotProps {
  src: string;
  alt: string;
  isTransparent: boolean;
  isMobile: boolean;
  animateProps: Record<string, any>;
}

const FilmPortraitSlot: React.FC<FilmPortraitSlotProps> = ({
  src,
  alt,
  isTransparent,
  isMobile,
  animateProps,
}) => (
  <motion.div
    animate={animateProps}
    transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
    className="absolute bottom-7 sm:bottom-9 h-[38vh] sm:h-[52vh] w-[42vw] max-w-[168px] sm:max-w-none sm:w-[290px] md:w-[320px] flex items-end justify-center"
  >
    <div
      className={
        isTransparent
          ? 'relative w-full h-full flex items-end justify-center'
          : 'relative w-full h-full p-1 sm:p-1.5 bg-gradient-to-b from-[#D4AF37]/75 via-[#F6DF9A]/45 to-[#8A6728]/65 shadow-[0_24px_60px_rgba(0,0,0,0.75)] flex items-end justify-center'
      }
      style={
        isTransparent
          ? {
              WebkitMaskImage:
                'linear-gradient(to bottom, #000000 0%, #000000 76%, rgba(0,0,0,0.45) 91%, rgba(0,0,0,0) 100%)',
              maskImage:
                'linear-gradient(to bottom, #000000 0%, #000000 76%, rgba(0,0,0,0.45) 91%, rgba(0,0,0,0) 100%)',
            }
          : {
              clipPath: makeChamferClip(14),
              WebkitMaskImage:
                'linear-gradient(to bottom, #000000 0%, #000000 80%, rgba(0,0,0,0.5) 94%, rgba(0,0,0,0) 100%)',
              maskImage:
                'linear-gradient(to bottom, #000000 0%, #000000 80%, rgba(0,0,0,0.5) 94%, rgba(0,0,0,0) 100%)',
            }
      }
    >
      <img
        src={src}
        alt={alt}
        draggable={false}
        onContextMenu={e => e.preventDefault()}
        onDragStart={e => e.preventDefault()}
        style={
          isTransparent
            ? {
                filter: isMobile
                  ? 'drop-shadow(0 12px 18px rgba(0, 0, 0, 0.65))'
                  : 'drop-shadow(0 20px 32px rgba(0, 0, 0, 0.72)) drop-shadow(0 0 24px rgba(252, 235, 167, 0.22))',
              }
            : undefined
        }
        className={
          isTransparent
            ? 'h-full w-auto max-w-full object-contain object-bottom select-none'
            : 'w-full h-full object-cover object-top bg-[#17100C]/90 select-none'
        }
      />
    </div>
  </motion.div>
);

export interface CinematicWeddingFilmProps {
  maleName: string;
  femaleName: string;
  marriageDate: string;
  place: string;
  mapVenue?: string;
  additionalInfo?: string;
  maleImage?: string | null;
  femaleImage?: string | null;
  loveImages?: string[];
  theme: ColorTheme;
  onExploreInteractive?: () => void;
  onFilmComplete?: () => void;
  onClose?: () => void;
  isPreviewModal?: boolean;
  fullScreen?: boolean;
  paused?: boolean;
  hideControls?: boolean;
}

interface CinemaCanvasProps {
  theme: ColorTheme;
  actIndex: number;
  paused?: boolean;
  isMobile?: boolean;
}

const CinemaProceduralCanvas: React.FC<CinemaCanvasProps> = ({
  theme,
  actIndex,
  paused = false,
  isMobile = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const actRef = useRef(actIndex);
  actRef.current = actIndex;

  useEffect(() => {
    if (paused) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const palette = [theme.primary, theme.secondary, theme.accent, '#fde68a', '#ffffff'];

    // Depth particles (stars + bokeh + petals) — lighter count & no shadowBlur on mobile
    const COUNT = isMobile ? 18 : 75;
    const particles = Array.from({ length: COUNT }, (_, i) => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      z: 0.2 + Math.random() * 0.8,
      r: i % 5 === 0 ? 3 + Math.random() * 5 : 0.9 + Math.random() * 2.2,
      vx: (Math.random() - 0.5) * 0.45,
      vy: -(0.18 + Math.random() * 0.65),
      phase: Math.random() * Math.PI * 2,
      color: palette[i % palette.length],
      isBokeh: isMobile ? false : i % 5 === 0,
    }));

    let time = 0;
    let raf = 0;
    let lastDraw = 0;

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (isMobile && now - lastDraw < 33) return;
      lastDraw = now;

      time += isMobile ? 0.022 : 0.014;
      const w = canvas.width;
      const h = canvas.height;
      const currentAct = actRef.current;
      ctx.clearRect(0, 0, w, h);

      // Sweeping Volumetric God-Rays
      const rayCount = isMobile ? 2 : 4;
      for (let i = 0; i < rayCount; i++) {
        const angle = Math.sin(time * 0.4 + i * 1.4) * 0.25 + (i % 2 === 0 ? -0.35 : 0.35);
        const originX = w * (isMobile ? 0.3 + i * 0.4 : 0.2 + i * 0.2);
        const rayWidth = w * 0.22;

        ctx.save();
        ctx.translate(originX, -40);
        ctx.rotate(angle);
        const grad = ctx.createLinearGradient(0, 0, 0, h * 1.2);
        grad.addColorStop(0, `rgba(${theme.glow}, ${currentAct === 5 ? 0.16 : 0.09})`);
        grad.addColorStop(0.6, `rgba(${theme.glow}, 0.02)`);
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(-rayWidth * 0.25, 0);
        ctx.lineTo(rayWidth * 0.25, 0);
        ctx.lineTo(rayWidth * 1.4, h * 1.3);
        ctx.lineTo(-rayWidth * 1.4, h * 1.3);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Orbiting Golden Rings in Union / Finale acts (desktop / lightweight skip on low-power mobile)
      if (!isMobile && (currentAct === 2 || currentAct === 5)) {
        const cx = w / 2;
        const cy = h / 2;
        const baseRadius = Math.min(w, h) * 0.26;
        for (let rIdx = 0; rIdx < 2; rIdx++) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(time * (rIdx === 0 ? 0.2 : -0.15));
          ctx.strokeStyle = rIdx === 0 ? theme.primary : theme.secondary;
          ctx.globalAlpha = 0.18;
          ctx.lineWidth = 1.4;
          ctx.setLineDash([8, 14]);
          ctx.beginPath();
          ctx.ellipse(0, 0, baseRadius * (1 + rIdx * 0.25), baseRadius * (0.65 + rIdx * 0.2), 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Depth Particles
      const speedBoost = currentAct === 5 ? 1.5 : currentAct === 2 ? 1.25 : 1;
      for (const p of particles) {
        p.x += (p.vx + Math.sin(time + p.phase) * 0.22) * p.z * speedBoost;
        p.y += p.vy * p.z * speedBoost;

        if (p.y < -20) {
          p.y = h + 20;
          p.x = Math.random() * w;
        }
        if (p.x < -20) p.x = w + 20;
        if (p.x > w + 20) p.x = -20;

        const pulse = 0.35 + 0.5 * (0.5 + 0.5 * Math.sin(time * 2 + p.phase));
        ctx.save();
        ctx.globalAlpha = p.isBokeh ? pulse * 0.28 : pulse * 0.8;
        ctx.fillStyle = p.color;
        if (!p.isBokeh && !isMobile) {
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 10;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [theme, paused, isMobile]);

  return <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-0" aria-hidden="true" />;
};

const KEN_BURNS_VARIANTS = [
  { initial: { scale: 1.0, x: '-2%', y: '1%' }, animate: { scale: 1.14, x: '2%', y: '-2%' } },
  { initial: { scale: 1.12, x: '2%', y: '-1%' }, animate: { scale: 1.0, x: '-2%', y: '2%' } },
  { initial: { scale: 1.02, x: '0%', y: '2%' }, animate: { scale: 1.15, x: '-1.5%', y: '-2%' } },
  { initial: { scale: 1.14, x: '-2%', y: '0%' }, animate: { scale: 1.02, x: '2%', y: '1%' } },
];

export const CinematicWeddingFilm: React.FC<CinematicWeddingFilmProps> = ({
  maleName,
  femaleName,
  marriageDate,
  place,
  mapVenue,
  additionalInfo,
  maleImage,
  femaleImage,
  loveImages = [],
  theme,
  onExploreInteractive,
  onFilmComplete,
  onClose,
  isPreviewModal = false,
  fullScreen = false,
  paused = false,
  hideControls = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const completedOnceRef = useRef(false);
  const isMobile = useIsMobile();
  const [isPlaying, setIsPlaying] = useState(!paused);
  const [playSession, setPlaySession] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const maleCutout = useTransparentCutoutInfo(maleImage);
  const femaleCutout = useTransparentCutoutInfo(femaleImage);
  const resolvedMaleImg = maleCutout.trimmedSrc || maleImage || '';
  const resolvedFemaleImg = femaleCutout.trimmedSrc || femaleImage || '';

  const safeMale = maleName.trim() || 'Groom';
  const safeFemale = femaleName.trim() || 'Bride';
  const safePlace = place.trim() || 'Wedding Venue';

  const formattedDate = useMemo(() => {
    if (!marriageDate) return 'Save The Date';
    return new Date(marriageDate).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }, [marriageDate]);

  const countdownLabel = useMemo(() => {
    if (!marriageDate) return 'Celebration Awaits';
    const diff = Math.ceil(
      (new Date(marriageDate).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / (1000 * 60 * 60 * 24)
    );
    if (diff > 1) return `${diff} Days Remaining`;
    if (diff === 1) return 'Tomorrow!';
    if (diff === 0) return 'Today Is The Day!';
    return 'Sacred Union';
  }, [marriageDate]);

  const acts = useMemo(() => {
    const storyDuration = loveImages.length > 0 ? Math.max(4.5, loveImages.length * 3.8) : 4.5;
    return [
      { id: 'overture', label: 'I · Overture', duration: 4.0 },
      { id: 'souls', label: 'II · Hero & Heroine', duration: 6.0 },
      { id: 'union', label: 'III · The Union', duration: 4.5 },
      { id: 'story', label: 'IV · Story', duration: storyDuration },
      { id: 'venue', label: 'V · Save The Date', duration: 4.5 },
      { id: 'finale', label: 'VI · Invitation', duration: 5.0 },
    ];
  }, [loveImages.length]);

  const totalDuration = useMemo(() => acts.reduce((acc, a) => acc + a.duration, 0), [acts]);
  const [elapsed, setElapsed] = useState(0);

  // Reset & start cleanly from frame 0 whenever transitioning from preloaded standby -> active playback
  useEffect(() => {
    if (paused) {
      setIsPlaying(false);
      setElapsed(0);
      completedOnceRef.current = false;
      return;
    }
    completedOnceRef.current = false;
    setElapsed(0);
    setIsPlaying(true);
    setPlaySession(s => s + 1);
  }, [paused]);

  // Smooth film clock
  useEffect(() => {
    if (paused || !isPlaying) return;
    const stepMs = 50;
    const interval = setInterval(() => {
      setElapsed(prev => {
        if (prev + stepMs / 1000 >= totalDuration) {
          setIsPlaying(false);
          return totalDuration;
        }
        return prev + stepMs / 1000;
      });
    }, stepMs);
    return () => clearInterval(interval);
  }, [paused, isPlaying, totalDuration]);

  // Automatically transition from completed film to the interactive 3D invitation
  useEffect(() => {
    if (paused || !onFilmComplete || elapsed < totalDuration || completedOnceRef.current) return;
    completedOnceRef.current = true;
    const timer = window.setTimeout(() => {
      onFilmComplete();
    }, 900);
    return () => clearTimeout(timer);
  }, [paused, onFilmComplete, elapsed, totalDuration]);

  // Determine current act & progress inside act
  const { actIndex, actElapsed, actProgress } = useMemo(() => {
    let acc = 0;
    for (let i = 0; i < acts.length; i++) {
      const end = acc + acts[i].duration;
      if (elapsed < end || i === acts.length - 1) {
        const local = Math.max(0, elapsed - acc);
        return {
          actIndex: i,
          actElapsed: local,
          actProgress: Math.min(1, local / acts[i].duration),
        };
      }
      acc = end;
    }
    return { actIndex: 0, actElapsed: 0, actProgress: 0 };
  }, [acts, elapsed]);

  // Which love image is active during Act 3 (Story)
  const storyPhotoIndex = useMemo(() => {
    if (loveImages.length <= 1) return 0;
    const slice = acts[3].duration / loveImages.length;
    return Math.min(loveImages.length - 1, Math.floor(actElapsed / slice));
  }, [loveImages.length, acts, actElapsed]);

  // 3-beat Hero -> Heroine -> Transform phase during Act 1
  const heroBeat: 'hero' | 'heroine' | 'united' =
    actElapsed < 2.0 ? 'hero' : actElapsed < 4.0 ? 'heroine' : 'united';

  const jumpToAct = useCallback(
    (index: number) => {
      let target = 0;
      for (let i = 0; i < index; i++) {
        target += acts[i].duration;
      }
      setElapsed(target + 0.05);
      setIsPlaying(true);
    },
    [acts]
  );

  const handleReplay = () => {
    completedOnceRef.current = false;
    setElapsed(0);
    setIsPlaying(true);
    setPlaySession(s => s + 1);
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && containerRef.current?.requestFullscreen) {
        await containerRef.current.requestFullscreen();
        setIsFullscreen(true);
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      // ignore fullscreen denial
    }
  };

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const storyTitles = [
    { tag: 'Chapter I', title: 'Where It All Began', sub: 'Two paths crossing in destiny' },
    { tag: 'Chapter II', title: 'Moments We Treasure', sub: 'Laughter woven into memories' },
    { tag: 'Chapter III', title: 'Written in the Stars', sub: 'Promises made for a lifetime' },
    { tag: 'Chapter IV', title: 'Forever Starts Now', sub: 'Join us as we become one' },
  ];

  const preloadList = useMemo(
    () => [maleImage, femaleImage, ...loveImages].filter((u): u is string => Boolean(u)),
    [maleImage, femaleImage, loveImages]
  );

  const blendedFinaleImages = useMemo(
    () => Array.from(new Set([resolvedMaleImg, resolvedFemaleImg, ...loveImages].filter(Boolean))),
    [resolvedMaleImg, resolvedFemaleImg, loveImages]
  );

  return (
    <div
      ref={containerRef}
      aria-hidden={paused || undefined}
      className={`${
        paused
          ? 'fixed inset-0 -z-10 opacity-0 pointer-events-none'
          : isPreviewModal || fullScreen
          ? 'fixed inset-0 z-[140] w-screen h-[100dvh]'
          : 'relative w-full min-h-screen'
      } bg-[#05050b] text-white overflow-hidden flex flex-col justify-between select-none transition-opacity duration-500`}
      style={{
        background: `radial-gradient(circle at 50% 45%, rgba(${theme.glow}, 0.22), #05050b 70%)`,
      }}
    >
      {/* Hidden Pre-Warmed Raster Cache So Act Portraits & Gallery Zero-Lag */}
      <div className="sr-only" aria-hidden="true">
        {preloadList.map((src, i) => (
          <img key={`${src}-${i}`} src={src} alt="" loading="eager" decoding="async" />
        ))}
      </div>

      {/* Procedural Animated Graphics Canvas */}
      <CinemaProceduralCanvas theme={theme} actIndex={actIndex} paused={paused} isMobile={isMobile} />

      {/* Subtle Film Grain + Vignette */}
      <div
        className="absolute inset-0 pointer-events-none z-10"
        style={{
          background: 'radial-gradient(circle at center, transparent 48%, rgba(0,0,0,0.75) 100%)',
        }}
      />

      {/* TOP CINEMA LETTERBOX BAR (hidden during clean auto-play) */}
      {!hideControls && (
        <div className="relative z-30 h-14 sm:h-16 bg-black/85 backdrop-blur-md border-b border-white/10 px-4 sm:px-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/15">
              <span className={`w-2 h-2 rounded-full ${isPlaying ? 'bg-rose-500 animate-pulse' : 'bg-white/40'}`} />
              <Film className="w-3.5 h-3.5 text-white/75" />
              <span className="text-[11px] font-mono uppercase tracking-widest text-white/85 hidden sm:inline">
                Cinema Film
              </span>
            </div>
            <span className="text-xs font-mono text-white/60 truncate">{acts[actIndex]?.label}</span>
          </div>

          <div className="flex items-center gap-2">
            {onExploreInteractive && (
              <button
                type="button"
                onClick={onExploreInteractive}
                className="px-3 sm:px-4 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-white flex items-center gap-1.5 transition-colors"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>3D Card View</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white transition-colors"
                aria-label="Close cinema preview"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* CENTER ANIMATED CINEMA STAGE */}
      <div key={playSession} className="relative z-20 flex-1 flex items-center justify-center px-4 sm:px-8 py-6 overflow-hidden">
        {!paused && (
          <AnimatePresence exitBeforeEnter>
          {/* ACT 0: OVERTURE */}
          {actIndex === 0 && (
            <motion.div
              key="act-overture"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.08 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="text-center max-w-3xl mx-auto space-y-6"
            >
              {/* Animated SVG Crest Drawing */}
              <div className="w-28 h-28 mx-auto relative flex items-center justify-center">
                <svg viewBox="0 0 120 120" className="w-full h-full">
                  <motion.circle
                    cx="60"
                    cy="60"
                    r="50"
                    fill="none"
                    stroke={theme.primary}
                    strokeWidth="1.5"
                    initial={{ pathLength: 0, opacity: 0.3 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 2.2, ease: 'easeInOut' }}
                  />
                  <motion.circle
                    cx="60"
                    cy="60"
                    r="40"
                    fill="none"
                    stroke={theme.secondary}
                    strokeWidth="1"
                    strokeDasharray="4 6"
                    initial={{ pathLength: 0, rotate: 0 }}
                    animate={{ pathLength: 1, rotate: 90 }}
                    transition={{ duration: 2.8, ease: 'easeInOut' }}
                  />
                </svg>
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.8, type: 'spring' }}
                  className="absolute"
                >
                  <Heart className="w-8 h-8" style={{ color: theme.primary, fill: theme.primary }} />
                </motion.div>
              </div>

              <motion.p
                initial={{ opacity: 0, letterSpacing: '0.5em' }}
                animate={{ opacity: 1, letterSpacing: '0.32em' }}
                transition={{ duration: 1.4, delay: 0.3 }}
                className="text-xs sm:text-sm font-mono uppercase text-white/75"
              >
                Together With Their Families
              </motion.p>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, delay: 0.7 }}
                className="font-serif italic text-3xl sm:text-5xl md:text-6xl text-white/95 leading-tight"
              >
                A Sacred Celebration of Love
              </motion.h1>

              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1.2, delay: 1.1 }}
                className="w-40 h-px mx-auto"
                style={{ background: `linear-gradient(90deg, transparent, ${theme.primary}, ${theme.secondary}, transparent)` }}
              />
            </motion.div>
          )}

          {/* ACT 1: EXPANSIVE UNCROPPED HERO & HEROINE CINEMA SHOWCASE */}
          {actIndex === 1 && (
            <motion.div
              key="act-souls"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.04 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-6xl mx-auto relative flex flex-col items-center justify-center"
              style={{ perspective: '1600px' }}
            >
              {/* Atmospheric Open Mughal Filigree Arch Halo (never clips/crops the images) */}
              <svg
                viewBox="0 0 800 540"
                className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 mx-auto w-[96%] max-w-[820px] h-[66vh] opacity-35"
                fill="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="filmArchGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FFF4CA" stopOpacity="0.9" />
                    <stop offset="50%" stopColor="#D4AF37" stopOpacity="0.7" />
                    <stop offset="100%" stopColor="#8A6728" stopOpacity="0.2" />
                  </linearGradient>
                </defs>
                <path
                  d="M400 18 C430 56, 472 72, 514 68 C556 64, 596 96, 602 140 C650 152, 684 198, 678 248 C720 272, 742 326, 720 382 C734 422, 724 472, 698 518 L102 518 C76 472, 66 422, 80 382 C58 326, 80 272, 122 248 C116 198, 150 152, 198 140 C204 96, 244 64, 286 68 C328 72, 370 56, 400 18 Z"
                  stroke="url(#filmArchGlow)"
                  strokeWidth="1.8"
                  fill="rgba(252, 235, 167, 0.04)"
                />
                <path
                  d="M400 38 C426 70, 464 84, 502 80 C540 76, 576 106, 582 146 C624 156, 654 198, 648 244 C686 266, 706 314, 686 364"
                  stroke="url(#filmArchGlow)"
                  strokeWidth="0.9"
                  strokeDasharray="6 8"
                  opacity="0.65"
                />
              </svg>

              {/* Soft Radial Gold Luminescence (Desktop only for mobile perf) */}
              {!isMobile && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[78vw] max-w-[680px] h-[52vh] rounded-full blur-3xl opacity-30"
                  style={{
                    background: `radial-gradient(circle, rgba(252,235,167,0.55) 0%, rgba(${theme.glow},0.18) 52%, transparent 78%)`,
                  }}
                />
              )}

              {/* Accent Silk Flowers Orbiting Perimeter */}
              <motion.div
                aria-hidden="true"
                animate={{ y: [0, -8, 0], rotate: [-12, -4, -12] }}
                transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut' }}
                className="hidden sm:block pointer-events-none absolute left-[6%] top-[12%] w-16 h-20 z-10 opacity-85"
              >
                <SilkBotanicalFoliage3D species="olive" className="w-full h-full" />
              </motion.div>
              <motion.div
                aria-hidden="true"
                animate={{ y: [0, 8, 0], rotate: [10, 2, 10] }}
                transition={{ duration: 5.8, repeat: Infinity, ease: 'easeInOut' }}
                className="hidden sm:block pointer-events-none absolute right-[6%] bottom-[16%] w-16 h-16 z-10 opacity-85"
              >
                <SilkBotanicalBloom3D species="peony" className="w-full h-full" />
              </motion.div>

              {/* Top Editorial Callout */}
              <div className="relative z-30 mb-3 text-center">
                <span
                  className="inline-flex items-center gap-2 px-4 py-1 bg-[#140E0B]/70 backdrop-blur-md border border-[#D4AF37]/50 text-[11px] font-mono uppercase tracking-[0.28em] text-[#FCEBA7]"
                  style={{ clipPath: makeChamferClip(8) }}
                >
                  {heroBeat === 'hero'
                    ? `★ ${safeMale}`
                    : heroBeat === 'heroine'
                    ? `★ ${safeFemale}`
                    : `${safeMale}  &  ${safeFemale}`}
                </span>
              </div>

              {/* Expansive Uniform-Height Couple Portraits Stage + Royal Bottom Mask Plinth */}
              <div className="relative z-20 w-full h-[46vh] sm:h-[62vh] flex items-end justify-center">
                {resolvedMaleImg && (
                  <FilmPortraitSlot
                    src={resolvedMaleImg}
                    alt={safeMale}
                    isTransparent={maleCutout.isTransparent}
                    isMobile={isMobile}
                    animateProps={
                      !resolvedFemaleImg
                        ? { x: 0, scale: isMobile ? 1 : 1.04, opacity: 1, zIndex: 30, filter: 'blur(0px)' }
                        : heroBeat === 'hero'
                        ? { x: 0, scale: isMobile ? 1.02 : 1.06, opacity: 1, zIndex: 30, filter: 'blur(0px)' }
                        : heroBeat === 'heroine'
                        ? {
                            x: isMobile ? -76 : -230,
                            scale: isMobile ? 0.68 : 0.74,
                            opacity: 0.3,
                            zIndex: 10,
                            filter: isMobile ? 'blur(0px)' : 'blur(2px)',
                          }
                        : {
                            x: isMobile ? -66 : -160,
                            scale: isMobile ? 0.92 : 0.96,
                            opacity: 1,
                            zIndex: 25,
                            filter: 'blur(0px)',
                          }
                    }
                  />
                )}

                {resolvedFemaleImg && (
                  <FilmPortraitSlot
                    src={resolvedFemaleImg}
                    alt={safeFemale}
                    isTransparent={femaleCutout.isTransparent}
                    isMobile={isMobile}
                    animateProps={
                      !resolvedMaleImg
                        ? { x: 0, scale: isMobile ? 1 : 1.04, opacity: 1, zIndex: 30, filter: 'blur(0px)' }
                        : heroBeat === 'heroine'
                        ? { x: 0, scale: isMobile ? 1.02 : 1.06, opacity: 1, zIndex: 30, filter: 'blur(0px)' }
                        : heroBeat === 'hero'
                        ? {
                            x: isMobile ? 76 : 230,
                            scale: isMobile ? 0.68 : 0.74,
                            opacity: 0.3,
                            zIndex: 10,
                            filter: isMobile ? 'blur(0px)' : 'blur(2px)',
                          }
                        : {
                            x: isMobile ? 66 : 160,
                            scale: isMobile ? 0.92 : 0.96,
                            opacity: 1,
                            zIndex: 25,
                            filter: 'blur(0px)',
                          }
                    }
                  />
                )}

                {/* Sculpted Architectural Filigree Pedestal Mask Anchoring Bottom Cutout Baseline */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex flex-col items-center"
                >
                  {/* Soft Atmospheric Golden Mist Across Waistline Join */}
                  <div
                    className="w-[84%] max-w-[640px] h-10 sm:h-12 -mb-5 rounded-full opacity-65"
                    style={{
                      background:
                        'radial-gradient(ellipse at center, rgba(252,235,167,0.34) 0%, rgba(212,175,55,0.18) 45%, transparent 75%)',
                    }}
                  />

                  {/* Layered Brass & Burgundy Architectural Plinth Rail */}
                  <div className="relative w-[92%] max-w-[620px] flex flex-col items-center">
                    <svg
                      viewBox="0 0 600 44"
                      className="w-full h-7 sm:h-9 drop-shadow-[0_6px_14px_rgba(0,0,0,0.65)]"
                      preserveAspectRatio="none"
                      fill="none"
                    >
                      <defs>
                        <linearGradient id="plinthGoldRim" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#8A6728" stopOpacity="0" />
                          <stop offset="18%" stopColor="#D4AF37" />
                          <stop offset="50%" stopColor="#FFF4CA" />
                          <stop offset="82%" stopColor="#D4AF37" />
                          <stop offset="100%" stopColor="#8A6728" stopOpacity="0" />
                        </linearGradient>
                        <linearGradient id="plinthBaseFill" x1="50%" y1="0%" x2="50%" y2="100%">
                          <stop offset="0%" stopColor="#3D1622" stopOpacity="0.96" />
                          <stop offset="100%" stopColor="#17080D" stopOpacity="0.98" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M 24 26 L 236 26 L 266 10 L 300 4 L 334 10 L 364 26 L 576 26 L 552 40 L 48 40 Z"
                        fill="url(#plinthBaseFill)"
                        stroke="url(#plinthGoldRim)"
                        strokeWidth="1.6"
                      />
                      <path
                        d="M 60 32 L 245 32 L 274 17 L 300 12 L 326 17 L 355 32 L 540 32"
                        stroke="rgba(255, 244, 202, 0.45)"
                        strokeWidth="0.9"
                      />
                    </svg>

                    {/* Centered Chamfered Royal Crest Cartouche */}
                    <div
                      className="-mt-6 sm:-mt-7 px-5 sm:px-7 py-1 sm:py-1.5 bg-gradient-to-b from-[#2E111A] to-[#16070B] border border-[#D4AF37]/80 shadow-[0_8px_24px_rgba(0,0,0,0.75)]"
                      style={{ clipPath: makeChamferClip(9) }}
                    >
                      <span className="font-royal text-[11px] sm:text-sm font-bold tracking-[0.2em] text-[#FCEBA7]">
                        {heroBeat === 'hero'
                          ? safeMale
                          : heroBeat === 'heroine'
                          ? safeFemale
                          : `${safeMale} ♥ ${safeFemale}`}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* ACT 2: THE UNION (FACETED OCTAGONAL MEDALLIONS & CALLIGRAPHY SWEEP) */}
          {actIndex === 2 && (
            <motion.div
              key="act-union"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.08 }}
              transition={{ duration: 0.9 }}
              className="text-center max-w-4xl mx-auto space-y-6 relative"
            >
              {(resolvedMaleImg || resolvedFemaleImg) && (
                <motion.div
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 1, type: 'spring' }}
                  className="flex items-center justify-center gap-4 sm:gap-6 mb-2"
                >
                  {resolvedMaleImg && (
                    <div
                      className="w-28 h-32 sm:w-36 sm:h-40 p-[2px] shadow-2xl"
                      style={{
                        clipPath: makeChamferClip(18),
                        background: 'linear-gradient(135deg, #FFF4CA, #D4AF37, #8A6728)',
                      }}
                    >
                      <div
                        className="w-full h-full bg-[#1C120C]/85 flex items-center justify-center overflow-hidden p-1"
                        style={{ clipPath: makeChamferClip(16) }}
                      >
                        <img
                          src={resolvedMaleImg}
                          alt={safeMale}
                          draggable={false}
                          onContextMenu={e => e.preventDefault()}
                          className="w-full h-full object-contain"
                        />
                      </div>
                    </div>
                  )}
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
                    className="w-11 h-11 rotate-45 bg-[#2A1B12]/90 border border-[#D4AF37]/75 flex items-center justify-center z-10 shadow-xl flex-shrink-0"
                  >
                    <Sparkles className="w-5 h-5 text-[#FCEBA7] -rotate-45" />
                  </motion.div>
                  {resolvedFemaleImg && (
                    <div
                      className="w-28 h-32 sm:w-36 sm:h-40 p-[2px] shadow-2xl"
                      style={{
                        clipPath: makeChamferClip(18),
                        background: 'linear-gradient(135deg, #F6DF9A, #D4AF37, #8A6728)',
                      }}
                    >
                      <div
                        className="w-full h-full bg-[#1C120C]/85 flex items-center justify-center overflow-hidden p-1"
                        style={{ clipPath: makeChamferClip(16) }}
                      >
                        <img
                          src={resolvedFemaleImg}
                          alt={safeFemale}
                          draggable={false}
                          onContextMenu={e => e.preventDefault()}
                          className="w-full h-full object-contain"
                        />
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              <motion.h1
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 1 }}
                className="font-script text-6xl sm:text-8xl md:text-9xl leading-none py-2"
                style={{
                  background: `linear-gradient(135deg, ${theme.primary}, #ffffff, ${theme.secondary})`,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                {safeMale} &amp; {safeFemale}
              </motion.h1>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.9, duration: 0.9 }}
                className="font-serif italic text-xl sm:text-3xl text-white/85"
              >
                Are Tying the Knot
              </motion.p>
            </motion.div>
          )}

          {/* ACT 3: 3D SPATIAL HEIRLOOM IMAGE SHOW (FULL-ASPECT + FLANKING DEPTH REELS) */}
          {actIndex === 3 && (
            <motion.div
              key="act-story"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.85 }}
              className="relative w-full max-w-6xl mx-auto"
            >
              {loveImages.length > 0 ? (
                <div className="relative flex flex-col items-center justify-center py-2">
                  {/* Soft Full-Stage Ambient Backdrop Glow Derived From Active Photo (Desktop only) */}
                  {!isMobile && (
                    <motion.img
                      key={`aura-${storyPhotoIndex}`}
                      src={loveImages[storyPhotoIndex]}
                      alt=""
                      aria-hidden="true"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 0.24 }}
                      transition={{ duration: 0.9 }}
                      className="pointer-events-none fixed inset-0 w-full h-full object-cover scale-125 blur-3xl saturate-125"
                    />
                  )}

                  {/* Spatial 3D Stage */}
                  <div
                    className="relative w-full flex items-center justify-center min-h-[40vh] sm:min-h-[56vh]"
                    style={{ perspective: '1800px', transformStyle: 'preserve-3d' }}
                  >
                    {/* Left Angled Depth Prism Preview (Non-Rounded Geometric Slice) */}
                    {loveImages.length > 1 && (
                      <motion.div
                        key={`film-wing-l-${storyPhotoIndex}`}
                        initial={{ opacity: 0, x: -240, rotateY: 28, rotateZ: -3, scale: 0.65 }}
                        animate={{ opacity: 0.42, x: -255, rotateY: 24, rotateZ: -2, scale: 0.72 }}
                        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                        className="hidden md:block absolute z-10 w-[240px] p-1.5 bg-gradient-to-br from-[#D4AF37]/50 to-[#3A2618]/70 shadow-2xl"
                        style={{
                          clipPath: makeChamferClip(14),
                          filter: 'blur(0.6px)',
                        }}
                      >
                        <div className="bg-[#120D0A]/90" style={{ clipPath: makeChamferClip(12) }}>
                          <AdaptiveImageCanvas
                            src={loveImages[(storyPhotoIndex - 1 + loveImages.length) % loveImages.length]}
                            alt=""
                            mode="natural"
                            maxHeight="220px"
                          />
                        </div>
                      </motion.div>
                    )}

                    {/* Right Angled Depth Prism Preview */}
                    {loveImages.length > 2 && (
                      <motion.div
                        key={`film-wing-r-${storyPhotoIndex}`}
                        initial={{ opacity: 0, x: 240, rotateY: -28, rotateZ: 3, scale: 0.65 }}
                        animate={{ opacity: 0.42, x: 255, rotateY: -24, rotateZ: 2, scale: 0.72 }}
                        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                        className="hidden md:block absolute z-10 w-[240px] p-1.5 bg-gradient-to-bl from-[#D4AF37]/50 to-[#3A2618]/70 shadow-2xl"
                        style={{
                          clipPath: makeChamferClip(14),
                          filter: 'blur(0.6px)',
                        }}
                      >
                        <div className="bg-[#120D0A]/90" style={{ clipPath: makeChamferClip(12) }}>
                          <AdaptiveImageCanvas
                            src={loveImages[(storyPhotoIndex + 1) % loveImages.length]}
                            alt=""
                            mode="natural"
                            maxHeight="220px"
                          />
                        </div>
                      </motion.div>
                    )}

                    {/* Center Architectural Octagonal Gold & Satin Gallery Frame (Zero Rounded Boxes) */}
                    <AnimatePresence exitBeforeEnter>
                      <motion.div
                        key={storyPhotoIndex}
                        initial={{ opacity: 0, scale: 0.88, rotateY: 16 }}
                        animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                        exit={{ opacity: 0, scale: 0.92, rotateY: -16 }}
                        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                        className="relative z-30 w-full max-w-[360px] sm:max-w-[520px]"
                      >
                        <div
                          className="relative p-[2px] shadow-[0_36px_90px_rgba(0,0,0,0.85)]"
                          style={{
                            clipPath: makeChamferClip(22),
                            background: 'linear-gradient(145deg, #FFF4CA 0%, #D4AF37 50%, #8A6728 100%)',
                          }}
                        >
                          <div
                            className="relative p-2.5 sm:p-3.5"
                            style={{
                              clipPath: makeChamferClip(20),
                              background:
                                'linear-gradient(155deg, rgba(252, 248, 240, 0.98) 0%, rgba(235, 222, 198, 0.95) 100%)',
                            }}
                          >
                            <GoldFiligreeCorner className="w-10 h-10 sm:w-12 sm:h-12 absolute top-1 left-1 z-30 opacity-90 pointer-events-none" />
                            <GoldFiligreeCorner className="w-10 h-10 sm:w-12 sm:h-12 absolute top-1 right-1 z-30 opacity-90 pointer-events-none" flipX />

                            <div
                              className="relative overflow-hidden bg-[#140E0A]"
                              style={{
                                clipPath: makeChamferClip(12),
                                border: '1px solid rgba(212, 175, 55, 0.45)',
                              }}
                            >
                              <motion.div
                                className="w-full"
                                initial={KEN_BURNS_VARIANTS[storyPhotoIndex % KEN_BURNS_VARIANTS.length].initial}
                                animate={KEN_BURNS_VARIANTS[storyPhotoIndex % KEN_BURNS_VARIANTS.length].animate}
                                transition={{ duration: 4.2, ease: 'easeOut' }}
                              >
                                <AdaptiveImageCanvas
                                  src={loveImages[storyPhotoIndex]}
                                  alt={`Chapter ${storyPhotoIndex + 1}`}
                                  mode="natural"
                                  maxHeight="54vh"
                                />
                              </motion.div>

                              {/* Diagonal Foil Sheen Sweep */}
                              <motion.div
                                initial={{ x: '-120%' }}
                                animate={{ x: '220%' }}
                                transition={{ duration: 1.45, ease: 'easeInOut' }}
                                className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/35 to-transparent z-20"
                              />
                            </div>

                            {/* Editorial Satin Caption Bar Below Image */}
                            <div className="pt-3 pb-1 px-2 text-center space-y-1">
                              <div className="flex items-center justify-center gap-2 text-[10px] font-mono uppercase tracking-[0.26em] text-[#8A6728]">
                                <span>{storyTitles[storyPhotoIndex % storyTitles.length].tag}</span>
                                <span>·</span>
                                <span>
                                  0{storyPhotoIndex + 1} / 0{loveImages.length}
                                </span>
                              </div>
                              <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#3A2618] leading-tight">
                                {storyTitles[storyPhotoIndex % storyTitles.length].title}
                              </h3>
                              <p className="text-xs italic font-serif text-[#5C442E]">
                                {storyTitles[storyPhotoIndex % storyTitles.length].sub}
                              </p>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  {/* Diamond Chapter Pips */}
                  {loveImages.length > 1 && (
                    <div className="mt-4 flex items-center justify-center gap-2.5 z-30">
                      {loveImages.map((_, idx) => (
                        <span
                          key={idx}
                          className={`inline-block rotate-45 transition-all duration-500 border ${
                            idx === storyPhotoIndex
                              ? 'w-2.5 h-2.5 bg-[#FCEBA7] border-[#D4AF37] shadow-[0_0_10px_rgba(252,235,167,0.85)]'
                              : 'w-1.5 h-1.5 bg-white/25 border-white/40'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center max-w-2xl mx-auto p-10 studio-glass rounded-3xl border border-white/20 space-y-4">
                  <GoldCrownDivider className="w-40 h-8 mx-auto" />
                  <h3 className="font-script text-5xl sm:text-6xl text-white">Our Story</h3>
                  <p className="font-serif italic text-xl sm:text-2xl text-white/85 leading-relaxed">
                    “{additionalInfo?.trim() || 'Two souls, one shared dream, and a lifetime of adventures ahead.'}”
                  </p>
                </div>
              )}
            </motion.div>
          )}

          {/* ACT 4: FACETED ARCHITECTURAL SAVE THE DATE & VENUE */}
          {actIndex === 4 && (
            <motion.div
              key="act-venue"
              initial={{ opacity: 0, rotateX: 16, scale: 0.94 }}
              animate={{ opacity: 1, rotateX: 0, scale: 1 }}
              exit={{ opacity: 0, y: -18 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              style={{ perspective: '1200px' }}
              className="w-full max-w-3xl mx-auto"
            >
              <div
                className="p-[2px] shadow-2xl"
                style={{
                  clipPath: makeChamferClip(26),
                  background: 'linear-gradient(145deg, rgba(255,244,202,0.8), rgba(212,175,55,0.55), rgba(138,103,40,0.4))',
                }}
              >
                <div
                  className="bg-[#110B08]/92 md:bg-[#110B08]/88 md:backdrop-blur-2xl p-8 sm:p-12 text-center space-y-7 relative"
                  style={{ clipPath: makeChamferClip(24) }}
                >
                  <GoldCrownDivider className="w-40 h-8 mx-auto" />
                  <div
                    className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#D4AF37]/15 border border-[#D4AF37]/45 text-xs font-mono uppercase tracking-[0.25em] text-[#FCEBA7]"
                    style={{ clipPath: makeChamferClip(8) }}
                  >
                    <span>{countdownLabel}</span>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-5">
                    <motion.div
                      initial={{ x: -24, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: 0.3 }}
                      className="p-6 bg-white/[0.04] border border-[#D4AF37]/30 space-y-2"
                      style={{ clipPath: makeChamferClip(14) }}
                    >
                      <Calendar className="w-7 h-7 mx-auto" style={{ color: theme.primary }} />
                      <div className="text-[11px] font-mono uppercase tracking-widest text-white/55">Wedding Date</div>
                      <div className="font-serif text-xl sm:text-2xl font-semibold text-white">{formattedDate}</div>
                    </motion.div>

                    <motion.div
                      initial={{ x: 24, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: 0.45 }}
                      className="p-6 bg-white/[0.04] border border-[#D4AF37]/30 space-y-2"
                      style={{ clipPath: makeChamferClip(14) }}
                    >
                      <MapPin className="w-7 h-7 mx-auto" style={{ color: theme.secondary }} />
                      <div className="text-[11px] font-mono uppercase tracking-widest text-white/55">Sacred Venue</div>
                      <div className="font-serif text-xl sm:text-2xl font-semibold text-white">{safePlace}</div>
                    </motion.div>
                  </div>

                  {additionalInfo && (
                    <p className="font-serif italic text-lg text-white/80 pt-3 border-t border-[#D4AF37]/25">
                      “{additionalInfo}”
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* ACT 5: DREAMY BLENDED ALL-IMAGES COLLAGE BACKGROUND + GRAND FINALE */}
          {actIndex === 5 && (
            <motion.div
              key="act-finale"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.95 }}
              className="relative w-full h-full flex items-center justify-center"
            >
              {/* Multi-Exposure Blended Background Collage (capped & static zoom on mobile GPU) */}
              {blendedFinaleImages.length > 0 && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
                >
                  <div className="relative w-full h-full">
                    {(isMobile ? blendedFinaleImages.slice(0, 4) : blendedFinaleImages).map((src, idx, list) => {
                      const total = list.length;
                      const slotPresets = [
                        'left-[-4%] top-[6%] w-[44vw] sm:w-[32vw] h-[48vh]',
                        'right-[-4%] top-[8%] w-[44vw] sm:w-[32vw] h-[48vh]',
                        'left-[6%] bottom-[4%] w-[46vw] sm:w-[34vw] h-[46vh]',
                        'right-[6%] bottom-[4%] w-[46vw] sm:w-[34vw] h-[46vh]',
                        'left-[28%] top-[12%] w-[44vw] sm:w-[36vw] h-[54vh]',
                        'left-[22%] bottom-[10%] w-[52vw] sm:w-[38vw] h-[46vh]',
                      ];
                      const placementClass =
                        total === 1
                          ? 'inset-0 w-full h-full'
                          : slotPresets[idx % slotPresets.length];

                      return (
                        <motion.div
                          key={`blend-${idx}-${src}`}
                          initial={{ opacity: 0, scale: isMobile ? 1 : 1.08 }}
                          animate={
                            isMobile
                              ? { opacity: total === 1 ? 0.42 : 0.34 }
                              : { opacity: total === 1 ? 0.42 : 0.36, scale: [1.06, 1.0, 1.04] }
                          }
                          transition={
                            isMobile
                              ? { opacity: { duration: 0.7, delay: idx * 0.1 } }
                              : {
                                  opacity: { duration: 1.1, delay: idx * 0.14 },
                                  scale: { duration: 9 + idx * 1.4, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' },
                                }
                          }
                          className={`absolute ${placementClass}`}
                          style={{
                            mixBlendMode: 'screen',
                            WebkitMaskImage:
                              'radial-gradient(ellipse at center, rgba(0,0,0,0.96) 24%, rgba(0,0,0,0.45) 56%, transparent 78%)',
                            maskImage:
                              'radial-gradient(ellipse at center, rgba(0,0,0,0.96) 24%, rgba(0,0,0,0.45) 56%, transparent 78%)',
                          }}
                        >
                          <img
                            src={src}
                            alt=""
                            className="w-full h-full object-contain sm:object-cover brightness-90 saturate-110"
                          />
                        </motion.div>
                      );
                    })}
                  </div>

                  {/* Warm Velvet & Gold Radial Vignette Scrim So Finale Title Pops Cleanly */}
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        'radial-gradient(circle at 50% 50%, rgba(12, 7, 5, 0.72) 0%, rgba(10, 6, 5, 0.48) 48%, rgba(5, 5, 11, 0.84) 100%)',
                    }}
                  />
                </div>
              )}

              {/* Frameless Architectural Chamfered Royalty Plaque Over Blended Montage */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 18 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-20 text-center max-w-2xl w-full mx-auto p-[2px]"
                style={{
                  clipPath: makeChamferClip(28),
                  background: 'linear-gradient(145deg, rgba(255,244,202,0.85), rgba(212,175,55,0.6), rgba(138,103,40,0.4))',
                }}
              >
                <div
                  className="bg-[#0D0806]/90 md:bg-[#0D0806]/78 md:backdrop-blur-xl px-6 sm:px-12 py-10 sm:py-12 space-y-5 relative"
                  style={{ clipPath: makeChamferClip(26) }}
                >
                  <GoldFiligreeCorner className="w-12 h-12 absolute top-2 left-2 opacity-80 pointer-events-none" />
                  <GoldFiligreeCorner className="w-12 h-12 absolute top-2 right-2 opacity-80 pointer-events-none" flipX />
                  <GoldFiligreeCorner className="w-12 h-12 absolute bottom-2 left-2 opacity-80 pointer-events-none" flipY />
                  <GoldFiligreeCorner className="w-12 h-12 absolute bottom-2 right-2 opacity-80 pointer-events-none" flipX flipY />

                  <div className="text-xs font-mono uppercase tracking-[0.28em] text-[#FCEBA7]">
                    You Are Cordially Invited
                  </div>

                  <GoldCrownDivider className="w-40 h-8 mx-auto" />

                  <h2
                    className="font-script text-6xl sm:text-7xl leading-none"
                    style={{
                      background: `linear-gradient(135deg, #FFF4CA, #ffffff, ${theme.secondary})`,
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                    }}
                  >
                    {safeMale} &amp; {safeFemale}
                  </h2>

                  <p className="text-sm sm:text-base font-serif text-[#FAF6EE]/85">
                    {formattedDate} · {safePlace}
                  </p>

                  {!hideControls && (
                    <div className="flex flex-wrap justify-center gap-3 pt-2">
                      {onExploreInteractive && (
                        <motion.button
                          type="button"
                          onClick={onExploreInteractive}
                          whileHover={{ scale: 1.04 }}
                          whileTap={{ scale: 0.96 }}
                          className="px-6 py-3.5 rounded-full text-white font-semibold text-sm flex items-center gap-2 shadow-xl"
                          style={{ background: `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})` }}
                        >
                          <Layers className="w-4 h-4" /> Explore 3D Invitation &amp; Gallery
                        </motion.button>
                      )}

                      {mapVenue && (
                        <a
                          href={mapVenue}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-5 py-3.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-sm flex items-center gap-2 transition-colors"
                        >
                          <MapPin className="w-4 h-4" /> Open Venue Map
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={handleReplay}
                        className="px-5 py-3.5 rounded-full bg-white/5 hover:bg-white/15 border border-white/15 text-white/85 font-semibold text-sm flex items-center gap-2 transition-colors"
                      >
                        <RotateCcw className="w-4 h-4" /> Replay Film
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
          </AnimatePresence>
        )}
      </div>

      {/* BOTTOM CINEMA TRANSPORT BAR (or subtle hairline progress indicator when hideControls is true) */}
      {!hideControls ? (
        <div className="relative z-30 bg-black/85 backdrop-blur-md border-t border-white/10 px-4 sm:px-8 py-3 space-y-2.5">
          {/* Segmented Chapter Scrubber */}
          <div className="grid grid-cols-6 gap-1.5 sm:gap-2 max-w-5xl mx-auto">
            {acts.map((act, idx) => {
              const isPast = idx < actIndex;
              const isCurrent = idx === actIndex;
              const fill = isPast ? 100 : isCurrent ? actProgress * 100 : 0;

              return (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => jumpToAct(idx)}
                  className="group text-left space-y-1 focus:outline-none"
                  title={`Jump to ${act.label}`}
                >
                  <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-75"
                      style={{
                        width: `${fill}%`,
                        background: `linear-gradient(90deg, ${theme.primary}, ${theme.secondary})`,
                      }}
                    />
                  </div>
                  <span
                    className={`block text-[10px] font-mono truncate transition-colors ${
                      isCurrent ? 'text-white font-semibold' : 'text-white/40 group-hover:text-white/75'
                    }`}
                  >
                    {act.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Play/Pause + Controls */}
          <div className="max-w-5xl mx-auto flex items-center justify-between text-xs text-white/70">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (elapsed >= totalDuration) {
                    handleReplay();
                  } else {
                    setIsPlaying(p => !p);
                  }
                }}
                className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-semibold flex items-center gap-1.5 transition-colors"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? 'Pause' : elapsed >= totalDuration ? 'Replay' : 'Play'}</span>
              </button>

              <button
                type="button"
                onClick={handleReplay}
                className="p-1.5 rounded-full bg-white/5 hover:bg-white/15 text-white/75 hover:text-white transition-colors"
                title="Restart Film"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>

              <span className="font-mono text-[11px] text-white/50 ml-1">
                {Math.floor(elapsed)}s / {Math.ceil(totalDuration)}s
              </span>
            </div>

            <button
              type="button"
              onClick={toggleFullscreen}
              className="px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/15 text-white/75 hover:text-white flex items-center gap-1.5 transition-colors"
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="pointer-events-none fixed bottom-0 inset-x-0 z-30 h-[2px] bg-white/10">
          <div
            className="h-full transition-all duration-100"
            style={{
              width: `${Math.min(100, (elapsed / Math.max(1, totalDuration)) * 100)}%`,
              background: `linear-gradient(90deg, ${theme.primary}, #FFF4CA, ${theme.secondary})`,
            }}
          />
        </div>
      )}
    </div>
  );
};

export default CinematicWeddingFilm;

