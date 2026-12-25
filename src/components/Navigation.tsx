import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  Image,
  Heart,
  Scissors,
  Info,
  Mail,
  Shield,
  FileText,
  Menu,
  X,
  Sparkles,
  Palette,
  Command,
  FolderOpen,
  Check,
} from 'lucide-react';
import UnfoldlyLogo from './UnfoldlyLogo';
import { useStudio, STUDIO_VIBES, StudioVibeId } from '../context/StudioContext';
import { useToast } from '../context/ToastContext';

interface NavigationProps {
  onNavigate?: (page: string) => void;
  currentPage?: string;
}

interface NavItem {
  key: string;
  label: string;
  icon: React.ReactNode;
  description: string;
  route: string;
  badge?: string;
  badgeColor?: string;
}

const Navigation: React.FC<NavigationProps> = ({ onNavigate, currentPage = 'home' }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isVibeOpen, setIsVibeOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { vibe, vibeId, setVibeId, setCommandOpen } = useStudio();
  const { showToast } = useToast();
  const vibeMenuRef = useRef<HTMLDivElement>(null);

  const navItems: NavItem[] = [
    {
      key: 'home',
      label: 'Studio',
      icon: <Home className="w-4 h-4" />,
      description: 'Creative studio hub',
      route: '/',
    },
    {
      key: 'birthday-wishes',
      label: 'Wishes',
      icon: <Sparkles className="w-4 h-4" />,
      description: 'Interactive birthday cards with music',
      route: '/tools/birthday-wishes',
      badge: 'Hot',
      badgeColor: 'bg-pink-500/20 text-pink-200 border-pink-400/30',
    },
    {
      key: 'marriage-invitation',
      label: 'Invites',
      icon: <Heart className="w-4 h-4" />,
      description: 'Bespoke digital wedding invitations',
      route: '/tools/marriage-invitation',
    },
    {
      key: 'remove-background',
      label: 'AI Cutout',
      icon: <Scissors className="w-4 h-4" />,
      description: 'On-device AI background removal',
      route: '/tools/remove-background',
    },
    {
      key: 'photo-resizer',
      label: 'Photo Lab',
      icon: <Image className="w-4 h-4" />,
      description: 'Resize, compress, filter & PDF/ZIP',
      route: '/tools/photo-resizer',
      badge: 'Pro',
      badgeColor: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30',
    },
    {
      key: 'manage',
      label: 'Vault',
      icon: <FolderOpen className="w-4 h-4" />,
      description: 'Manage & delete wish media',
      route: '/manage',
    },
    {
      key: 'about',
      label: 'About',
      icon: <Info className="w-4 h-4" />,
      description: 'Our story & architecture',
      route: '/about',
    },
    {
      key: 'contact',
      label: 'Contact',
      icon: <Mail className="w-4 h-4" />,
      description: 'Get in touch',
      route: '/contact',
    },
    {
      key: 'privacy',
      label: 'Privacy',
      icon: <Shield className="w-4 h-4" />,
      description: '24h auto-delete guarantee',
      route: '/privacy',
    },
    {
      key: 'terms',
      label: 'Terms',
      icon: <FileText className="w-4 h-4" />,
      description: 'Terms of service',
      route: '/terms',
    },
  ];

  const getCurrentPageFromPath = useCallback(() => {
    const path = location.pathname;
    if (path === '/') return currentPage || 'home';
    if (path.startsWith('/tools/birthday-wishes')) return 'birthday-wishes';
    if (path.startsWith('/tools/marriage-invitation') || path.startsWith('/invitation/') || path.startsWith('/marriage-invitation/')) {
      return 'marriage-invitation';
    }
    if (path.startsWith('/tools/remove-background')) return 'remove-background';
    if (path.startsWith('/tools/photo-resizer')) return 'photo-resizer';
    if (path.startsWith('/manage') || path.startsWith('/delete')) return 'manage';
    if (path === '/about') return 'about';
    if (path === '/contact') return 'contact';
    if (path === '/privacy') return 'privacy';
    if (path === '/terms') return 'terms';
    return currentPage;
  }, [location.pathname, currentPage]);

  const activePage = getCurrentPageFromPath();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsVibeOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (vibeMenuRef.current && !vibeMenuRef.current.contains(e.target as Node)) {
        setIsVibeOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMobileMenuOpen(false);
        setIsVibeOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const handleNavigation = useCallback(
    (item: NavItem) => {
      if (location.pathname !== item.route) {
        navigate(item.route);
      } else {
        onNavigate?.(item.key);
      }
      setIsMobileMenuOpen(false);
    },
    [location.pathname, navigate, onNavigate]
  );

  return (
    <motion.header
      className="fixed top-0 left-0 right-0 z-50 px-3 sm:px-6 pt-3 pointer-events-none"
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      <nav
        className={`pointer-events-auto max-w-7xl mx-auto rounded-2xl transition-all duration-300 border ${isScrolled
          ? 'bg-slate-950/75 backdrop-blur-2xl border-white/15 shadow-[0_18px_50px_-12px_rgba(0,0,0,0.75)]'
          : 'bg-slate-950/40 backdrop-blur-xl border-white/10 shadow-lg'
          }`}
      >
        <div className="px-3 sm:px-5 h-16 flex items-center justify-between gap-3">
          {/* Brand */}
          <motion.button
            type="button"
            onClick={() => handleNavigation(navItems[0])}
            className="flex items-center gap-3 text-left group focus:outline-none"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="relative">
              <div className={`absolute -inset-1 rounded-xl bg-gradient-to-tr ${vibe.swatch} opacity-50 blur-md group-hover:opacity-90 transition-opacity`} />
              <div className="relative bg-slate-950/80 p-1 rounded-xl border border-white/15">
                <UnfoldlyLogo size={30} />
              </div>
            </div>
            <div className="flex flex-col">
              <span className="font-display font-bold text-base sm:text-lg tracking-tight text-white leading-none">
                Unfoldly
              </span>
              <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/50 mt-1">
                Creative Studio
              </span>
            </div>
          </motion.button>

          {/* Desktop Tool Pill Nav */}
          <div className="hidden lg:flex items-center gap-1 bg-white/[0.04] border border-white/10 rounded-xl p-1">
            {navItems.slice(0, 6).map(item => {
              const isActive = activePage === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleNavigation(item)}
                  title={item.description}
                  className={`relative flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors duration-200 ${isActive ? 'text-white' : 'text-white/65 hover:text-white'
                    }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeNavPill"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className={`absolute inset-0 rounded-lg bg-gradient-to-r ${vibe.accentGradient} opacity-90 shadow-md`}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    {item.icon}
                    <span>{item.label}</span>
                    {item.badge && !isActive && (
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full border font-semibold ${item.badgeColor}`}>
                        {item.badge}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right Studio Actions */}
          <div className="flex items-center gap-2">
            {/* Command Palette Trigger */}
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/10 text-xs text-white/75 hover:text-white transition-all"
              title="Quick Jump (Ctrl+K)"
            >
              <Command className="w-3.5 h-3.5 text-white/60" />
              <span className="hidden xl:inline font-medium">Quick Jump</span>
              <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-black/40 border border-white/10 text-white/50">
                ⌘K
              </kbd>
            </button>

            {/* Studio Vibe Switcher */}
            <div className="relative" ref={vibeMenuRef}>
              <button
                type="button"
                onClick={() => setIsVibeOpen(prev => !prev)}
                className="inline-flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/10 text-xs font-medium text-white/80 hover:text-white transition-all"
                title="Switch Studio Vibe"
              >
                <span className={`w-3.5 h-3.5 rounded-full bg-gradient-to-tr ${vibe.swatch} ring-1 ring-white/40`} />
                <span className="hidden md:inline">{vibe.name}</span>
                <Palette className="w-3.5 h-3.5 text-white/60 md:hidden" />
              </button>

              <AnimatePresence>
                {isVibeOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.96 }}
                    transition={{ duration: 0.18 }}
                    className="absolute right-0 mt-2.5 w-64 studio-glass rounded-2xl p-2 border border-white/15 shadow-2xl z-50"
                  >
                    <div className="px-3 py-1.5 text-[11px] font-mono uppercase tracking-wider text-white/45">
                      Studio Atmosphere
                    </div>
                    <div className="space-y-1">
                      {(Object.keys(STUDIO_VIBES) as StudioVibeId[]).map(id => {
                        const v = STUDIO_VIBES[id];
                        const selected = vibeId === id;
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => {
                              setVibeId(id);
                              setIsVibeOpen(false);
                              showToast(`Atmosphere: ${v.name}`, { description: v.tagline, variant: 'info' });
                            }}
                            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left transition-all ${selected ? 'bg-white/15 text-white' : 'text-white/75 hover:bg-white/10 hover:text-white'
                              }`}
                          >
                            <span className={`w-5 h-5 rounded-full bg-gradient-to-tr ${v.swatch} ring-1 ring-white/40 flex-shrink-0`} />
                            <div className="flex-1 min-w-0">
                              <div className="text-xs font-semibold">{v.name}</div>
                              <div className="text-[11px] text-white/50 truncate">{v.tagline}</div>
                            </div>
                            {selected && <Check className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Mobile Menu Button */}
            <motion.button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden w-9 h-9 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-colors"
              whileTap={{ scale: 0.92 }}
              aria-label="Toggle menu"
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </motion.button>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              className="lg:hidden border-t border-white/10 overflow-hidden"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
            >
              <div className="p-3 space-y-1 max-h-[72vh] overflow-y-auto">
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    setCommandOpen(true);
                  }}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white/80 text-xs font-medium mb-2"
                >
                  <Command className="w-4 h-4" />
                  <span>Quick Search & Switch Vibe…</span>
                </button>
                {navItems.map(item => {
                  const isActive = activePage === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => handleNavigation(item)}
                      className={`flex items-center gap-3 w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${isActive
                        ? `bg-gradient-to-r ${vibe.accentGradient} text-white shadow-md`
                        : 'text-white/75 hover:text-white hover:bg-white/10'
                        }`}
                    >
                      <span className="flex-shrink-0">{item.icon}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span>{item.label}</span>
                          {item.badge && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/15 text-white">
                              {item.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-white/60 truncate">{item.description}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </motion.header>
  );
};

export default Navigation;
