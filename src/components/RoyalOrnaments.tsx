import React, { useRef } from 'react';
import { motion, useMotionValue, useScroll, useSpring, useTransform, MotionValue } from 'framer-motion';
import { Maximize2 } from 'lucide-react';
import Tilt3DCard from './ui/Tilt3DCard';
import AdaptiveImageCanvas from './ui/AdaptiveImageCanvas';
import { useTransparentCutoutInfo } from '../utils/useHasTransparentBg';
import { useIsMobile } from '../utils/useIsMobile';
import silkCreamRose3D from '../assets/silk-cream-rose.png';
import silkSageLeaf3D from '../assets/silk-sage-leaf.png';
import silkBlushPeony3D from '../assets/silk-blush-peony.png';
import silkIvoryOrchid3D from '../assets/silk-ivory-orchid.png';
import silkSageEucalyptus3D from '../assets/silk-sage-eucalyptus.png';

export type FloralSpecies = 'cream-rose' | 'peony' | 'jasmine' | 'olive' | 'leaf';

const FLORAL_ASSET_MAP: Record<FloralSpecies, string> = {
  'cream-rose': silkCreamRose3D,
  peony: silkBlushPeony3D,
  jasmine: silkIvoryOrchid3D,
  olive: silkSageEucalyptus3D,
  leaf: silkSageLeaf3D,
};

export const GoldFiligreeCorner: React.FC<{ className?: string; flipX?: boolean; flipY?: boolean }> = ({
  className = 'w-20 h-20',
  flipX = false,
  flipY = false,
}) => (
  <svg
    viewBox="0 0 120 120"
    className={className}
    style={{
      transform: `scale(${flipX ? -1 : 1}, ${flipY ? -1 : 1})`,
      filter: 'drop-shadow(0 2px 6px rgba(58, 38, 24, 0.25))',
    }}
    fill="none"
  >
    <defs>
      <linearGradient id="goldOrnFine" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFF4C8" />
        <stop offset="48%" stopColor="#D4AF37" />
        <stop offset="100%" stopColor="#7A5C28" />
      </linearGradient>
    </defs>
    {/* Crisp Art-Deco + Mughal Mitered Hairlines */}
    <path d="M10 110 L10 10 L110 10" stroke="url(#goldOrnFine)" strokeWidth="1.5" strokeLinecap="square" />
    <path d="M18 96 L18 18 L96 18" stroke="url(#goldOrnFine)" strokeWidth="0.9" opacity="0.65" />
    <path
      d="M10 64 C22 64, 30 52, 24 38 C32 30, 38 22, 64 10"
      stroke="url(#goldOrnFine)"
      strokeWidth="1.25"
      strokeLinecap="round"
    />
    <path
      d="M18 42 C28 42, 34 34, 42 18"
      stroke="url(#goldOrnFine)"
      strokeWidth="0.95"
      strokeLinecap="round"
      opacity="0.85"
    />
    {/* Faceted Diamond Vertex */}
    <polygon points="18,18 27,22 22,27" fill="url(#goldOrnFine)" opacity="0.9" />
    <circle cx="10" cy="10" r="2.2" fill="#FFF7D6" />
    <circle cx="64" cy="10" r="1.5" fill="#FCEBA7" />
    <circle cx="10" cy="64" r="1.5" fill="#FCEBA7" />
  </svg>
);

export const GoldCrownDivider: React.FC<{ className?: string }> = ({ className = 'w-48 h-10' }) => (
  <svg
    viewBox="0 0 280 48"
    className={className}
    style={{ filter: 'drop-shadow(0 2px 5px rgba(58, 38, 24, 0.2))' }}
    fill="none"
  >
    <defs>
      <linearGradient id="goldCrownFine" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#7A5C28" stopOpacity="0" />
        <stop offset="22%" stopColor="#D4AF37" />
        <stop offset="50%" stopColor="#FFF4CA" />
        <stop offset="78%" stopColor="#D4AF37" />
        <stop offset="100%" stopColor="#7A5C28" stopOpacity="0" />
      </linearGradient>
    </defs>
    <path d="M12 24 H104 M176 24 H268" stroke="url(#goldCrownFine)" strokeWidth="1.2" />
    <path d="M40 27 H98 M182 27 H240" stroke="url(#goldCrownFine)" strokeWidth="0.6" opacity="0.55" />
    {/* Faceted Emblem */}
    <polygon points="140,8 158,24 140,40 122,24" stroke="url(#goldCrownFine)" strokeWidth="1.4" fill="none" />
    <polygon points="140,14 150,24 140,34 130,24" fill="url(#goldCrownFine)" opacity="0.88" />
    <circle cx="112" cy="24" r="2.2" fill="#D4AF37" />
    <circle cx="168" cy="24" r="2.2" fill="#D4AF37" />
    <circle cx="140" cy="24" r="2.5" fill="#FFFDF5" />
  </svg>
);

