
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Film,
  Layers,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  Maximize2,
  Sparkles,
} from 'lucide-react';
import Tilt3DCard from './ui/Tilt3DCard';
import AdaptiveImageCanvas from './ui/AdaptiveImageCanvas';
import { GoldFiligreeCorner } from './RoyalOrnaments';
import { ColorTheme } from '../utils/colorTheme';
import { useIsMobile } from '../utils/useIsMobile';

interface CinemaStory3DShowcaseProps {
  photos: string[];
  maleName: string;
  femaleName: string;
  lang: 'ta' | 'en';
  theme: ColorTheme;
  onInspectImage: (url: string) => void;
}

export const CinemaStory3DShowcase: React.FC<CinemaStory3DShowcaseProps> = ({
  photos,
  maleName,
  femaleName,
  lang,
  onInspectImage,
}) => {
  const isMobile = useIsMobile();
  const [viewMode, setViewMode] = useState<'stage' | 'wall'>('stage');
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 640 : true
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 640px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (viewMode !== 'stage' || !isPlaying || photos.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIdx(i => (i + 1) % photos.length);
    }, 3600);
    return () => clearInterval(timer);
  }, [viewMode, isPlaying, photos.length]);

  if (photos.length === 0) return null;

  // Fixed Signature Royal Champagne & Antique Gold palette (never overrides with user theme)
  const accent = '#D4AF37';
  const glow = '212, 175, 55';

  const prevIdx = (activeIdx - 1 + photos.length) % photos.length;
  const nextIdx = (activeIdx + 1) % photos.length;
  const wingOffset = isDesktop ? 255 : 112;

  return (
    <div className="max-w-5xl mx-auto">
      {/* Section Header + Mode Switcher */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <div
            className="hidden sm:block w-14 h-px"
            style={{ background: `linear-gradient(90deg, transparent, ${accent})` }}
          />
          <div>
            <span className="block text-[10px] font-mono uppercase tracking-[0.26em] text-[#8A6728]">
              {lang === 'ta' ? 'காதல் நினைவுகள்' : 'Our Story In Frames'}
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#3A2618]">
              {lang === 'ta' ? 'புகைப்படத் தொகுப்பு' : 'Our Story Gallery'}
            </h2>
          </div>
        </div>

        <div className="inline-flex gap-1 p-1 rounded-full bg-[#FFFDF9]/90 border border-[#D4AF37]/40 shadow-sm">
          <button
            type="button"
            onClick={() => setViewMode('stage')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all ${viewMode === 'stage'
                ? 'bg-[#3A2618] text-[#FCEBA7] shadow-sm'
                : 'text-[#4A2E1B] hover:bg-[#F3EADA]'
              }`}
          >
            <Film className="w-3.5 h-3.5" />
            <span>{lang === 'ta' ? '3D மேடை' : '3D Showcase'}</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('wall')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all ${viewMode === 'wall'
                ? 'bg-[#3A2618] text-[#FCEBA7] shadow-sm'
                : 'text-[#4A2E1B] hover:bg-[#F3EADA]'
              }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{lang === 'ta' ? 'புகைப்படச் சுவர்' : 'Gallery Wall'}</span>
          </button>
        </div>
      </div>

      {/* VIEW 1: AIRY IVORY & GOLD 3D SPATIAL GALLERY STAGE */}
      {viewMode === 'stage' ? (
        <div
          className="relative rounded-[1.85rem] overflow-hidden border py-8 sm:py-10 px-4 sm:px-8 md:backdrop-blur-lg select-none"
          style={{
            background: isMobile
              ? 'linear-gradient(170deg, rgba(255, 253, 249, 0.98) 0%, rgba(244, 236, 222, 0.96) 65%, rgba(233, 220, 198, 0.94) 100%)'
              : 'linear-gradient(170deg, rgba(255, 253, 249, 0.88) 0%, rgba(244, 236, 222, 0.78) 65%, rgba(233, 220, 198, 0.72) 100%)',
            borderColor: `${accent}60`,
            boxShadow: isMobile
              ? '0 14px 32px rgba(58, 38, 24, 0.12)'
              : `0 24px 56px rgba(58, 38, 24, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.9)`,
          }}
        >
          {/* Soft Ambient Color Halo From Active Story Image (Desktop only) */}
          {!isMobile && (
            <img
              src={photos[activeIdx]}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-full h-full object-cover scale-125 blur-3xl opacity-20 saturate-125 transition-all duration-700"
            />
          )}

          {/* Fine Champagne Crest Line */}
          <div
            aria-hidden="true"
            className="pointer-events-none relative z-10 mx-auto max-w-md h-px mb-4 opacity-55"
            style={{ background: `linear-gradient(90deg, transparent, ${accent}, transparent)` }}
          />

          {/* 3D Perspective Stage */}
          <div
            className="relative z-10 flex items-center justify-center min-h-[290px] sm:min-h-[360px]"
            style={{ perspective: '1650px', transformStyle: 'preserve-3d' }}
          >
            {/* Floor Champagne Pedestal Glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-1 w-64 sm:w-96 h-12 rounded-full blur-2xl opacity-50"
              style={{ background: 'radial-gradient(circle, rgba(212,175,55,0.45), transparent 72%)' }}
            />

            {/* Left Neighbor Frame (Warm Ivory Cotton Mat + Dynamic Arc Tilt) */}
            {photos.length > 1 && (
              <motion.div
                key={`wing-left-${prevIdx}`}
                initial={{ opacity: 0, x: -wingOffset * 1.15, rotateY: 32, rotateZ: -4, scale: 0.65 }}
                animate={{ opacity: 0.52, x: -wingOffset, rotateY: 26, rotateZ: -2, scale: 0.74 }}
                transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => {
                  setIsPlaying(false);
                  setActiveIdx(prevIdx);
                }}
                className="hidden sm:block absolute w-[250px] cursor-pointer z-10 hover:opacity-80 transition-opacity"
                style={{ filter: 'blur(0.5px)' }}
              >
                <div
                  className="rounded-2xl p-2 bg-gradient-to-b from-[#FFFDF9] to-[#F3E8D4] border shadow-[0_18px_36px_rgba(58,38,24,0.18)] overflow-hidden"
                  style={{ borderColor: `${accent}60` }}
                >
                  <AdaptiveImageCanvas src={photos[prevIdx]} alt="Previous scene" mode="natural" maxHeight="250px" />
                </div>
              </motion.div>
            )}

            {/* Right Neighbor Frame */}
            {photos.length > 2 && (
              <motion.div
                key={`wing-right-${nextIdx}`}
                initial={{ opacity: 0, x: wingOffset * 1.15, rotateY: -32, rotateZ: 4, scale: 0.65 }}
                animate={{ opacity: 0.52, x: wingOffset, rotateY: -26, rotateZ: 2, scale: 0.74 }}
                transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => {
                  setIsPlaying(false);
                  setActiveIdx(nextIdx);
                }}
                className="hidden sm:block absolute w-[250px] cursor-pointer z-10 hover:opacity-80 transition-opacity"
                style={{ filter: 'blur(0.5px)' }}
              >
                <div
                  className="rounded-2xl p-2 bg-gradient-to-b from-[#FFFDF9] to-[#F3E8D4] border shadow-[0_18px_36px_rgba(58,38,24,0.18)] overflow-hidden"
                  style={{ borderColor: `${accent}60` }}
                >
                  <AdaptiveImageCanvas src={photos[nextIdx]} alt="Next scene" mode="natural" maxHeight="250px" />
                </div>
              </motion.div>
            )}

            {/* Active Focused Center Heirloom Frame (100% Original Uncropped Dimensions + Sculpted Gold Mat) */}
            <AnimatePresence exitBeforeEnter>
              <motion.div
                key={`stage-active-${activeIdx}`}
                initial={{
                  opacity: 0,
                  scale: 0.9,
                  rotateY: 14,
                  clipPath: 'inset(0% 16% 0% 16% round 18px)',
                }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  rotateY: 0,
                  clipPath: 'inset(0% 0% 0% 0% round 18px)',
                }}
                exit={{ opacity: 0, scale: 0.94, rotateY: -14 }}
                transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-30 w-full max-w-[330px] sm:max-w-[450px]"
              >
                <Tilt3DCard
                  maxTilt={11}
                  glareColor={`rgba(${glow}, 0.28)`}
                  onClick={() => onInspectImage(photos[activeIdx])}
                  className="cursor-pointer rounded-[1.45rem] p-3 sm:p-4 border-2 border-[#D4AF37]/70 bg-gradient-to-b from-[#FFFDF9] via-[#FAF3E6] to-[#EFE3CE] shadow-[0_28px_64px_rgba(58,38,24,0.24)] group relative"
                >
                  <GoldFiligreeCorner className="w-10 h-10 absolute top-1 left-1 z-30 opacity-90 pointer-events-none" />
                  <GoldFiligreeCorner className="w-10 h-10 absolute top-1 right-1 z-30 opacity-90 pointer-events-none" flipX />

                  <div
                    className="relative rounded-xl overflow-hidden bg-[#1D1510]/95 shadow-inner"
                    style={{ border: `1px solid ${accent}65` }}
                  >
                    <motion.div
                      initial={{ x: '-120%' }}
                      animate={{ x: '220%' }}
                      transition={{ duration: 1.4, ease: 'easeInOut' }}
                      className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/40 to-transparent z-20"
                    />

                    <AdaptiveImageCanvas
                      src={photos[activeIdx]}
                      alt={`Story moment ${activeIdx + 1}`}
                      mode="natural"
                      maxHeight={isDesktop ? '390px' : '320px'}
                      imgClassName="group-hover:scale-[1.02] transition-transform duration-700"
                    />

                    <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/45 backdrop-blur-md border border-white/25 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-20">
                      <Maximize2 className="w-3.5 h-3.5" />
                    </div>
                  </div>

                  {/* Refined Ivory & Brushed-Gold Caption Plaque */}
                  <div className="mt-3 pt-2.5 pb-0.5 px-2 border-t border-[#D4AF37]/30 flex items-center justify-between text-[#3A2618]">
                    <div className="flex items-center gap-2 min-w-0">
                      <Sparkles className="w-3.5 h-3.5 flex-shrink-0 text-[#8A6728]" />
                      <span className="font-serif italic text-xs sm:text-sm truncate text-[#4A2E1B] font-medium">
                        {lang === 'ta'
                          ? `நினைவு #${activeIdx + 1}`
                          : `Chapter 0${activeIdx + 1}`} · {maleName} &amp; {femaleName}
                      </span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-[#3A2618]/5 border border-[#D4AF37]/35 text-[10px] font-mono text-[#7A5C28] flex-shrink-0">
                      0{activeIdx + 1} / 0{photos.length}
                    </span>
                  </div>
                </Tilt3DCard>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Sleek Warm Ivory Scrubber Dock */}
          {photos.length > 1 && (
            <div className="relative z-30 mt-5 flex flex-col items-center gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setActiveIdx(prevIdx);
                  }}
                  className="p-2 rounded-full bg-[#FFFDF9]/90 hover:bg-white border border-[#D4AF37]/40 text-[#3A2618] shadow-sm transition-colors"
                  aria-label="Previous story scene"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsPlaying(p => !p)}
                  className="px-4 py-1.5 rounded-full text-xs font-mono font-semibold text-[#2B1B0E] flex items-center gap-1.5 shadow-sm border border-[#FFF4CA]"
                  style={{ background: `linear-gradient(135deg, #FFF4CA, ${accent})` }}
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                  <span>{isPlaying ? 'Pause Showcase' : 'Play Showcase'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setActiveIdx(nextIdx);
                  }}
                  className="p-2 rounded-full bg-[#FFFDF9]/90 hover:bg-white border border-[#D4AF37]/40 text-[#3A2618] shadow-sm transition-colors"
                  aria-label="Next story scene"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap justify-center gap-2 pt-1">
                {photos.map((url, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setActiveIdx(idx);
                    }}
                    className={`w-12 h-9 rounded-lg overflow-hidden border transition-all bg-[#FFFDF9] ${idx === activeIdx
                        ? 'scale-110 shadow-md opacity-100'
                        : 'opacity-55 hover:opacity-85 scale-95 border-[#DFD2BE]'
                      }`}
                    style={idx === activeIdx ? { borderColor: accent, boxShadow: `0 0 10px ${accent}65` } : undefined}
                  >
                    <img src={url} alt={`Thumb ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* VIEW 2: MUSEUM COTTON-IVORY EXHIBITION WALL */
        <div className="columns-1 sm:columns-2 md:columns-3 gap-6 space-y-6">
          {photos.map((imgUrl, idx) => {
            const fromLeft = idx % 2 === 0;
            return (
              <motion.div
                key={idx}
                initial={{
                  opacity: 0,
                  x: fromLeft ? -28 : 28,
                  y: 26,
                  rotateY: fromLeft ? 12 : -12,
                }}
                whileInView={{
                  opacity: 1,
                  x: 0,
                  y: 0,
                  rotateY: 0,
                }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.8, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="break-inside-avoid"
                style={{ perspective: '1000px' }}
              >
                <Tilt3DCard
                  maxTilt={10}
                  glareColor={`rgba(${glow}, 0.25)`}
                  onClick={() => onInspectImage(imgUrl)}
                  className="cursor-pointer rounded-2xl p-3 bg-[#FFFDF9] border border-[#D4AF37]/40 shadow-[0_16px_38px_rgba(58,38,24,0.14)] group relative overflow-hidden"
                >
                  <motion.div
                    initial={{ x: '-120%' }}
                    whileInView={{ x: '220%' }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.3, delay: 0.2 + idx * 0.08 }}
                    className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/50 to-transparent z-20"
                  />
                  <div
                    className="relative rounded-xl overflow-hidden bg-[#FAF5EB]"
                    style={{ border: `1px solid ${accent}38` }}
                  >
                    <AdaptiveImageCanvas
                      src={imgUrl}
                      alt={`Memory ${idx + 1}`}
                      mode="natural"
                      maxHeight="460px"
                      imgClassName="group-hover:scale-[1.025] transition-transform duration-700"
                    />
                    <div className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-black/45 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-20">
                      <Maximize2 className="w-3.5 h-3.5" />
                    </div>
                  </div>
                  <div className="pt-2.5 pb-0.5 px-1 flex items-center justify-between text-[#3A2618]">
                    <span className="font-serif italic text-xs text-[#4A2E1B]">
                      {lang === 'ta' ? `நினைவு #${idx + 1}` : `Chapter 0${idx + 1}`} · {maleName} &amp; {femaleName}
                    </span>
                    <Sparkles className="w-3 h-3 text-[#8A6728]" />
                  </div>
                </Tilt3DCard>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CinemaStory3DShowcase;
