import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Layers,
  Maximize2,
  Pause,
  Play,
  Sparkles,
  X,
  Heart,
  Calendar,
  MapPin,
} from 'lucide-react';
import Tilt3DCard from './ui/Tilt3DCard';
import { ColorTheme } from '../utils/colorTheme';

interface Couple3DStageProps {
  maleName: string;
  femaleName: string;
  maleImage?: string;
  femaleImage?: string;
  theme: ColorTheme;
  onInspectImage?: (url: string, caption: string) => void;
}

export const Couple3DStage: React.FC<Couple3DStageProps> = ({
  maleName,
  femaleName,
  maleImage,
  femaleImage,
  theme,
  onInspectImage,
}) => {
  if (!maleImage && !femaleImage) return null;

  return (
    <div className="relative max-w-5xl mx-auto px-4 mb-8 sm:mb-12" style={{ perspective: '1400px' }}>
      {/* Ambient Backdrop Halo */}
      <div
        className="absolute inset-x-10 top-1/2 -translate-y-1/2 h-56 rounded-full blur-[90px] opacity-30 pointer-events-none"
        style={{ background: `linear-gradient(90deg, ${theme.primary}, ${theme.secondary}, ${theme.accent})` }}
      />

      <div className="relative flex flex-col md:flex-row items-center justify-center gap-8 md:gap-6 lg:gap-12">
        {/* Groom 3D Cameo */}
        {maleImage && (
          <motion.div
            className="w-64 sm:w-72 relative group"
            initial={{ opacity: 0, x: -60, rotateY: 18 }}
            animate={{ opacity: 1, x: 0, rotateY: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          >
            <Tilt3DCard
              maxTilt={16}
              glareColor={`rgba(${theme.glow}, 0.35)`}
              onClick={() => onInspectImage?.(maleImage, maleName)}
              className="cursor-pointer rounded-[2rem] p-3 border border-white/20 backdrop-blur-2xl shadow-[0_30px_70px_-15px_rgba(0,0,0,0.75)]"
            >
              {/* Deep Glow Layer */}
              <div
                className="absolute -inset-2 rounded-[2.2rem] opacity-35 blur-xl pointer-events-none"
                style={{
                  background: `linear-gradient(135deg, ${theme.primary}, transparent)`,
                  transform: 'translateZ(-20px)',
                }}
              />

              {/* Rotating Filigree Ring */}
              <div
                className="relative rounded-[1.5rem] overflow-hidden aspect-[4/5] border border-white/20"
                style={{
                  background: `linear-gradient(145deg, ${theme.primary}25, ${theme.secondary}15)`,
                  transform: 'translateZ(18px)',
                }}
              >
                <img
                  src={maleImage}
                  alt={maleName}
                  draggable={false}
                  onContextMenu={e => e.preventDefault()}
                  onDragStart={e => e.preventDefault()}
                  className="w-full h-full object-cover select-none transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />

                {/* Inspect Hint */}
                <div
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 backdrop-blur-md border border-white/20 flex items-center justify-center text-white/80 opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ transform: 'translateZ(30px)' }}
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </div>
              </div>

              {/* Floating Z-Popped Name Plaque */}
              <div
                className="relative -mt-7 mx-3 px-4 py-2.5 rounded-2xl border border-white/25 backdrop-blur-xl text-center shadow-xl"
                style={{
                  background: `linear-gradient(135deg, rgba(15,23,42,0.88), rgba(30,41,59,0.82))`,
                  transform: 'translateZ(46px)',
                }}
              >
                <span className="text-[10px] font-mono uppercase tracking-[0.25em] block" style={{ color: theme.primary }}>
                  The Groom
                </span>
                <span className="font-serif text-xl sm:text-2xl font-semibold text-white tracking-wide">
                  {maleName}
                </span>
              </div>
            </Tilt3DCard>
          </motion.div>
        )}

        {/* Center 3D Suspended Crest */}
        {maleImage && femaleImage && (
          <motion.div
            className="relative z-20 flex flex-col items-center justify-center my-1 md:my-0"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.4, type: 'spring', stiffness: 220 }}
          >
            <motion.div
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center relative shadow-2xl border border-white/25"
              style={{
                background: `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`,
                boxShadow: `0 0 40px rgba(${theme.glow}, 0.55)`,
              }}
              animate={{ rotateY: [0, 360] }}
              transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
            >
              <Heart className="w-7 h-7 sm:w-8 sm:h-8 text-white fill-white/90" />
            </motion.div>
            <div
              className="mt-2 px-3 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-widest border border-white/15 bg-slate-950/70 backdrop-blur-md text-white/80"
            >
              Forever
            </div>
          </motion.div>
        )}

        {/* Bride 3D Cameo */}
        {femaleImage && (
          <motion.div
            className="w-64 sm:w-72 relative group"
            initial={{ opacity: 0, x: 60, rotateY: -18 }}
            animate={{ opacity: 1, x: 0, rotateY: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          >
            <Tilt3DCard
              maxTilt={16}
              glareColor={`rgba(${theme.glow}, 0.35)`}
              onClick={() => onInspectImage?.(femaleImage, femaleName)}
              className="cursor-pointer rounded-[2rem] p-3 border border-white/20 backdrop-blur-2xl shadow-[0_30px_70px_-15px_rgba(0,0,0,0.75)]"
            >
              <div
                className="absolute -inset-2 rounded-[2.2rem] opacity-35 blur-xl pointer-events-none"
                style={{
                  background: `linear-gradient(135deg, ${theme.secondary}, transparent)`,
                  transform: 'translateZ(-20px)',
                }}
              />

              <div
                className="relative rounded-[1.5rem] overflow-hidden aspect-[4/5] border border-white/20"
                style={{
                  background: `linear-gradient(145deg, ${theme.secondary}25, ${theme.accent}15)`,
                  transform: 'translateZ(18px)',
                }}
              >
                <img
                  src={femaleImage}
                  alt={femaleName}
                  draggable={false}
                  onContextMenu={e => e.preventDefault()}
                  onDragStart={e => e.preventDefault()}
                  className="w-full h-full object-cover select-none transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />

                <div
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 backdrop-blur-md border border-white/20 flex items-center justify-center text-white/80 opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ transform: 'translateZ(30px)' }}
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </div>
              </div>

              <div
                className="relative -mt-7 mx-3 px-4 py-2.5 rounded-2xl border border-white/25 backdrop-blur-xl text-center shadow-xl"
                style={{
                  background: `linear-gradient(135deg, rgba(15,23,42,0.88), rgba(30,41,59,0.82))`,
                  transform: 'translateZ(46px)',
                }}
              >
                <span className="text-[10px] font-mono uppercase tracking-[0.25em] block" style={{ color: theme.secondary }}>
                  The Bride
                </span>
                <span className="font-serif text-xl sm:text-2xl font-semibold text-white tracking-wide">
                  {femaleName}
                </span>
              </div>
            </Tilt3DCard>
          </motion.div>
        )}
      </div>
    </div>
  );
};