export const GoldWaxSeal: React.FC<{ initials?: string; className?: string }> = ({
  initials = '♥',
  className = 'w-20 h-20',
}) => (
  <div
    className={`relative rounded-full flex items-center justify-center ${className}`}
    style={{
      background:
        'conic-gradient(from 35deg, #FCEBA7, #B8860B, #FFF2B8, #7A5C28, #D4AF37, #FCEBA7)',
      boxShadow:
        '0 14px 32px rgba(32, 18, 10, 0.48), inset 0 2px 4px rgba(255, 252, 230, 0.85), inset 0 -5px 10px rgba(58, 38, 16, 0.7)',
    }}
  >
    <div
      className="w-[82%] h-[82%] rounded-full flex items-center justify-center border"
      style={{
        borderColor: 'rgba(255, 245, 200, 0.45)',
        background: 'radial-gradient(circle at 38% 35%, #E7C96B 0%, #B8860B 58%, #6B4D12 100%)',
        boxShadow: 'inset 0 4px 8px rgba(42, 24, 10, 0.55), inset 0 -2px 4px rgba(255, 244, 195, 0.4)',
      }}
    >
      <div className="w-[84%] h-[84%] rounded-full border border-[#4A2E1B]/45 flex items-center justify-center">
        <span className="font-royal font-bold text-lg sm:text-xl text-[#3A220E] drop-shadow-[0_1px_0_rgba(255,245,200,0.8)] tracking-wider">
          {initials}
        </span>
      </div>
    </div>
  </div>
);

export const GoldLaurelBranch: React.FC<{ className?: string; mirror?: boolean }> = ({
  className = 'w-24 h-44',
  mirror = false,
}) => (
  <svg
    viewBox="0 0 120 220"
    className={className}
    style={{
      transform: mirror ? 'scaleX(-1)' : undefined,
      filter: 'drop-shadow(0 6px 12px rgba(58, 38, 24, 0.16))',
    }}
    fill="none"
  >
    <defs>
      <linearGradient id="leafGoldEtched" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFF4CA" />
        <stop offset="50%" stopColor="#D4AF37" />
        <stop offset="100%" stopColor="#7A5C28" />
      </linearGradient>
    </defs>
    <path d="M26 208 C36 155, 60 95, 92 18" stroke="url(#leafGoldEtched)" strokeWidth="1.6" strokeLinecap="round" />
    {[
      { x: 40, y: 175, rot: -40 },
      { x: 26, y: 155, rot: 35 },
      { x: 54, y: 140, rot: -42 },
      { x: 36, y: 118, rot: 32 },
      { x: 68, y: 102, rot: -45 },
      { x: 48, y: 80, rot: 28 },
      { x: 80, y: 65, rot: -44 },
      { x: 64, y: 46, rot: 24 },
      { x: 92, y: 24, rot: -15 },
    ].map((leaf, i) => (
      <path
        key={i}
        d="M0 0 C12 -7, 25 -7, 32 0 C25 8, 12 8, 0 0 Z"
        stroke="url(#leafGoldEtched)"
        strokeWidth="1.1"
        fill="rgba(212, 175, 55, 0.16)"
        transform={`translate(${leaf.x}, ${leaf.y}) rotate(${leaf.rot})`}
      />
    ))}
  </svg>
);

// Architectural 3D Glass & Brass Diorama Pavilion Frame for Celebration Events
const EventShrinePedestal: React.FC<{ children: React.ReactNode; glowRgba?: string }> = ({
  children,
  glowRgba = '212, 175, 55',
}) => (
  <div className="relative w-36 h-36 mx-auto flex items-center justify-center" style={{ perspective: '700px' }}>
    {/* Volumetric Ambient Core */}
    <div
      className="absolute inset-4 rounded-full blur-xl opacity-45 pointer-events-none"
      style={{ background: `radial-gradient(circle, rgba(${glowRgba}, 0.65), transparent 72%)` }}
    />
    {/* Suspended 3D Sculptural Pedestal */}
    <motion.div
      animate={{ y: [0, -4, 0], rotateY: [-4, 4, -4] }}
      transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
      className="relative w-32 h-32 flex items-center justify-center"
      style={{ transformStyle: 'preserve-3d' }}
    >
      {/* Frosted Brass Floor Plate */}
      <div
        className="absolute bottom-1 w-24 h-6 rounded-[100%] border border-[#D4AF37]/55"
        style={{
          transform: 'rotateX(70deg) translateZ(-12px)',
          background: 'radial-gradient(circle, rgba(252,235,167,0.35), rgba(58,38,24,0.22))',
          boxShadow: '0 8px 20px rgba(58,38,24,0.28)',
        }}
      />
      {children}
    </motion.div>
  </div>
);

export const EventDioramaMandap: React.FC = () => (
  <EventShrinePedestal glowRgba="212, 175, 55">
    <svg viewBox="0 0 140 130" className="w-28 h-28 drop-shadow-[0_8px_14px_rgba(58,38,24,0.25)]" fill="none">
      <defs>
        <linearGradient id="archWireGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF5CC" />
          <stop offset="50%" stopColor="#D4AF37" />
          <stop offset="100%" stopColor="#7A5C28" />
        </linearGradient>
      </defs>
      {/* Architectural Stepped Pavilion Wireframe */}
      <polygon points="70,12 114,42 26,42" stroke="url(#archWireGold)" strokeWidth="1.5" fill="rgba(255,244,202,0.14)" />
      <polygon points="70,20 100,42 40,42" stroke="url(#archWireGold)" strokeWidth="0.9" opacity="0.65" />
      <line x1="70" y1="6" x2="70" y2="12" stroke="#FFF4CA" strokeWidth="1.6" />
      <circle cx="70" cy="5" r="2.5" fill="#FCEBA7" />
      {/* Twin Pillars */}
      <rect x="34" y="42" width="6" height="62" stroke="url(#archWireGold)" strokeWidth="1.2" fill="rgba(212,175,55,0.16)" />
      <rect x="100" y="42" width="6" height="62" stroke="url(#archWireGold)" strokeWidth="1.2" fill="rgba(212,175,55,0.16)" />
      {/* Central Mughal Ogee Arch */}
      <path d="M40 104 V68 C40 52, 56 46, 70 40 C84 46, 100 52, 100 68 V104" stroke="url(#archWireGold)" strokeWidth="1.6" />
      {/* Suspended Acoustic Chandelier */}
      <line x1="70" y1="42" x2="70" y2="58" stroke="#FCEBA7" strokeWidth="1" />
      <circle cx="70" cy="64" r="7" stroke="#FFF4CA" strokeWidth="1.2" fill="rgba(252,235,167,0.3)" />
      <circle cx="70" cy="64" r="2.5" fill="#FFFDF5" />
      <rect x="24" y="104" width="92" height="5" rx="2" fill="url(#archWireGold)" />
    </svg>
  </EventShrinePedestal>
);

