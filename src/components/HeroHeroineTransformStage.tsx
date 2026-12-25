import React, { useState, useEffect, useRef, useId } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { RotateCcw, Play } from 'lucide-react';
import AdaptiveImageCanvas from './ui/AdaptiveImageCanvas';
import { GoldWaxSeal, SilkBotanicalBloom3D, SilkBotanicalFoliage3D } from './RoyalOrnaments';
import { ColorTheme } from '../utils/colorTheme';
import { useTransparentCutoutInfo } from '../utils/useHasTransparentBg';
import { useIsMobile } from '../utils/useIsMobile';

interface PortraitFigureProps {
  src: string;
  name: string;
  isTransparent: boolean;
  isDesktop: boolean;
  motionProps: Record<string, any>;
  onClick: () => void;
}

const PortraitArchFigure: React.FC<PortraitFigureProps> = ({
  src,
  name,
  isTransparent,
  isDesktop,
  motionProps,
  onClick,
}) => (
  <motion.div
    animate={motionProps}
    transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
    onClick={onClick}
    style={{
      zIndex: motionProps.zIndex,
      filter: motionProps.filter,
    }}
    className={`absolute ${
      isTransparent
        ? 'bottom-[1.1%] w-[36%] sm:w-[234px]'
        : 'bottom-[1.2%] w-[33%] sm:w-[208px]'
    } cursor-pointer group bg-transparent`}
  >
    <div
      className={
        isTransparent
          ? 'relative bg-transparent'
          : 'relative rounded-t-3xl overflow-hidden shadow-[0_14px_30px_rgba(58,38,24,0.28)] border border-b-0 border-[#D4AF37]/50 bg-transparent'
      }
    >
      <AdaptiveImageCanvas
        src={src}
        alt={name}
        mode="natural"
        allowShadowOverflow={isTransparent}
        maxHeight={isTransparent ? (isDesktop ? '345px' : '160px') : isDesktop ? '315px' : '150px'}
        imgStyle={
          isTransparent
            ? {
                filter: isDesktop
                  ? 'drop-shadow(0 16px 24px rgba(58, 38, 24, 0.36)) drop-shadow(0 4px 8px rgba(58, 38, 24, 0.22))'
                  : 'drop-shadow(0 10px 14px rgba(58, 38, 24, 0.28))',
              }
            : undefined
        }
        imgClassName="group-hover:scale-[1.03] transition-transform duration-700"
      />
      {!isTransparent ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#3A2618]/55 via-[#3A2618]/15 to-transparent flex items-end justify-center pb-1.5">
          <span className="font-royal text-[10px] sm:text-xs font-semibold text-[#FFFDF8] tracking-wide drop-shadow">
            {name}
          </span>
        </div>
      ) : (
        <div className="pointer-events-none absolute inset-x-0 bottom-2 z-30 flex justify-center">
          <span className="px-2.5 py-0.5 rounded-full bg-[#FAF5EB]/88 backdrop-blur-sm border border-[#D4AF37]/45 font-royal text-[10px] sm:text-xs font-semibold text-[#3A2618] tracking-wide shadow-sm">
            {name}
          </span>
        </div>
      )}
    </div>
  </motion.div>
);

export type TransformPhase = 'hero' | 'heroine' | 'united';

interface HeroHeroineTransformStageProps {
  maleName: string;
  femaleName: string;
  maleImage?: string;
  femaleImage?: string;
  lang: 'ta' | 'en';
  theme?: ColorTheme;
  forcedPhase?: TransformPhase;
  hideControls?: boolean;
  maxWidthClass?: string;
  onInspectImage?: (url: string) => void;
}