interface Wedding3DGalleryProps {
  images: string[];
  formattedDate: string;
  place: string;
  theme: ColorTheme;
  onInspectImage?: (url: string, caption: string) => void;
}

export const Wedding3DGallery: React.FC<Wedding3DGalleryProps> = ({
  images,
  formattedDate,
  place,
  theme,
  onInspectImage,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [viewMode, setViewMode] = useState<'orbital' | 'timeline'>('orbital');
  const [autoPlay, setAutoPlay] = useState(true);

  const storyItems = [
    {
      title: 'Save the Date',
      subtitle: formattedDate,
      desc: 'The day two stories weave into one forever.',
      icon: Calendar,
      color: theme.primary,
    },
    {
      title: 'Sacred Venue',
      subtitle: place,
      desc: 'Where family, music, and promises come alive.',
      icon: MapPin,
      color: theme.secondary,
    },
    {
      title: 'From Our Hearts',
      subtitle: 'Two Hearts, One Journey',
      desc: 'Every laugh and memory brought us to this moment.',
      icon: Heart,
      color: theme.accent,
    },
    {
      title: 'Our Promise',
      subtitle: 'Forever & Always',
      desc: 'A bond built to shine brighter through every season.',
      icon: Sparkles,
      color: theme.primary,
    },
  ];

  const count = images.length;

  const next = useCallback(() => {
    setActiveIndex(prev => (prev + 1) % count);
  }, [count]);

  const prev = useCallback(() => {
    setActiveIndex(prev => (prev - 1 + count) % count);
  }, [count]);

  useEffect(() => {
    if (!autoPlay || count <= 1 || viewMode !== 'orbital') return;
    const timer = setInterval(next, 4200);
    return () => clearInterval(timer);
  }, [autoPlay, count, viewMode, next]);

  if (count === 0) return null;

  const getRelativeOffset = (index: number) => {
    if (count === 1) return 0;
    let diff = index - activeIndex;
    if (diff > count / 2) diff -= count;
    if (diff < -count / 2) diff += count;
    return diff;
  };

  return (
    <section className="max-w-6xl mx-auto px-4 mb-10 sm:mb-12">
      {/* Gallery Header + Mode Switch */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
        <div>
          <span
            className="text-xs font-mono uppercase tracking-[0.25em] block mb-2"
            style={{ color: theme.primary }}
          >
            3D Love Story Stage
          </span>
          <h2
            className="font-script text-5xl sm:text-6xl leading-none"
            style={{
              background: `linear-gradient(135deg, ${theme.primary}, #ffffff, ${theme.secondary})`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Moments in Depth
          </h2>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="flex gap-1 p-1 rounded-xl bg-white/[0.06] border border-white/15 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setViewMode('orbital')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${viewMode === 'orbital' ? 'text-white shadow-md' : 'text-white/60 hover:text-white'
                }`}
              style={
                viewMode === 'orbital'
                  ? { background: `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})` }
                  : undefined
              }
            >
              <Layers className="w-3.5 h-3.5" /> 3D Stage
            </button>
            <button
              type="button"
              onClick={() => setViewMode('timeline')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${viewMode === 'timeline' ? 'text-white shadow-md' : 'text-white/60 hover:text-white'
                }`}
              style={
                viewMode === 'timeline'
                  ? { background: `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})` }
                  : undefined
              }
            >
              <Sparkles className="w-3.5 h-3.5" /> Story Cards
            </button>
          </div>

          {viewMode === 'orbital' && count > 1 && (
            <button
              type="button"
              onClick={() => setAutoPlay(p => !p)}
              className="p-2 rounded-xl bg-white/[0.06] hover:bg-white/15 border border-white/15 text-white/80 transition-colors"
              title={autoPlay ? 'Pause 3D rotation' : 'Resume 3D rotation'}
            >
              {autoPlay ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
          )}
        </div>
      </div>

      {/* MODE 1: 3D ORBITAL COVERFLOW STAGE */}
      {viewMode === 'orbital' && (
        <div className="space-y-6">
          <div
            className="relative h-[420px] sm:h-[490px] flex items-center justify-center overflow-visible select-none"
            style={{ perspective: '1500px', transformStyle: 'preserve-3d' }}
          >
            {/* Floor Reflection Halo */}
            <div
              className="absolute bottom-2 left-1/2 -translate-x-1/2 w-[75%] h-24 rounded-full blur-3xl opacity-35 pointer-events-none"
              style={{ background: `radial-gradient(circle, ${theme.primary}, transparent 70%)` }}
            />

            {images.map((image, index) => {
              const offset = getRelativeOffset(index);
              const isCenter = offset === 0;
              const absOffset = Math.abs(offset);
              const meta = storyItems[index % storyItems.length];
              const Icon = meta.icon;

              const translateX = offset * 210;
              const translateZ = isCenter ? 90 : -130 * absOffset;
              const rotateY = offset * -28;
              const scale = isCenter ? 1 : Math.max(0.72, 1 - absOffset * 0.16);
              const opacity = absOffset > 2 ? 0 : isCenter ? 1 : 0.62;

              return (
                <motion.div
                  key={index}
                  onClick={() => {
                    if (isCenter) {
                      onInspectImage?.(image, `${meta.title} — ${meta.subtitle}`);
                    } else {
                      setAutoPlay(false);
                      setActiveIndex(index);
                    }
                  }}
                  animate={{
                    x: translateX,
                    z: translateZ,
                    rotateY,
                    scale,
                    opacity,
                  }}
                  transition={{ type: 'spring', stiffness: 220, damping: 26 }}
                  style={{
                    transformStyle: 'preserve-3d',
                    zIndex: 20 - absOffset,
                  }}
                  className="absolute w-[270px] sm:w-[340px] md:w-[380px] cursor-pointer"
                >
                  <Tilt3DCard
                    maxTilt={isCenter ? 14 : 6}
                    scaleOnHover={isCenter ? 1.03 : 1.01}
                    glareColor={`rgba(${theme.glow}, 0.35)`}
                    className={`rounded-[2rem] p-3 border backdrop-blur-2xl shadow-[0_35px_80px_-15px_rgba(0,0,0,0.8)] ${isCenter ? 'border-white/35 bg-white/10' : 'border-white/15 bg-white/[0.04]'
                      }`}
                  >
                    <div
                      className="relative rounded-[1.45rem] overflow-hidden aspect-[4/5] border border-white/15"
                      style={{ transform: 'translateZ(18px)' }}
                    >
                      <img
                        src={image}
                        alt={meta.title}
                        draggable={false}
                        onContextMenu={e => e.preventDefault()}
                        onDragStart={e => e.preventDefault()}
                        className="w-full h-full object-cover select-none"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />

                      {isCenter && (
                        <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-md border border-white/20 text-[11px] font-mono text-white/90 flex items-center gap-1">
                          <Maximize2 className="w-3 h-3" /> Zoom
                        </div>
                      )}

                      <div
                        className="absolute bottom-4 inset-x-4 text-left"
                        style={{ transform: 'translateZ(34px)' }}
                      >
                        <div className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-widest mb-1" style={{ color: meta.color }}>
                          <Icon className="w-3.5 h-3.5" /> {meta.title}
                        </div>
                        <h3 className="font-serif text-xl sm:text-2xl font-semibold text-white leading-tight">
                          {meta.subtitle}
                        </h3>
                        <p className="text-xs text-white/75 mt-1 line-clamp-2">{meta.desc}</p>
                      </div>
                    </div>
                  </Tilt3DCard>
                </motion.div>
              );
            })}
          </div>

          {/* 3D Carousel Controls */}
          {count > 1 && (
            <div className="flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  prev();
                }}
                className="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center text-white transition-all hover:scale-105"
                aria-label="Previous photo"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.05] border border-white/10">
                {images.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setAutoPlay(false);
                      setActiveIndex(idx);
                    }}
                    className="h-2 rounded-full transition-all"
                    style={{
                      width: idx === activeIndex ? '24px' : '8px',
                      background:
                        idx === activeIndex
                          ? `linear-gradient(90deg, ${theme.primary}, ${theme.secondary})`
                          : 'rgba(255,255,255,0.28)',
                    }}
                    aria-label={`View photo ${idx + 1}`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  next();
                }}
                className="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center text-white transition-all hover:scale-105"
                aria-label="Next photo"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* MODE 2: 3D TILT STORY TIMELINE */}
      {viewMode === 'timeline' && (
        <div className="space-y-16">
          {images.map((image, index) => {
            const meta = storyItems[index % storyItems.length];
            const Icon = meta.icon;
            const isEven = index % 2 === 0;

            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.7 }}
                className={`grid grid-cols-1 md:grid-cols-12 gap-8 items-center ${isEven ? '' : 'md:[&>*:first-child]:order-2'
                  }`}
              >
                <div className="md:col-span-7">
                  <Tilt3DCard
                    maxTilt={12}
                    glareColor={`rgba(${theme.glow}, 0.35)`}
                    onClick={() => onInspectImage?.(image, `${meta.title} — ${meta.subtitle}`)}
                    className="cursor-pointer rounded-[2rem] p-3 border border-white/20 bg-white/[0.06] backdrop-blur-2xl shadow-2xl group"
                  >
                    <div
                      className="relative rounded-[1.5rem] overflow-hidden h-72 sm:h-96 border border-white/15"
                      style={{ transform: 'translateZ(20px)' }}
                    >
                      <img
                        src={image}
                        alt={meta.title}
                        draggable={false}
                        onContextMenu={e => e.preventDefault()}
                        onDragStart={e => e.preventDefault()}
                        className="w-full h-full object-cover select-none transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/55 backdrop-blur-md border border-white/20 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
                        <Maximize2 className="w-4 h-4" />
                      </div>
                    </div>
                  </Tilt3DCard>
                </div>

                <div className="md:col-span-5 space-y-4 px-2">
                  <div
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-white/15 bg-white/[0.05] text-xs font-mono uppercase tracking-widest"
                    style={{ color: meta.color }}
                  >
                    <Icon className="w-3.5 h-3.5" /> Chapter 0{index + 1} · {meta.title}
                  </div>
                  <h3 className="font-serif text-3xl sm:text-4xl font-semibold text-white leading-snug">
                    {meta.subtitle}
                  </h3>
                  <div
                    className="w-16 h-1 rounded-full"
                    style={{ background: `linear-gradient(90deg, ${theme.primary}, ${theme.secondary})` }}
                  />
                  <p className="text-white/70 text-base sm:text-lg italic font-light leading-relaxed">
                    {meta.desc}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </section>
  );
};

interface Lightbox3DModalProps {
  items: { url: string; caption: string }[];
  activeIndex: number | null;
  theme: ColorTheme;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
}

export const Lightbox3DModal: React.FC<Lightbox3DModalProps> = ({
  items,
  activeIndex,
  theme,
  onClose,
  onChangeIndex,
}) => {
  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onChangeIndex((activeIndex + 1) % items.length);
      if (e.key === 'ArrowLeft') onChangeIndex((activeIndex - 1 + items.length) % items.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIndex, items.length, onClose, onChangeIndex]);

  return (
    <AnimatePresence>
      {activeIndex !== null && items[activeIndex] && (
        <motion.div
          className="fixed inset-0 z-[130] bg-black/92 md:bg-black/85 md:backdrop-blur-2xl flex items-center justify-center p-4 sm:p-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute top-5 right-5 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white flex items-center justify-center z-20"
            aria-label="Close lightbox"
          >
            <X className="w-5 h-5" />
          </button>

          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={e => {
                  e.stopPropagation();
                  onChangeIndex((activeIndex - 1 + items.length) % items.length);
                }}
                className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white flex items-center justify-center z-20"
                aria-label="Previous image"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={e => {
                  e.stopPropagation();
                  onChangeIndex((activeIndex + 1) % items.length);
                }}
                className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white flex items-center justify-center z-20"
                aria-label="Next image"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          <motion.div
            key={activeIndex}
            initial={{ opacity: 0, scale: 0.9, rotateX: 8 }}
            animate={{ opacity: 1, scale: 1, rotateX: 0 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            onClick={e => e.stopPropagation()}
            className="max-w-3xl w-full"
          >
            <Tilt3DCard
              maxTilt={8}
              scaleOnHover={1.01}
              glareColor={`rgba(${theme.glow}, 0.25)`}
              className="rounded-3xl p-3 border border-white/20 bg-slate-950/70 shadow-2xl"
            >
              <img
                src={items[activeIndex].url}
                alt={items[activeIndex].caption}
                draggable={false}
                onContextMenu={e => e.preventDefault()}
                onDragStart={e => e.preventDefault()}
                className="w-full max-h-[75vh] object-contain rounded-2xl select-none"
              />
              <div className="pt-3 pb-1 px-2 text-center">
                <p className="font-serif text-lg sm:text-xl text-white">{items[activeIndex].caption}</p>
              </div>
            </Tilt3DCard>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

