import React, { createContext, useContext, useState, useEffect } from 'react';

export type StudioVibeId = 'aurora' | 'velvet' | 'cyber' | 'obsidian';

export interface StudioVibe {
  id: StudioVibeId;
  name: string;
  tagline: string;
  swatch: string;
  bgBase: string;
  gradientClass: string;
  orb1: string;
  orb2: string;
  orb3: string;
  accentGradient: string;
  accentRing: string;
  badgeClass: string;
  spotlightColor: string;
}

export const STUDIO_VIBES: Record<StudioVibeId, StudioVibe> = {
  aurora: {
    id: 'aurora',
    name: 'Aurora Prism',
    tagline: 'Electric violet, rose & cosmic blue',
    swatch: 'from-violet-500 via-fuchsia-500 to-cyan-400',
    bgBase: '#070514',
    gradientClass: 'from-[#09051a] via-[#100a2d] to-[#081226]',
    orb1: 'bg-violet-600/25',
    orb2: 'bg-fuchsia-500/20',
    orb3: 'bg-cyan-500/15',
    accentGradient: 'from-violet-500 via-fuchsia-500 to-indigo-500',
    accentRing: 'ring-violet-400/40',
    badgeClass: 'bg-violet-500/15 text-violet-200 border-violet-400/30',
    spotlightColor: 'rgba(168, 85, 247, 0.14)',
  },
  velvet: {
    id: 'velvet',
    name: 'Velvet Rose',
    tagline: 'Romantic dusk, crimson silk & blush',
    swatch: 'from-rose-500 via-pink-500 to-amber-400',
    bgBase: '#12060e',
    gradientClass: 'from-[#140610] via-[#220a1b] to-[#140c1f]',
    orb1: 'bg-rose-600/25',
    orb2: 'bg-pink-500/20',
    orb3: 'bg-amber-500/15',
    accentGradient: 'from-rose-500 via-pink-500 to-amber-500',
    accentRing: 'ring-rose-400/40',
    badgeClass: 'bg-rose-500/15 text-rose-200 border-rose-400/30',
    spotlightColor: 'rgba(244, 63, 94, 0.14)',
  },
  cyber: {
    id: 'cyber',
    name: 'Cyber Mint',
    tagline: 'Studio darkroom emerald & neon aqua',
    swatch: 'from-emerald-400 via-teal-400 to-sky-500',
    bgBase: '#040e0e',
    gradientClass: 'from-[#040e0d] via-[#071c1f] to-[#081326]',
    orb1: 'bg-emerald-500/20',
    orb2: 'bg-teal-400/20',
    orb3: 'bg-sky-500/15',
    accentGradient: 'from-emerald-500 via-teal-500 to-cyan-500',
    accentRing: 'ring-emerald-400/40',
    badgeClass: 'bg-emerald-500/15 text-emerald-200 border-emerald-400/30',
    spotlightColor: 'rgba(16, 185, 129, 0.14)',
  },
  obsidian: {
    id: 'obsidian',
    name: 'Obsidian Gold',
    tagline: 'Editorial noir & warm champagne',
    swatch: 'from-amber-400 via-orange-400 to-yellow-200',
    bgBase: '#090806',
    gradientClass: 'from-[#090807] via-[#17120b] to-[#120d16]',
    orb1: 'bg-amber-500/20',
    orb2: 'bg-orange-500/15',
    orb3: 'bg-yellow-400/10',
    accentGradient: 'from-amber-500 via-orange-500 to-rose-500',
    accentRing: 'ring-amber-400/40',
    badgeClass: 'bg-amber-500/15 text-amber-200 border-amber-400/30',
    spotlightColor: 'rgba(245, 158, 11, 0.13)',
  },
};

interface StudioContextValue {
  vibe: StudioVibe;
  vibeId: StudioVibeId;
  setVibeId: (id: StudioVibeId) => void;
  isCommandOpen: boolean;
  setCommandOpen: (open: boolean) => void;
}

const StudioContext = createContext<StudioContextValue>({
  vibe: STUDIO_VIBES.aurora,
  vibeId: 'aurora',
  setVibeId: () => {},
  isCommandOpen: false,
  setCommandOpen: () => {},
});

export const StudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [vibeId, setVibeIdState] = useState<StudioVibeId>(() => {
    try {
      const saved = localStorage.getItem('unfoldly_vibe') as StudioVibeId | null;
      return saved && STUDIO_VIBES[saved] ? saved : 'aurora';
    } catch {
      return 'aurora';
    }
  });
  const [isCommandOpen, setCommandOpen] = useState(false);

  const setVibeId = (id: StudioVibeId) => {
    setVibeIdState(id);
    try {
      localStorage.setItem('unfoldly_vibe', id);
    } catch {
      // ignore storage failure
    }
  };

  useEffect(() => {
    const vibe = STUDIO_VIBES[vibeId];
    document.documentElement.style.setProperty('--studio-bg', vibe.bgBase);
  }, [vibeId]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <StudioContext.Provider
      value={{
        vibe: STUDIO_VIBES[vibeId],
        vibeId,
        setVibeId,
        isCommandOpen,
        setCommandOpen,
      }}
    >
      {children}
    </StudioContext.Provider>
  );
};

export const useStudio = () => useContext(StudioContext);