// Normalized SVG cusped scalloped Mughal temple arch path (viewBox 0 0 600 470)
const ARCH_SVG_PATH =
  'M 300 16 ' +
  'C 318 42, 342 54, 368 52 ' +
  'C 394 50, 418 70, 422 98 ' +
  'C 452 104, 474 134, 470 166 ' +
  'C 498 180, 514 214, 502 248 ' +
  'C 518 274, 514 316, 496 346 ' +
  'L 496 465 L 104 465 L 104 346 ' +
  'C 86 316, 82 274, 98 248 ' +
  'C 86 214, 102 180, 130 166 ' +
  'C 126 134, 148 104, 178 98 ' +
  'C 182 70, 206 50, 232 52 ' +
  'C 258 54, 282 42, 300 16 Z';

const ARCH_CLIP_OBJ_BBOX =
  'M 0.5 0.0340 ' +
  'C 0.5300 0.0894, 0.5700 0.1149, 0.6133 0.1106 ' +
  'C 0.6567 0.1064, 0.6967 0.1489, 0.7033 0.2085 ' +
  'C 0.7533 0.2213, 0.7900 0.2851, 0.7833 0.3532 ' +
  'C 0.8300 0.3830, 0.8567 0.4553, 0.8367 0.5277 ' +
  'C 0.8633 0.5830, 0.8567 0.6723, 0.8267 0.7362 ' +
  'L 0.8267 0.9894 L 0.1733 0.9894 L 0.1733 0.7362 ' +
  'C 0.1433 0.6723, 0.1367 0.5830, 0.1633 0.5277 ' +
  'C 0.1433 0.4553, 0.1700 0.3830, 0.2167 0.3532 ' +
  'C 0.2100 0.2851, 0.2467 0.2213, 0.2967 0.2085 ' +
  'C 0.3033 0.1489, 0.3433 0.1064, 0.3867 0.1106 ' +
  'C 0.4300 0.1149, 0.4700 0.0894, 0.5 0.0340 Z';

