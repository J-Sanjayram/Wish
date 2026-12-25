import React from 'react';
import { motion } from 'framer-motion';

interface IsometricMapTileProps {
  place: string;
  mapVenue?: string;
  buttonLabel: string;
  onJumpToRsvp?: () => void;
}

export const IsometricMapTile: React.FC<IsometricMapTileProps> = ({
  place,
  mapVenue,
  buttonLabel,
  onJumpToRsvp,
}) => {
  const mapHref =
    mapVenue && mapVenue.trim().length > 0
      ? mapVenue
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`;

  return (
    <div className="flex flex-col items-center space-y-5">
      <div
        className="relative w-64 h-52 sm:w-80 sm:h-60 flex items-center justify-center"
        style={{ perspective: '950px' }}
      >
        {/* Soft Floor Shadow */}
        <div
          className="absolute bottom-3 w-52 h-14 rounded-full blur-xl opacity-35"
          style={{ background: '#3A2618' }}
        />

        {/* 3D Isometric Cutaway Map Slab */}
        <motion.a
          href={mapHref}
          target="_blank"
          rel="noopener noreferrer"
          title={`Open ${place} in Google Maps`}
          whileHover={{ rotateX: 46, rotateZ: -20, scale: 1.04 }}
          transition={{ type: 'spring', stiffness: 200, damping: 20 }}
          className="relative block w-56 h-40 sm:w-64 sm:h-44 rounded-3xl cursor-pointer border-2 border-[#FAF6EE]"
          style={{
            transform: 'rotateX(52deg) rotateZ(-26deg)',
            transformStyle: 'preserve-3d',
            background: '#EFE7DA',
            boxShadow:
              '0 14px 0 #C9B9A0, 0 24px 36px rgba(58, 38, 24, 0.35), inset 0 0 20px rgba(255, 255, 255, 0.6)',
          }}
        >
          {/* SVG Terrain, Water, Hills & Roads */}
          <svg viewBox="0 0 260 180" className="w-full h-full rounded-[22px] overflow-hidden">
            <rect width="260" height="180" fill="#F2EAD9" />
            {/* Blue Water Bay */}
            <path d="M170 0 Q200 60, 185 110 Q175 150, 260 165 L260 0 Z" fill="#9AC6D1" opacity="0.85" />
            {/* Green Hills & Park */}
            <ellipse cx="62" cy="52" rx="48" ry="30" fill="#A3B98E" />
            <ellipse cx="52" cy="48" rx="28" ry="18" fill="#89A372" />
            <ellipse cx="145" cy="136" rx="44" ry="24" fill="#A8BD92" />
            {/* Winding Roads */}
            <path d="M0 112 Q85 95, 130 92 T240 120" fill="none" stroke="#FFFDF8" strokeWidth="10" />
            <path d="M115 0 Q122 85, 128 180" fill="none" stroke="#FFFDF8" strokeWidth="8" />
            {/* Tiny Miniature Houses / Landmarks */}
            <rect x="86" y="122" width="14" height="12" rx="2" fill="#D8C3A5" stroke="#8C7355" strokeWidth="1" />
            <rect x="150" y="54" width="16" height="12" rx="2" fill="#D8C3A5" stroke="#8C7355" strokeWidth="1" />
          </svg>

          {/* Upright 3D Metallic Gold Location Pin */}
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[85%] pointer-events-none"
            style={{
              transform: 'rotateZ(26deg) rotateX(-52deg) translateZ(34px)',
              transformStyle: 'preserve-3d',
            }}
          >
            <svg viewBox="0 0 64 84" className="w-16 h-20 drop-shadow-[0_14px_12px_rgba(58,38,24,0.45)]">
              <defs>
                <linearGradient id="pinGold" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FFF4CA" />
                  <stop offset="45%" stopColor="#D4AF37" />
                  <stop offset="100%" stopColor="#7A5C28" />
                </linearGradient>
              </defs>
              <path
                d="M32 4 C16.5 4, 6 15.5, 6 30.5 C6 49.5, 32 78, 32 78 C32 78, 58 49.5, 58 30.5 C58 15.5, 47.5 4, 32 4 Z"
                fill="url(#pinGold)"
                stroke="#FFF7D6"
                strokeWidth="1.5"
              />
              <circle cx="32" cy="30" r="10.5" fill="#4A2E1B" />
              <circle cx="32" cy="30" r="6" fill="#F6DF9A" />
            </svg>
          </motion.div>
        </motion.a>
      </div>

      <p className="font-serif text-base sm:text-lg text-[#3A2618] font-semibold text-center px-2">
        {place}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <motion.a
          href={mapHref}
          target="_blank"
          rel="noopener noreferrer"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.96 }}
          className="px-6 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-[#3A2618] shadow-[0_8px_20px_rgba(122,92,40,0.3)] border border-[#F6DF9A]"
          style={{
            background: 'linear-gradient(135deg, #F6DF9A 0%, #D4AF37 55%, #B8860B 100%)',
          }}
        >
          📍 {buttonLabel}
        </motion.a>
        {onJumpToRsvp && (
          <button
            type="button"
            onClick={onJumpToRsvp}
            className="px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-[#4A2E1B] bg-[#FAF6EE]/80 hover:bg-[#FAF6EE] border border-[#C9B9A0] shadow-sm transition-colors"
          >
            RSVP ↓
          </button>
        )}
      </div>
    </div>
  );
};

export default IsometricMapTile;

