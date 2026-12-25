import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Home,
  Sparkles,
  Heart,
  Scissors,
  Image as ImageIcon,
  FolderOpen,
  Info,
  Mail,
  Shield,
  FileText,
  Palette,
  CornerDownLeft,
  X,
} from 'lucide-react';
import { useStudio, STUDIO_VIBES, StudioVibeId } from '../context/StudioContext';
import { useToast } from '../context/ToastContext';

interface CommandItem {
  id: string;
  label: string;
  subtitle: string;
  category: 'Tools' | 'Studio Vibe' | 'Pages';
  icon: React.ReactNode;
  action: () => void;
  keywords: string;
}

const CommandPalette: React.FC = () => {
  const { isCommandOpen, setCommandOpen, vibeId, setVibeId } = useStudio();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const items: CommandItem[] = useMemo(() => {
    const go = (path: string) => {
      navigate(path);
      setCommandOpen(false);
    };

    const vibeItems: CommandItem[] = (Object.keys(STUDIO_VIBES) as StudioVibeId[]).map(id => {
      const v = STUDIO_VIBES[id];
      return {
        id: `vibe-${id}`,
        label: `${v.name}${vibeId === id ? ' (Active)' : ''}`,
        subtitle: v.tagline,
        category: 'Studio Vibe',
        icon: <span className={`w-4 h-4 rounded-full bg-gradient-to-tr ${v.swatch} ring-1 ring-white/40`} />,
        keywords: `theme vibe atmosphere ${v.name} ${v.tagline}`,
        action: () => {
          setVibeId(id);
          setCommandOpen(false);
          showToast(`Switched vibe to ${v.name}`, { description: v.tagline, variant: 'info' });
        },
      };
    });

    return [
      {
        id: 'home',
        label: 'Studio Home',
        subtitle: 'Interactive creative dashboard',
        category: 'Tools',
        icon: <Home className="w-4 h-4 text-violet-300" />,
        keywords: 'home landing dashboard studio',
        action: () => go('/'),
      },
      {
        id: 'birthday',
        label: 'Birthday Wishes Studio',
        subtitle: 'Craft interactive birthday cards with music & photos',
        category: 'Tools',
        icon: <Sparkles className="w-4 h-4 text-pink-300" />,
        keywords: 'birthday wish card music celebration',
        action: () => go('/tools/birthday-wishes'),
      },
      {
        id: 'marriage',
        label: 'Wedding Invitation Builder',
        subtitle: 'Design custom-themed digital wedding invites',
        category: 'Tools',
        icon: <Heart className="w-4 h-4 text-rose-300" />,
        keywords: 'wedding marriage invitation invite couple',
        action: () => go('/tools/marriage-invitation'),
      },
      {
        id: 'bg',
        label: 'AI Background Remover',
        subtitle: 'Remove image backgrounds 100% locally in-browser',
        category: 'Tools',
        icon: <Scissors className="w-4 h-4 text-cyan-300" />,
        keywords: 'remove background transparent png cutout ai',
        action: () => go('/tools/remove-background'),
      },
      {
        id: 'resizer',
        label: 'Photo Resizer & Darkroom',
        subtitle: 'Resize (px/cm/mm/in), compress to KB/MB, filters & PDF/ZIP',
        category: 'Tools',
        icon: <ImageIcon className="w-4 h-4 text-emerald-300" />,
        keywords: 'photo resizer compress pdf zip passport crop filter',
        action: () => go('/tools/photo-resizer'),
      },
      {
        id: 'manage',
        label: 'Manage Images',
        subtitle: 'Look up or delete uploaded wish images by link or ID',
        category: 'Tools',
        icon: <FolderOpen className="w-4 h-4 text-amber-300" />,
        keywords: 'manage delete images wish id cleanup',
        action: () => go('/manage'),
      },
      ...vibeItems,
      {
        id: 'about',
        label: 'About Unfoldly',
        subtitle: 'Our mission and privacy architecture',
        category: 'Pages',
        icon: <Info className="w-4 h-4 text-white/70" />,
        keywords: 'about mission studio',
        action: () => go('/about'),
      },
      {
        id: 'contact',
        label: 'Contact Support',
        subtitle: 'Send feedback or reach the Unfoldly team',
        category: 'Pages',
        icon: <Mail className="w-4 h-4 text-white/70" />,
        keywords: 'contact email support help',
        action: () => go('/contact'),
      },
      {
        id: 'privacy',
        label: 'Privacy Policy',
        subtitle: '24-hour auto-deletion & local processing guarantee',
        category: 'Pages',
        icon: <Shield className="w-4 h-4 text-white/70" />,
        keywords: 'privacy security gdpr 24hr deletion',
        action: () => go('/privacy'),
      },
      {
        id: 'terms',
        label: 'Terms of Service',
        subtitle: 'Usage guidelines and service terms',
        category: 'Pages',
        icon: <FileText className="w-4 h-4 text-white/70" />,
        keywords: 'terms legal service',
        action: () => go('/terms'),
      },
    ];
  }, [navigate, setCommandOpen, vibeId, setVibeId, showToast]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      item =>
        item.label.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.keywords.includes(q)
    );
  }, [items, query]);

  useEffect(() => {
    if (isCommandOpen) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [isCommandOpen]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!isCommandOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCommandOpen(false);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex(prev => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex(prev => (filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        filtered[activeIndex]?.action();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCommandOpen, filtered, activeIndex, setCommandOpen]);

  return (
    <AnimatePresence>
      {isCommandOpen && (
        <motion.div
          className="fixed inset-0 z-[110] flex items-start justify-center pt-[12vh] px-4 bg-black/70 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setCommandOpen(false)}
        >
          <motion.div
            className="w-full max-w-xl studio-glass rounded-3xl overflow-hidden border border-white/20 shadow-[0_32px_90px_-12px_rgba(0,0,0,0.85)]"
            initial={{ opacity: 0, scale: 0.96, y: -16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -12 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-5 py-4 border-b border-white/10">
              <Search className="w-5 h-5 text-white/50 flex-shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Jump to a tool, switch studio vibe, or search..."
                className="flex-1 bg-transparent text-white placeholder-white/40 text-sm sm:text-base focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setCommandOpen(false)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors"
                aria-label="Close palette"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-[58vh] overflow-y-auto p-2.5 space-y-1">
              {filtered.length === 0 ? (
                <div className="py-12 text-center text-white/40 text-sm">
                  No matching tools or studio vibes found.
                </div>
              ) : (
                filtered.map((item, idx) => {
                  const isActive = idx === activeIndex;
                  const showHeader = idx === 0 || filtered[idx - 1].category !== item.category;
                  return (
                    <React.Fragment key={item.id}>
                      {showHeader && (
                        <div className="px-3 pt-2.5 pb-1 text-[11px] font-semibold uppercase tracking-widest text-white/40 flex items-center gap-1.5">
                          {item.category === 'Studio Vibe' && <Palette className="w-3 h-3" />}
                          {item.category}
                        </div>
                      )}
                      <button
                        type="button"
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={item.action}
                        className={`w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-2xl text-left transition-all ${
                          isActive
                            ? 'bg-white/15 text-white shadow-inner ring-1 ring-white/20'
                            : 'text-white/75 hover:bg-white/5'
                        }`}
                      >
                        <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center flex-shrink-0">
                          {item.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-semibold truncate">{item.label}</div>
                          <div className="text-xs text-white/50 truncate">{item.subtitle}</div>
                        </div>
                        {isActive && (
                          <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-mono text-white/50 px-2 py-0.5 rounded-md bg-white/10">
                            <CornerDownLeft className="w-3 h-3" />
                            Open
                          </span>
                        )}
                      </button>
                    </React.Fragment>
                  );
                })
              )}
            </div>

            <div className="px-5 py-2.5 border-t border-white/10 bg-black/20 flex items-center justify-between text-[11px] text-white/40 font-mono">
              <span>↑↓ navigate · ↵ select · esc close</span>
              <span>Unfoldly Studio</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CommandPalette;