export const HeroHeroineTransformStage: React.FC<HeroHeroineTransformStageProps> = ({
  maleName,
  femaleName,
  maleImage,
  femaleImage,
  lang,
  forcedPhase,
  hideControls = false,
  maxWidthClass = 'max-w-[660px]',
  onInspectImage,
}) => {
  const uid = useId().replace(/:/g, '');
  const clipId = `mughal-arch-clip-${uid}`;

  const hasBoth = Boolean(maleImage && femaleImage);
  const isMobile = useIsMobile();
  const maleCutout = useTransparentCutoutInfo(maleImage);
  const femaleCutout = useTransparentCutoutInfo(femaleImage);
  const [phase, setPhase] = useState<TransformPhase>(
    maleImage && !femaleImage ? 'hero' : !maleImage && femaleImage ? 'heroine' : 'hero'
  );
  const [isAutoPlaying, setIsAutoPlaying] = useState(hasBoth);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 640 : true
  );
  const timersRef = useRef<number[]>([]);
  const stageRef = useRef<HTMLDivElement>(null);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smoothX = useSpring(mx, { stiffness: 120, damping: 24 });
  const smoothY = useSpring(my, { stiffness: 120, damping: 24 });
  const panelRotateX = useTransform(smoothY, [-1, 1], [4, -4]);
  const panelRotateY = useTransform(smoothX, [-1, 1], [-5, 5]);
  const floralShiftX = useTransform(smoothX, [-1, 1], [-12, 12]);
  const floralShiftY = useTransform(smoothY, [-1, 1], [-9, 9]);
  const floralCounterX = useTransform(smoothX, [-1, 1], [9, -9]);
  const floralCounterY = useTransform(smoothY, [-1, 1], [6, -6]);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 640px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const clearTimers = () => {
    timersRef.current.forEach(t => clearTimeout(t));
    timersRef.current = [];
  };

  const runSequence = () => {
    clearTimers();
    if (forcedPhase) return;
    if (!hasBoth) {
      setPhase(maleImage ? 'hero' : femaleImage ? 'heroine' : 'united');
      return;
    }
    setIsAutoPlaying(true);
    setPhase('hero');
    timersRef.current.push(
      window.setTimeout(() => setPhase('heroine'), 2400),
      window.setTimeout(() => {
        setPhase('united');
        setIsAutoPlaying(false);
      }, 4800)
    );
  };

  useEffect(() => {
    if (forcedPhase) {
      clearTimers();
      setIsAutoPlaying(false);
      return;
    }
    runSequence();
    return clearTimers;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [maleImage, femaleImage, forcedPhase]);

  const selectPhase = (next: TransformPhase) => {
    if (forcedPhase) return;
    clearTimers();
    setIsAutoPlaying(false);
    setPhase(next);
  };

  const effectivePhase: TransformPhase = forcedPhase ?? phase;
  const initials = `${maleName.trim().charAt(0) || 'A'}${femaleName.trim().charAt(0) || 'P'}`;

  if (!maleImage && !femaleImage) {
    return (
      <div className="py-16 text-center space-y-4">
        <GoldWaxSeal initials={initials.toUpperCase()} className="w-24 h-24 mx-auto" />
        <h3 className="font-royal text-3xl sm:text-4xl font-bold text-[#3A2618]">
          {maleName} &amp; {femaleName}
        </h3>
      </div>
    );
  }

  const soloFocusShift = isDesktop ? 105 : 44;
  const twinSpreadX = isDesktop ? 92 : 42;

  const groomMotion = !hasBoth
    ? { x: 0, y: 0, scale: 1, opacity: 1, zIndex: 20 }
    : effectivePhase === 'hero'
    ? { x: 0, y: 0, scale: 1.04, opacity: 1, zIndex: 30, filter: 'blur(0px)' }
    : effectivePhase === 'heroine'
    ? { x: -soloFocusShift, y: 10, scale: 0.78, opacity: 0.36, zIndex: 10, filter: isMobile ? 'blur(0px)' : 'blur(1.4px)' }
    : { x: -twinSpreadX, y: 0, scale: isDesktop ? 0.94 : 0.88, opacity: 1, zIndex: 22, filter: 'blur(0px)' };

  const brideMotion = !hasBoth
    ? { x: 0, y: 0, scale: 1, opacity: 1, zIndex: 20 }
    : effectivePhase === 'heroine'
    ? { x: 0, y: 0, scale: 1.04, opacity: 1, zIndex: 30, filter: 'blur(0px)' }
    : effectivePhase === 'hero'
    ? { x: soloFocusShift, y: 10, scale: 0.78, opacity: 0.36, zIndex: 10, filter: isMobile ? 'blur(0px)' : 'blur(1.4px)' }
    : { x: twinSpreadX, y: 0, scale: isDesktop ? 0.94 : 0.88, opacity: 1, zIndex: 22, filter: 'blur(0px)' };

  const isHeroFocus = !hasBoth ? Boolean(maleImage) : effectivePhase === 'hero';
  const isHeroineFocus = !hasBoth ? Boolean(femaleImage) : effectivePhase === 'heroine';

  return (
    <div
      ref={stageRef}
      onMouseMove={
        isMobile
          ? undefined
          : e => {
              if (!stageRef.current) return;
              const rect = stageRef.current.getBoundingClientRect();
              mx.set(((e.clientX - rect.left) / rect.width - 0.5) * 2);
              my.set(((e.clientY - rect.top) / rect.height - 0.5) * 2);
            }
      }
      onMouseLeave={
        isMobile
          ? undefined
          : () => {
              mx.set(0);
              my.set(0);
            }
      }
      className="relative max-w-3xl mx-auto select-none"
      style={{ perspective: isMobile ? undefined : '1600px' }}
    >
      {/* Subtle Top Phase Controller Pill */}
      {hasBoth && !hideControls && (
        <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
          <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#FFFDF9]/90 border border-[#D4AF37]/45 shadow-sm">
            {(
              [
                { id: 'hero', label: `01 · ${maleName}` },
                { id: 'heroine', label: `02 · ${femaleName}` },
                { id: 'united', label: lang === 'ta' ? '03 · இருவரும்' : '03 · Together' },
              ] as const
            ).map(item => {
              const active = effectivePhase === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectPhase(item.id)}
                  className={`px-3 py-1 rounded-full text-[11px] font-mono tracking-wider transition-all ${
                    active ? 'text-[#2B1B0E] font-bold shadow-sm' : 'text-[#5C442E] hover:text-[#2B1B0E]'
                  }`}
                  style={
                    active
                      ? { background: 'linear-gradient(135deg, #FFF4CA 0%, #D4AF37 100%)' }
                      : undefined
                  }
                >
                  {item.label}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={runSequence}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFFDF9]/90 hover:bg-white border border-[#D4AF37]/45 text-[11px] font-mono text-[#4A2E1B] shadow-sm transition-colors"
            title={lang === 'ta' ? 'மீண்டும் இயக்குக' : 'Replay transform sequence'}
          >
            {isAutoPlaying ? (
              <Play className="w-3 h-3 fill-current text-[#8A6728]" />
            ) : (
              <RotateCcw className="w-3 h-3 text-[#8A6728]" />
            )}
            <span>{isAutoPlaying ? 'Auto' : 'Replay'}</span>
          </button>
        </div>
      )}

      {/* Hidden SVG ClipPath Definition */}
      <svg width="0" height="0" className="absolute pointer-events-none" aria-hidden="true">
        <defs>
          <clipPath id={clipId} clipPathUnits="objectBoundingBox">
            <path d={ARCH_CLIP_OBJ_BBOX} />
          </clipPath>
        </defs>
      </svg>

      {/* Main 3D Embossed Ivory & Gold Courtyard Pavilion */}
      <motion.div
        style={
          isMobile
            ? undefined
            : {
                rotateX: panelRotateX,
                rotateY: panelRotateY,
                transformStyle: 'preserve-3d',
              }
        }
        className={`relative mx-auto w-full ${maxWidthClass}`}
      >
        <div
          className="relative rounded-[1.5rem] sm:rounded-[1.75rem] pt-3 px-3 pb-1.5 sm:pt-5 sm:px-5 sm:pb-2 overflow-visible"
          style={{
            background: 'linear-gradient(155deg, #FCF8F0 0%, #EFE4D0 55%, #E3D2B6 100%)',
            border: '1.5px solid rgba(212, 175, 55, 0.55)',
            boxShadow:
              '0 28px 65px rgba(58, 38, 24, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.95), inset 0 -2px 6px rgba(122, 92, 40, 0.14)',
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Floating Multi-Species 3D Botanical Clusters With Dynamic Phase & Pointer Transforms */}
          <motion.div
            aria-hidden="true"
            style={{ x: floralShiftX, y: floralShiftY, transform: 'translateZ(38px)', perspective: '1000px' }}
            className="pointer-events-none absolute inset-0 z-30"
          >
            {/* Upper-Left Crest Shoulder: Olive Eucalyptus (sweeps closer on Hero reveal) */}
            <motion.div
              initial={{ opacity: 0, x: -30, rotate: -52, scale: 0.65 }}
              whileInView={{ opacity: 1, x: 0, scale: 1 }}
              viewport={{ once: true }}
              animate={{
                x: isHeroFocus ? 6 : isHeroineFocus ? -10 : 0,
                y: isHeroFocus ? -6 : 4,
                rotate: isHeroFocus ? -14 : -26,
                scale: isHeroFocus ? 1.08 : 0.96,
              }}
              transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
              className="hidden sm:block absolute left-[10%] -top-7 w-16 h-24"
            >
              <motion.div
                animate={{ rotate: [-6, 7, -3, -6], y: [0, -5, 2, 0] }}
                transition={{ duration: 6.2, repeat: Infinity, ease: [0.42, 0, 0.2, 1] }}
                style={{ transformOrigin: 'bottom right' }}
                className="w-full h-full"
              >
                <SilkBotanicalFoliage3D species="olive" className="w-full h-full" />
              </motion.div>
            </motion.div>

            {/* Mid-Left Outer Cusp: Bridal Cream Rose (foreground dynamic bloom) */}
            <motion.div
              initial={{ opacity: 0, scale: 0.35, rotateY: -65 }}
              whileInView={{ opacity: 1, scale: 1, rotateY: 0 }}
              viewport={{ once: true }}
              animate={{
                x: isHeroFocus ? 8 : isHeroineFocus ? -10 : 0,
                y: isHeroFocus ? -12 : isHeroineFocus ? 8 : -2,
                scale: isHeroFocus ? 1.1 : 0.95,
                rotate: isHeroFocus ? 8 : -10,
              }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="absolute -left-5 sm:-left-8 top-[28%] w-16 h-16 sm:w-20 sm:h-20"
            >
              <motion.div
                animate={{ y: [0, -7, 3, 0], x: [0, 4, -2, 0], rotateY: [-12, 16, -12] }}
                transition={{ duration: 5.8, repeat: Infinity, ease: [0.37, 0, 0.63, 1] }}
                style={{ transformStyle: 'preserve-3d' }}
                className="w-full h-full"
              >
                <SilkBotanicalBloom3D species="cream-rose" className="w-full h-full" />
              </motion.div>
            </motion.div>

            {/* Lower-Left Base Cluster: Ivory Orchid + Counter-Parallax Leaf */}
            <motion.div
              style={{ x: floralCounterX, y: floralCounterY }}
              className="hidden sm:block absolute left-[3%] -bottom-5 w-16 h-16 sm:w-20 sm:h-20"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.4, rotate: -22 }}
                whileInView={{ opacity: 1, scale: 1, rotate: 4 }}
                viewport={{ once: true }}
                animate={{
                  x: isHeroFocus ? -6 : isHeroineFocus ? 8 : 0,
                  y: isHeroFocus ? -8 : 2,
                  rotate: isHeroFocus ? -6 : 10,
                  scale: isHeroFocus ? 1.05 : 0.96,
                }}
                transition={{ type: 'spring', stiffness: 140, damping: 18 }}
                className="w-full h-full"
              >
                <motion.div
                  animate={{ rotate: [4, -7, 2, 4], y: [0, 4, -3, 0], scale: [1, 1.06, 1] }}
                  transition={{ duration: 6.4, repeat: Infinity, ease: [0.42, 0, 0.2, 1] }}
                  className="w-full h-full"
                >
                  <SilkBotanicalBloom3D species="jasmine" className="w-full h-full" />
                </motion.div>
              </motion.div>
            </motion.div>

            {/* Stray Floating Mid-Left Curled Leaf (organic spiral sway) */}
            <motion.div
              initial={{ opacity: 0, y: 18, rotate: 45 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              animate={{
                x: isHeroFocus ? -12 : isHeroineFocus ? 10 : 0,
                y: isHeroFocus ? 10 : -8,
                rotate: isHeroFocus ? 22 : 38,
              }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="hidden sm:block absolute -left-3 bottom-[24%] w-9 h-12"
            >
              <motion.div
                animate={{ x: [0, 5, -2, 0], y: [0, 5, -2, 0], rotate: [0, 12, -4, 0] }}
                transition={{ duration: 4.7, repeat: Infinity, ease: [0.37, 0, 0.63, 1] }}
                className="w-full h-full"
              >
                <SilkBotanicalFoliage3D species="leaf" className="w-full h-full" />
              </motion.div>
            </motion.div>

            {/* High-Right Crown Accent: Mirrored Curled Leaf */}
            <motion.div
              initial={{ opacity: 0, x: 24, rotate: 52 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              animate={{
                x: isHeroineFocus ? -10 : isHeroFocus ? 8 : 0,
                y: isHeroineFocus ? 6 : -4,
                rotate: isHeroineFocus ? 18 : 34,
              }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="hidden sm:block absolute right-[16%] -top-4 w-11 h-14"
            >
              <motion.div
                animate={{ y: [0, -6, 2, 0], x: [0, -4, 3, 0], rotate: [0, -10, 6, 0] }}
                transition={{ duration: 5.3, repeat: Infinity, ease: [0.42, 0, 0.2, 1] }}
                className="w-full h-full"
              >
                <SilkBotanicalFoliage3D species="leaf" mirrorX className="w-full h-full" />
              </motion.div>
            </motion.div>

            {/* Upper-Right Arch Cheek: Soft Blush Peony Rose (surges into spotlight for Bride) */}
            <motion.div
              initial={{ opacity: 0, scale: 0.35, rotateY: 65 }}
              whileInView={{ opacity: 1, scale: 1, rotateY: 0 }}
              viewport={{ once: true }}
              animate={{
                x: isHeroineFocus ? -8 : isHeroFocus ? 10 : 0,
                y: isHeroineFocus ? -10 : isHeroFocus ? 8 : 0,
                scale: isHeroineFocus ? 1.12 : 0.94,
                rotate: isHeroineFocus ? -6 : 12,
              }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="absolute -right-5 sm:-right-8 top-[34%] w-16 h-16 sm:w-24 sm:h-24"
            >
              <motion.div
                animate={{ y: [0, 6, -4, 0], x: [0, -4, 2, 0], rotateX: [-12, 12, -12], rotate: [10, 2, 14, 10] }}
                transition={{ duration: 6.1, repeat: Infinity, ease: [0.37, 0, 0.63, 1] }}
                style={{ transformStyle: 'preserve-3d' }}
                className="w-full h-full"
              >
                <SilkBotanicalBloom3D species="peony" className="w-full h-full" />
              </motion.div>
            </motion.div>

            {/* Lower-Right Inner Twig: Miniature Ivory Orchid */}
            <motion.div
              style={{ x: floralCounterX, y: floralCounterY }}
              className="hidden sm:block absolute right-4 bottom-[22%] w-12 h-12"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.5, y: 14 }}
                whileInView={{ opacity: 1, scale: 1, y: 0 }}
                viewport={{ once: true }}
                animate={{
                  x: isHeroineFocus ? -10 : isHeroFocus ? 6 : 0,
                  y: isHeroineFocus ? -6 : 4,
                  rotate: isHeroineFocus ? -22 : -10,
                }}
                transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                className="w-full h-full"
              >
                <motion.div
                  animate={{ y: [0, -6, 2, 0], rotate: [-14, -4, -18, -14] }}
                  transition={{ duration: 4.6, repeat: Infinity, ease: [0.42, 0, 0.2, 1] }}
                  className="w-full h-full"
                >
                  <SilkBotanicalBloom3D species="jasmine" mirrorX className="w-full h-full" />
                </motion.div>
              </motion.div>
            </motion.div>

            {/* Bottom-Right Perimeter: Sweeping Eucalyptus Sprig */}
            <motion.div
              initial={{ opacity: 0, x: 24, rotate: 38 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              animate={{
                x: isHeroineFocus ? 6 : isHeroFocus ? -6 : 0,
                y: isHeroineFocus ? 4 : -4,
                rotate: isHeroineFocus ? 10 : 22,
              }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="hidden sm:block absolute right-[6%] -bottom-6 w-14 h-20 sm:w-16 sm:h-24"
            >
              <motion.div
                animate={{ rotate: [0, -9, 5, 0], scale: [1, 1.04, 1] }}
                transition={{ duration: 6.4, repeat: Infinity, ease: [0.37, 0, 0.63, 1] }}
                style={{ transformOrigin: 'bottom left' }}
                className="w-full h-full"
              >
                <SilkBotanicalFoliage3D species="olive" mirrorX className="w-full h-full" />
              </motion.div>
            </motion.div>
          </motion.div>

          {/* RECESSED 5-CUSP MUGHAL TEMPLE ARCH WINDOW */}
          <div className="relative w-full aspect-[600/470] max-h-[500px] mx-auto">
            <svg
              viewBox="0 0 600 470"
              className="absolute inset-0 w-full h-full pointer-events-none z-10"
              fill="none"
            >
              <defs>
                <linearGradient id={`cavityBg-${uid}`} x1="50%" y1="0%" x2="50%" y2="100%">
                  <stop offset="0%" stopColor="#CEB894" />
                  <stop offset="35%" stopColor="#E6D6BC" />
                  <stop offset="78%" stopColor="#D7C3A1" />
                  <stop offset="100%" stopColor="#BFA67E" />
                </linearGradient>
                <linearGradient id={`rimGold-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FFF6D6" />
                  <stop offset="35%" stopColor="#D4AF37" />
                  <stop offset="70%" stopColor="#8A6728" />
                  <stop offset="100%" stopColor="#F6DF9A" />
                </linearGradient>
                <filter id={`archInset-${uid}`} x="-10%" y="-10%" width="120%" height="120%">
                  <feOffset dx="0" dy="6" />
                  <feGaussianBlur stdDeviation="8" result="offset-blur" />
                  <feComposite operator="out" in="SourceGraphic" in2="offset-blur" result="inverse" />
                  <feFlood floodColor="#3A2618" floodOpacity="0.48" result="color" />
                  <feComposite operator="in" in="color" in2="inverse" result="shadow" />
                  <feComposite operator="over" in="shadow" in2="SourceGraphic" />
                </filter>
              </defs>

              <path
                d={ARCH_SVG_PATH}
                fill={`url(#cavityBg-${uid})`}
                filter={isMobile ? undefined : `url(#archInset-${uid})`}
              />
              <path
                d={ARCH_SVG_PATH}
                stroke="rgba(255, 252, 244, 0.85)"
                strokeWidth="4.5"
                strokeLinejoin="round"
              />
              <path
                d={ARCH_SVG_PATH}
                stroke={`url(#rimGold-${uid})`}
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
            </svg>

            <div
              className="absolute inset-0 z-20 overflow-hidden"
              style={{ clipPath: `url(#${clipId})` }}
            >
              {!isMobile && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-[20%] top-[12%] bottom-[8%] rounded-full blur-2xl opacity-75"
                  style={{
                    background:
                      'radial-gradient(circle at 50% 45%, rgba(255, 252, 242, 0.92) 0%, rgba(246, 223, 154, 0.35) 55%, transparent 80%)',
                  }}
                />
              )}

              <div className="relative w-full h-full flex items-end justify-center">
                {maleImage && (
                  <PortraitArchFigure
                    src={maleCutout.trimmedSrc || maleImage}
                    name={maleName}
                    isTransparent={maleCutout.isTransparent}
                    isDesktop={isDesktop}
                    motionProps={groomMotion}
                    onClick={() => {
                      if (hasBoth && phase !== 'hero' && phase !== 'united') {
                        selectPhase('hero');
                      } else {
                        onInspectImage?.(maleImage);
                      }
                    }}
                  />
                )}

                {femaleImage && (
                  <PortraitArchFigure
                    src={femaleCutout.trimmedSrc || femaleImage}
                    name={femaleName}
                    isTransparent={femaleCutout.isTransparent}
                    isDesktop={isDesktop}
                    motionProps={brideMotion}
                    onClick={() => {
                      if (hasBoth && phase !== 'heroine' && phase !== 'united') {
                        selectPhase('heroine');
                      } else {
                        onInspectImage?.(femaleImage);
                      }
                    }}
                  />
                )}
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-[#C4AB84]/45 to-transparent z-30"
              />
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default HeroHeroineTransformStage;