export const EventDioramaHomam: React.FC = () => (
  <EventShrinePedestal glowRgba="245, 158, 11">
    <svg viewBox="0 0 140 130" className="w-28 h-28 drop-shadow-[0_8px_14px_rgba(58,38,24,0.25)]" fill="none">
      <defs>
        <linearGradient id="homamBrass" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF4CA" />
          <stop offset="50%" stopColor="#D4AF37" />
          <stop offset="100%" stopColor="#7A5C28" />
        </linearGradient>
        <radialGradient id="flameAura" cx="50%" cy="60%" r="55%">
          <stop offset="0%" stopColor="#FFFBEB" />
          <stop offset="45%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="70" cy="52" r="28" fill="url(#flameAura)" opacity="0.7" />
      {/* Illuminated Sacred Homam Flame */}
      <motion.path
        d="M70 22 C82 40, 86 58, 76 70 C72 74, 68 74, 64 70 C54 58, 58 40, 70 22 Z"
        stroke="#FDE68A"
        strokeWidth="1.2"
        fill="rgba(249, 115, 22, 0.72)"
        animate={{ scaleY: [1, 1.09, 0.95, 1] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: '70px 72px' }}
      />
      <path d="M70 36 C76 47, 77 58, 70 67 C63 58, 64 47, 70 36 Z" fill="#FEF08A" />
      {/* Stepped Isometric Bronze Kundam */}
      <polygon points="34,76 106,76 96,90 44,90" stroke="url(#homamBrass)" strokeWidth="1.4" fill="rgba(212,175,55,0.22)" />
      <polygon points="40,90 100,90 92,101 48,101" stroke="url(#homamBrass)" strokeWidth="1.3" fill="rgba(184,134,11,0.25)" />
      <polygon points="46,101 94,101 88,110 52,110" stroke="url(#homamBrass)" strokeWidth="1.3" fill="rgba(122,92,40,0.28)" />
    </svg>
  </EventShrinePedestal>
);

export const EventDioramaFeast: React.FC = () => (
  <EventShrinePedestal glowRgba="212, 175, 55">
    <svg viewBox="0 0 140 130" className="w-28 h-28 drop-shadow-[0_8px_14px_rgba(58,38,24,0.25)]" fill="none">
      <defs>
        <linearGradient id="thaliGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF7D6" />
          <stop offset="50%" stopColor="#D4AF37" />
          <stop offset="100%" stopColor="#7A5C28" />
        </linearGradient>
      </defs>
      {/* Ornate Symmetrical Tilted Ceremonial Platter */}
      <ellipse cx="70" cy="76" rx="46" ry="22" stroke="url(#thaliGold)" strokeWidth="1.6" fill="rgba(255,252,240,0.2)" />
      <ellipse cx="70" cy="74" rx="38" ry="17" stroke="url(#thaliGold)" strokeWidth="0.9" strokeDasharray="3 3" opacity="0.7" />
      {/* Sculpted Serving Bowls */}
      <ellipse cx="70" cy="74" rx="14" ry="7" stroke="url(#thaliGold)" strokeWidth="1.4" fill="rgba(252,235,167,0.35)" />
      <ellipse cx="44" cy="71" rx="8" ry="4.5" stroke="url(#thaliGold)" strokeWidth="1.2" fill="rgba(252,235,167,0.25)" />
      <ellipse cx="96" cy="71" rx="8" ry="4.5" stroke="url(#thaliGold)" strokeWidth="1.2" fill="rgba(252,235,167,0.25)" />
      <ellipse cx="56" cy="60" rx="6.5" ry="3.5" stroke="url(#thaliGold)" strokeWidth="1.1" fill="rgba(255,244,202,0.22)" />
      <ellipse cx="84" cy="60" rx="6.5" ry="3.5" stroke="url(#thaliGold)" strokeWidth="1.1" fill="rgba(255,244,202,0.22)" />
      {/* Royal Fluted Chalice / Cloche Dome Halo */}
      <path d="M52 50 C52 34, 88 34, 88 50" stroke="url(#thaliGold)" strokeWidth="1.2" strokeDasharray="2 3" opacity="0.85" />
      <circle cx="70" cy="34" r="3" fill="#FCEBA7" />
    </svg>
  </EventShrinePedestal>
);

export interface Royal3DArchFrameProps {
  src?: string | null;
  alt: string;
  name: string;
  roleLabel?: string;
  variant?: 'hero' | 'heroine';
  surface?: 'ivory' | 'dark';
  maxHeight?: string;
  compact?: boolean;
  showSweep?: boolean;
  accentColor?: string;
  glowColor?: string;
  onInspect?: () => void;
}

export const Royal3DArchFrame: React.FC<Royal3DArchFrameProps> = ({
  src,
  alt,
  name,
  roleLabel,
  variant = 'hero',
  surface = 'ivory',
  maxHeight = '340px',
  compact = false,
  showSweep = false,
  accentColor = '#D4AF37',
  glowColor,
  onInspect,
}) => {
  const isHeroine = variant === 'heroine';
  const isDark = surface === 'dark';
  const { isTransparent: isTransparentCutout, trimmedSrc } = useTransparentCutoutInfo(src);
  const resolvedSrc = trimmedSrc || src;
  const glare = isHeroine ? 'rgba(255, 224, 232, 0.35)' : 'rgba(252, 235, 167, 0.38)';
  const auraRgba =
    glowColor || (isHeroine ? '244, 143, 177' : '212, 175, 55');

  return (
    <Tilt3DCard
      maxTilt={compact ? 7 : 10}
      glareColor={glare}
      onClick={onInspect}
      className={`${onInspect ? 'cursor-pointer' : ''} relative group select-none`}
    >
      {/* Sculpted Single-Body 3D Architectural Arch Pavilion (Light Airy Ivory OR Cinema Dark) */}
      <div
        className={`relative rounded-t-[140px] rounded-b-2xl overflow-hidden transition-all duration-300 ${
          compact ? 'p-1.5' : 'p-2.5 sm:p-3'
        }`}
        style={{
          background: isDark
            ? 'linear-gradient(175deg, rgba(28, 20, 17, 0.96) 0%, rgba(16, 11, 10, 0.98) 100%)'
            : 'linear-gradient(175deg, #FFFDF9 0%, #F5EDE0 62%, #ECE0CD 100%)',
          border: isDark
            ? `1px solid ${accentColor}65`
            : `1px solid ${accentColor}70`,
          boxShadow: isDark
            ? `0 26px 60px -12px rgba(0,0,0,0.85), 0 0 32px -6px rgba(${auraRgba}, 0.25), inset 0 1px 0 rgba(255,255,255,0.2)`
            : `0 22px 48px -14px rgba(58,38,24,0.22), 0 0 28px -8px rgba(${auraRgba}, 0.22), inset 0 1px 0 rgba(255,255,255,0.95)`,
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Whisper-thin inner brass hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-1.5 rounded-t-[134px] rounded-b-xl z-10"
          style={{
            border: isDark
              ? `1px solid ${accentColor}26`
              : `1px solid ${accentColor}30`,
          }}
        />

        {/* Integrated Arched Linen/Velvet Mat Window */}
        <div
          className="relative rounded-t-[130px] rounded-b-xl overflow-hidden"
          style={{
            background: isDark ? '#110C0B' : '#FAF5EB',
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Layer 0: Subtle Frosted Ambient Halo Filling Curved Vault (only for non-transparent photos) */}
          {src && !isTransparentCutout && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden"
            >
              <img
                src={src}
                alt=""
                draggable={false}
                className={`w-full h-full object-cover scale-125 blur-2xl ${
                  isDark ? 'opacity-45 brightness-75' : 'opacity-25 brightness-110 saturate-110'
                }`}
              />
              <div
                className="absolute inset-0"
                style={{
                  background: isDark
                    ? `radial-gradient(circle at 50% 42%, rgba(${auraRgba}, 0.14) 0%, rgba(12, 9, 8, 0.72) 85%)`
                    : `radial-gradient(circle at 50% 42%, rgba(255, 253, 249, 0.35) 0%, rgba(246, 238, 224, 0.85) 85%)`,
                }}
              />
            </div>
          )}

          {/* Layer 1: Crisp Uncropped Full-Original Portrait */}
          <div
            className={`relative z-10 w-full flex items-end justify-center ${
              compact
                ? isTransparentCutout
                  ? 'pt-2 pb-0 px-1'
                  : 'pt-3 pb-1 px-1'
                : isTransparentCutout
                ? 'pt-3 sm:pt-4 pb-0 px-1.5 sm:px-2'
                : 'pt-4 sm:pt-5 pb-1.5 px-2 sm:px-2.5'
            }`}
            style={{ transform: 'translateZ(22px)' }}
          >
            {resolvedSrc ? (
              <div
                className={
                  isTransparentCutout
                    ? 'relative w-full bg-transparent overflow-visible'
                    : `relative w-full rounded-t-[108px] rounded-b-lg overflow-hidden bg-transparent ${
                        isDark
                          ? 'shadow-[0_18px_36px_rgba(0,0,0,0.65)]'
                          : 'shadow-[0_14px_30px_rgba(58,38,24,0.16)]'
                      }`
                }
                style={isTransparentCutout ? undefined : { border: `1px solid ${accentColor}48` }}
              >
                {showSweep && !isTransparentCutout && (
                  <motion.div
                    initial={{ x: '-130%' }}
                    animate={{ x: '230%' }}
                    transition={{ duration: 1.45, ease: 'easeInOut' }}
                    className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/45 to-transparent z-20"
                  />
                )}
                <AdaptiveImageCanvas
                  src={resolvedSrc}
                  alt={alt}
                  mode="natural"
                  allowShadowOverflow={isTransparentCutout}
                  maxHeight={maxHeight}
                  imgStyle={
                    isTransparentCutout
                      ? { filter: 'drop-shadow(0 14px 22px rgba(48, 28, 16, 0.36))' }
                      : undefined
                  }
                  imgClassName="group-hover:scale-[1.025] transition-transform duration-700"
                />
                {onInspect && (
                  <div className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-black/45 backdrop-blur-md border border-white/25 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-20">
                    <Maximize2 className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            ) : (
              <div
                className={`w-full flex items-center justify-center rounded-xl ${
                  compact ? 'h-20' : 'h-52 sm:h-60'
                } ${isDark ? 'bg-white/[0.04]' : 'bg-[#EFE5D4]/60'}`}
              >
                <span className={`font-script ${isDark ? 'text-[#FCEBA7]' : 'text-[#3A2618]'} ${compact ? 'text-3xl' : 'text-7xl'}`}>
                  {name.trim().charAt(0) || '?'}
                </span>
              </div>
            )}
          </div>

          {/* Layer 2: Clean Editorial Silk/Glass Nameplate */}
          <div
            className={`relative z-20 text-center ${
              compact
                ? isTransparentCutout
                  ? '-mt-2 py-1 px-2'
                  : 'py-1.5 px-2'
                : isTransparentCutout
                ? '-mt-4 pt-3 pb-2 px-4'
                : 'pt-2 pb-3 px-4'
            }`}
            style={{
              transform: 'translateZ(34px)',
              background: isDark
                ? 'linear-gradient(180deg, rgba(16,11,10,0) 0%, rgba(16,11,10,0.86) 48%, rgba(12,8,7,0.94) 100%)'
                : 'linear-gradient(180deg, rgba(250,245,235,0) 0%, rgba(250,245,235,0.88) 45%, rgba(244,236,222,0.96) 100%)',
            }}
          >
            {roleLabel && (
              <span
                className={`block font-mono uppercase tracking-[0.24em] ${
                  compact ? 'text-[7px]' : 'text-[9px] sm:text-[10px]'
                }`}
                style={{ color: isDark ? accentColor : '#8A6728' }}
              >
                {roleLabel}
              </span>
            )}
            <span
              className={`font-royal font-bold block truncate mt-0.5 ${
                compact ? 'text-xs' : 'text-base sm:text-xl'
              } ${isDark ? 'text-[#FAF6EE]' : 'text-[#3A2618]'}`}
            >
              {name}
            </span>
          </div>
        </div>
      </div>
    </Tilt3DCard>
  );
};

// Luxury Pastel & Ivory Silk Botanical Cutout (Supports 5 Non-Lotus Silk Varieties)
export const SilkBotanicalBloom3D: React.FC<{
  className?: string;
  species?: FloralSpecies;
  mirrorX?: boolean;
  idSuffix?: string;
}> = ({ className = 'w-20 h-20', species = 'cream-rose', mirrorX = false }) => (
  <img
    src={FLORAL_ASSET_MAP[species]}
    alt=""
    aria-hidden="true"
    draggable={false}
    className={`object-contain max-w-full max-h-full pointer-events-none select-none ${className}`}
    style={{
      transform: mirrorX ? 'scaleX(-1)' : undefined,
      filter: 'drop-shadow(0 10px 14px rgba(58, 38, 24, 0.24))',
    }}
  />
);

// Luxury Dusty-Sage Eucalyptus & Leaf Foliage Cutout
export const SilkBotanicalFoliage3D: React.FC<{
  className?: string;
  species?: 'leaf' | 'olive';
  mirrorX?: boolean;
  idSuffix?: string;
}> = ({ className = 'w-12 h-16', species = 'leaf', mirrorX = false }) => (
  <img
    src={FLORAL_ASSET_MAP[species]}
    alt=""
    aria-hidden="true"
    draggable={false}
    className={`object-contain max-w-full max-h-full pointer-events-none select-none ${className}`}
    style={{
      transform: mirrorX ? 'scaleX(-1)' : undefined,
      filter: 'drop-shadow(0 8px 12px rgba(58, 38, 24, 0.20))',
    }}
  />
);

export type OctagonalFloralPreset =
  | 'hero-banner'
  | 'celebration-0'
  | 'celebration-1'
  | 'celebration-2'
  | 'closing-seal';

export interface SculptedOctagonalSlab3DProps {
  variant?: 'ivory' | 'burgundy';
  compact?: boolean;
  showFoliage?: boolean;
  floralPreset?: OctagonalFloralPreset;
  maxTilt?: number;
  className?: string;
  children: React.ReactNode;
}

const makeOctagonPolygon = (notchPx: number) =>
  `polygon(${notchPx}px 0%, calc(100% - ${notchPx}px) 0%, 100% ${notchPx}px, 100% calc(100% - ${notchPx}px), calc(100% - ${notchPx}px) 100%, ${notchPx}px 100%, 0% calc(100% - ${notchPx}px), 0% ${notchPx}px)`;

interface FloralSlotConfig {
  species: FloralSpecies;
  mirrorX?: boolean;
  posClass: string;
  depthFactor: number;
  zOffsetPx: number;
  scrollDriftPx: number;
  initial: Record<string, any>;
  whileInView: Record<string, any>;
  animate: Record<string, any>;
  transition: Record<string, any>;
  origin?: string;
}

const OCTAGONAL_PRESETS: Record<OctagonalFloralPreset, FloralSlotConfig[]> = {
  'hero-banner': [
    {
      species: 'olive',
      posClass: '-left-6 sm:-left-9 top-[9%] w-14 h-20 sm:w-20 sm:h-28',
      depthFactor: 14,
      zOffsetPx: 32,
      scrollDriftPx: -18,
      initial: { opacity: 0, x: -30, y: -12, rotate: -42, scale: 0.65 },
      whileInView: { opacity: 1, x: 0, y: 0, rotate: -18, scale: 1 },
      animate: { rotate: [-18, -7, -15, -18], x: [0, 4, -2, 0], y: [0, -6, 2, 0] },
      transition: { duration: 7.4, repeat: Infinity, ease: [0.42, 0, 0.2, 1] },
      origin: 'bottom right',
    },
    {
      species: 'peony',
      posClass: 'left-[8%] sm:left-[12%] -bottom-6 w-14 h-14 sm:w-20 sm:h-20',
      depthFactor: -10,
      zOffsetPx: 44,
      scrollDriftPx: 14,
      initial: { opacity: 0, y: 22, scale: 0.45, rotateY: -65 },
      whileInView: { opacity: 1, y: 0, scale: 1, rotateY: 0 },
      animate: { rotateY: [-14, 16, -14], x: [0, -5, 3, 0], y: [0, -5, 0] },
      transition: { duration: 6.1, repeat: Infinity, ease: [0.37, 0, 0.63, 1] },
    },
    {
      species: 'jasmine',
      posClass: 'right-[10%] -top-6 w-14 h-14 sm:w-20 sm:h-20',
      depthFactor: 16,
      zOffsetPx: 40,
      scrollDriftPx: -14,
      initial: { opacity: 0, y: -24, x: 14, scale: 0.5 },
      whileInView: { opacity: 1, y: 0, x: 0, scale: 1 },
      animate: { x: [0, 6, -3, 0], y: [0, -7, 2, 0], rotate: [8, 19, 5, 8] },
      transition: { duration: 6.6, repeat: Infinity, ease: [0.42, 0, 0.2, 1] },
    },
    {
      species: 'leaf',
      mirrorX: true,
      posClass: '-right-4 sm:-right-6 top-[56%] w-10 h-14 sm:w-12 sm:h-16',
      depthFactor: -14,
      zOffsetPx: 26,
      scrollDriftPx: 16,
      initial: { opacity: 0, x: 24, rotate: 38 },
      whileInView: { opacity: 1, x: 0, rotate: 18 },
      animate: { rotate: [18, 30, 12, 18], y: [0, 6, -3, 0], x: [0, 4, 0] },
      transition: { duration: 5.2, repeat: Infinity, ease: [0.37, 0, 0.63, 1] },
    },
  ],
  'celebration-0': [
    {
      species: 'jasmine',
      posClass: 'left-[10%] -top-5 w-11 h-11 sm:w-12 sm:h-12',
      depthFactor: 10,
      zOffsetPx: 30,
      scrollDriftPx: -10,
      initial: { opacity: 0, y: -16, scale: 0.5, rotate: -26 },
      whileInView: { opacity: 1, y: 0, scale: 1, rotate: -10 },
      animate: { rotate: [-10, 4, -6, -10], x: [0, 4, -2, 0], y: [0, -4, 0] },
      transition: { duration: 5.4, repeat: Infinity, ease: [0.42, 0, 0.2, 1] },
    },
    {
      species: 'leaf',
      mirrorX: true,
      posClass: '-right-3 bottom-[16%] w-8 h-11 sm:w-9 sm:h-12',
      depthFactor: -9,
      zOffsetPx: 22,
      scrollDriftPx: 11,
      initial: { opacity: 0, x: 14, rotate: 34 },
      whileInView: { opacity: 1, x: 0, rotate: 18 },
      animate: { rotate: [18, 30, 14, 18], y: [0, 4, -2, 0] },
      transition: { duration: 4.5, repeat: Infinity, ease: [0.37, 0, 0.63, 1] },
    },
  ],
  'celebration-1': [
    {
      species: 'peony',
      posClass: 'right-[12%] -top-5 w-11 h-11 sm:w-12 sm:h-12',
      depthFactor: -12,
      zOffsetPx: 34,
      scrollDriftPx: -12,
      initial: { opacity: 0, y: -14, scale: 0.45, rotateY: 60 },
      whileInView: { opacity: 1, y: 0, scale: 1, rotateY: 0 },
      animate: { rotateY: [-14, 14, -14], x: [0, -4, 3, 0], y: [0, -4, 2, 0] },
      transition: { duration: 5.9, repeat: Infinity, ease: [0.42, 0, 0.2, 1] },
    },
    {
      species: 'olive',
      posClass: '-left-4 bottom-[18%] w-9 h-12 sm:w-10 sm:h-14',
      depthFactor: 11,
      zOffsetPx: 24,
      scrollDriftPx: 10,
      initial: { opacity: 0, x: -14, rotate: -32, scale: 0.7 },
      whileInView: { opacity: 1, x: 0, rotate: -14, scale: 1 },
      animate: { rotate: [-14, -3, -18, -14], y: [0, 3, -2, 0] },
      transition: { duration: 5.1, repeat: Infinity, ease: [0.37, 0, 0.63, 1] },
      origin: 'bottom left',
    },
  ],
  'celebration-2': [
    {
      species: 'olive',
      mirrorX: true,
      posClass: '-right-4 top-[18%] w-9 h-12 sm:w-10 sm:h-14',
      depthFactor: 10,
      zOffsetPx: 26,
      scrollDriftPx: -11,
      initial: { opacity: 0, x: 16, rotate: 30, scale: 0.7 },
      whileInView: { opacity: 1, x: 0, rotate: 14, scale: 1 },
      animate: { rotate: [14, 25, 9, 14], y: [0, -4, 2, 0] },
      transition: { duration: 5.7, repeat: Infinity, ease: [0.42, 0, 0.2, 1] },
      origin: 'bottom right',
    },
    {
      species: 'cream-rose',
      posClass: 'left-[14%] -bottom-5 w-11 h-11 sm:w-12 sm:h-12',
      depthFactor: -11,
      zOffsetPx: 32,
      scrollDriftPx: 12,
      initial: { opacity: 0, y: 14, scale: 0.5 },
      whileInView: { opacity: 1, y: 0, scale: 1 },
      animate: { scale: [1, 1.07, 0.98, 1], x: [0, 4, -3, 0], rotate: [5, -6, 5] },
      transition: { duration: 5.3, repeat: Infinity, ease: [0.37, 0, 0.63, 1] },
    },
  ],
  'closing-seal': [
    {
      species: 'jasmine',
      posClass: 'left-[12%] -top-6 w-14 h-14 sm:w-20 sm:h-20',
      depthFactor: 14,
      zOffsetPx: 36,
      scrollDriftPx: -15,
      initial: { opacity: 0, y: -18, scale: 0.45, rotate: -24 },
      whileInView: { opacity: 1, y: 0, scale: 1, rotate: -8 },
      animate: { rotateY: [-14, 16, -14], x: [0, -4, 3, 0], y: [0, -5, 0] },
      transition: { duration: 5.6, repeat: Infinity, ease: [0.42, 0, 0.2, 1] },
    },
    {
      species: 'olive',
      mirrorX: true,
      posClass: '-right-5 sm:-right-8 top-[20%] w-12 h-16 sm:w-16 sm:h-24',
      depthFactor: -12,
      zOffsetPx: 28,
      scrollDriftPx: 12,
      initial: { opacity: 0, x: 24, rotate: 34 },
      whileInView: { opacity: 1, x: 0, rotate: 16 },
      animate: { rotate: [16, 26, 10, 16], y: [0, -4, 3, 0] },
      transition: { duration: 6.2, repeat: Infinity, ease: [0.37, 0, 0.63, 1] },
      origin: 'bottom right',
    },
    {
      species: 'peony',
      posClass: '-left-5 sm:-left-8 bottom-[14%] w-14 h-14 sm:w-20 sm:h-20',
      depthFactor: -13,
      zOffsetPx: 42,
      scrollDriftPx: 16,
      initial: { opacity: 0, x: -20, scale: 0.45, rotateX: 35 },
      whileInView: { opacity: 1, x: 0, scale: 1, rotateX: 0 },
      animate: { rotateX: [-10, 10, -10], rotate: [-10, 2, -10], y: [0, 5, -3, 0] },
      transition: { duration: 5.9, repeat: Infinity, ease: [0.42, 0, 0.2, 1] },
    },
    {
      species: 'cream-rose',
      posClass: 'right-[14%] -bottom-6 w-16 h-16 sm:w-20 sm:h-20',
      depthFactor: 15,
      zOffsetPx: 38,
      scrollDriftPx: -12,
      initial: { opacity: 0, y: 18, scale: 0.4, rotate: 24 },
      whileInView: { opacity: 1, y: 0, scale: 1, rotate: 6 },
      animate: { scale: [1, 1.06, 1], x: [0, 6, -3, 0], y: [0, -4, 2, 0], rotate: [6, 14, 2, 6] },
      transition: { duration: 6.5, repeat: Infinity, ease: [0.37, 0, 0.63, 1] },
    },
  ],
};

const DynamicFloralOrbitSlot: React.FC<{
  slot: FloralSlotConfig;
  idx: number;
  preset: string;
  smoothX: MotionValue<number>;
  smoothY: MotionValue<number>;
  scrollProgress: MotionValue<number>;
}> = ({ slot, idx, preset, smoothX, smoothY, scrollProgress }) => {
  const parallaxX = useTransform(smoothX, [-1, 1], [-slot.depthFactor, slot.depthFactor]);
  const parallaxY = useTransform(smoothY, [-1, 1], [-slot.depthFactor * 0.8, slot.depthFactor * 0.8]);
  const scrollYShift = useTransform(scrollProgress, [0, 1], [slot.scrollDriftPx, -slot.scrollDriftPx]);
  const dynamicRotate = useTransform(smoothX, [-1, 1], [-6, 6]);

  return (
    <motion.div
      key={`${preset}-${slot.species}-${idx}`}
      style={{
        x: parallaxX,
        y: parallaxY,
        rotate: dynamicRotate,
        translateZ: `${slot.zOffsetPx}px`,
      }}
      className={`hidden sm:block absolute ${slot.posClass}`}
    >
      <motion.div style={{ y: scrollYShift }} className="w-full h-full">
        <motion.div
          initial={slot.initial}
          whileInView={slot.whileInView}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.85, delay: idx * 0.14, ease: [0.16, 1, 0.3, 1] }}
          className="w-full h-full"
        >
          <motion.div
            animate={slot.animate}
            transition={slot.transition}
            style={{ transformOrigin: slot.origin || 'center', transformStyle: 'preserve-3d' }}
            className="w-full h-full"
          >
            <SilkBotanicalBloom3D
              species={slot.species}
              mirrorX={slot.mirrorX}
              className="w-full h-full"
            />
          </motion.div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

// Floating Sculpted Octagonal Museum Cutout Slab (varied floral species + dynamic cursor & scroll transforms)
export const SculptedOctagonalSlab3D: React.FC<SculptedOctagonalSlab3DProps> = ({
  variant = 'ivory',
  compact = false,
  showFoliage = true,
  floralPreset = 'hero-banner',
  maxTilt = 7,
  className = '',
  children,
}) => {
  const isSmallScreen = useIsMobile(640);
  const slabRef = useRef<HTMLDivElement>(null);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 110, damping: 20 });
  const smoothY = useSpring(pointerY, { stiffness: 110, damping: 20 });

  const { scrollYProgress } = useScroll({
    target: slabRef,
    offset: ['start end', 'end start'],
  });

  const isBurgundy = variant === 'burgundy';
  const outerNotch = compact ? 18 : 28;
  const innerNotch = compact ? 13 : 20;
  const floralItems = OCTAGONAL_PRESETS[floralPreset] || OCTAGONAL_PRESETS['hero-banner'];
  const enableFoliage = showFoliage && !isSmallScreen;

  return (
    <div
      ref={slabRef}
      onMouseMove={
        isSmallScreen
          ? undefined
          : e => {
              const el = slabRef.current;
              if (!el) return;
              const rect = el.getBoundingClientRect();
              pointerX.set(((e.clientX - rect.left) / rect.width - 0.5) * 2);
              pointerY.set(((e.clientY - rect.top) / rect.height - 0.5) * 2);
            }
      }
      onMouseLeave={
        isSmallScreen
          ? undefined
          : () => {
              pointerX.set(0);
              pointerY.set(0);
            }
      }
      className="relative"
    >
      <Tilt3DCard
        maxTilt={maxTilt}
        glareColor={isBurgundy ? 'rgba(252, 235, 167, 0.22)' : 'rgba(255, 250, 235, 0.42)'}
        className={`relative select-none ${className}`}
      >
        {/* Dynamic Multi-Plane 3D Botanical Anchors With Scroll & Pointer Transforms */}
        {enableFoliage && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-30"
            style={{ perspective: '900px', transformStyle: 'preserve-3d' }}
          >
            {floralItems.map((slot, idx) => (
              <DynamicFloralOrbitSlot
                key={`${floralPreset}-${slot.species}-${idx}`}
                slot={slot}
                idx={idx}
                preset={floralPreset}
                smoothX={smoothX}
                smoothY={smoothY}
                scrollProgress={scrollYProgress}
              />
            ))}
          </div>
        )}

      {/* Outer Cast 3D Shadow Wrapper Following Exact Octagonal Contour */}
      <div
        style={{
          filter: isBurgundy
            ? 'drop-shadow(0 28px 46px rgba(32, 10, 18, 0.52)) drop-shadow(0 8px 16px rgba(32, 10, 18, 0.35))'
            : 'drop-shadow(0 24px 40px rgba(58, 38, 24, 0.24)) drop-shadow(0 6px 12px rgba(58, 38, 24, 0.16))',
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Outer Champagne Gold Metallic Rim Bevel */}
        <div
          className="p-[2px]"
          style={{
            clipPath: makeOctagonPolygon(outerNotch),
            background: 'linear-gradient(145deg, #FFF6D6 0%, #D4AF37 45%, #8A6728 85%, #F6DF9A 100%)',
          }}
        >
          {/* Raised Architectural Ivory or Burgundy Slab Face */}
          <div
            className={compact ? 'p-2.5 sm:p-3.5' : 'p-4 sm:p-6'}
            style={{
              clipPath: makeOctagonPolygon(outerNotch - 1),
              background: isBurgundy
                ? 'linear-gradient(155deg, #4E1B2B 0%, #3D1622 52%, #260B14 100%)'
                : 'linear-gradient(155deg, #FCF8F0 0%, #EFE3CE 55%, #E4D4B8 100%)',
              boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.55)',
            }}
          >
            {/* Inner Gold Hairline Frame Around Recessed Octagonal Pocket */}
            <div
              className="p-[1.5px]"
              style={{
                clipPath: makeOctagonPolygon(innerNotch),
                background:
                  'linear-gradient(160deg, rgba(255, 246, 214, 0.9), rgba(212, 175, 55, 0.65), rgba(138, 103, 40, 0.55))',
              }}
            >
              {/* Carved Recessed Interior Well */}
              <div
                className={`relative ${compact ? 'px-3 py-5' : 'px-5 sm:px-10 py-8 sm:py-11'}`}
                style={{
                  clipPath: makeOctagonPolygon(innerNotch - 1),
                  background: isBurgundy
                    ? 'radial-gradient(circle at 50% 35%, rgba(86, 29, 47, 0.85) 0%, rgba(45, 14, 24, 0.98) 85%)'
                    : 'radial-gradient(circle at 50% 35%, #FBF6EC 0%, #ECE0CA 68%, #DFCEB2 100%)',
                  boxShadow: isBurgundy
                    ? 'inset 0 8px 24px rgba(14, 4, 8, 0.72), inset 0 -2px 10px rgba(246, 223, 154, 0.14)'
                    : 'inset 0 8px 22px rgba(58, 38, 24, 0.18), inset 0 -2px 10px rgba(255, 255, 255, 0.75)',
                }}
              >
                {children}
              </div>
            </div>
          </div>
        </div>
      </div>
      </Tilt3DCard>
    </div>
  );
};
