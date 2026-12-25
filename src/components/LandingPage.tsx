import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Heart,
  Scissors,
  Sparkles,
  Shield,
  Zap,
  ImageIcon,
  ArrowUpRight,
  Music,
  Lock,
  Sliders,
  Command,
  Palette,
  Layers,
  Check,
  Wand2,
} from 'lucide-react';
import Footer from './Footer';
import AdsterraSocialBanner from './AdsterraSocialBanner';
import AnimatedBackground from './AnimatedBackground';
import { useStudio, STUDIO_VIBES, StudioVibeId } from '../context/StudioContext';
import { useToast } from '../context/ToastContext';

interface LandingPageProps {
  onNavigate: (page: string) => void;
}

type ShowcaseTab = 'wish' | 'wedding' | 'cutout' | 'resizer';

const LandingPage: React.FC<LandingPageProps> = ({ onNavigate }) => {
  const navigate = useNavigate();
  const { vibe, vibeId, setVibeId, setCommandOpen } = useStudio();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<ShowcaseTab>('wish');
  const [cardUnfolded, setCardUnfolded] = useState(false);
  const [demoSplit, setDemoSplit] = useState(54);

  const launchRoute = (route: string) => {
    navigate(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showcaseTabs: { id: ShowcaseTab; label: string; icon: React.ReactNode; route: string }[] = [
    { id: 'wish', label: 'Wish Card', icon: <Sparkles className="w-3.5 h-3.5" />, route: '/tools/birthday-wishes' },
    { id: 'wedding', label: 'Wedding Seal', icon: <Heart className="w-3.5 h-3.5" />, route: '/tools/marriage-invitation' },
    { id: 'cutout', label: 'AI Cutout', icon: <Scissors className="w-3.5 h-3.5" />, route: '/tools/remove-background' },
    { id: 'resizer', label: 'Photo Lab', icon: <ImageIcon className="w-3.5 h-3.5" />, route: '/tools/photo-resizer' },
  ];

  const tools = [
    {
      id: 'birthday',
      route: '/tools/birthday-wishes',
      icon: Sparkles,
      title: 'Birthday Wishes Studio',
      tag: 'Most Popular',
      description:
        'Compose unfolding musical birthday experiences with cropped portraits, memory carousels, confetti reveals, and 24-hour auto-cleanup.',
      highlights: ['Live Card Preview', 'Custom Song Clip', 'Confetti Unfold Reveal', '24h Auto-Delete'],
      gradient: 'from-pink-500 via-fuchsia-500 to-violet-500',
      glow: 'group-hover:shadow-pink-500/20',
      accentText: 'text-pink-300',
      span: 'lg:col-span-7',
    },
    {
      id: 'resizer',
      route: '/tools/photo-resizer',
      icon: ImageIcon,
      title: 'Photo Resizer & Darkroom',
      tag: '100% On-Device',
      description:
        'Precision resizing in px, cm, mm, or inch. Binary-search compression to exact KB/MB targets, 8 darkroom filters, and batch ZIP or PDF export.',
      highlights: ['Passport & Exam Presets', 'Target KB/MB Compression', 'Live Before/After', 'Batch ZIP & PDF'],
      gradient: 'from-emerald-400 via-teal-500 to-cyan-500',
      glow: 'group-hover:shadow-emerald-500/20',
      accentText: 'text-emerald-300',
      span: 'lg:col-span-5',
    },
    {
      id: 'wedding',
      route: '/tools/marriage-invitation',
      icon: Heart,
      title: 'Wedding Invitation Atelier',
      tag: 'Custom Themes',
      description:
        'Design luminous digital wedding cards with couple portraits, venue map links, love-story timeline, custom color palettes, and Lottie animations.',
      highlights: ['Dynamic Color Palettes', 'Couple Story Zigzag', 'Venue Maps & Soundtrack', 'Auto-Expires After Event'],
      gradient: 'from-rose-500 via-amber-400 to-orange-500',
      glow: 'group-hover:shadow-rose-500/20',
      accentText: 'text-rose-300',
      span: 'lg:col-span-5',
    },
    {
      id: 'cutout',
      route: '/tools/remove-background',
      icon: Scissors,
      title: 'AI Background Studio',
      tag: 'Zero Upload AI',
      description:
        'Instant subject isolation powered by in-browser neural segmentation. Inspect on transparency checkerboard, swap studio backdrops, and download HD PNGs.',
      highlights: ['Interactive Split Slider', 'Custom Backdrop Colors', 'In-Browser Neural AI', 'No Watermarks'],
      gradient: 'from-sky-400 via-indigo-500 to-violet-500',
      glow: 'group-hover:shadow-sky-500/20',
      accentText: 'text-sky-300',
      span: 'lg:col-span-7',
    },
  ];

  return (
    <div className="min-h-screen relative overflow-hidden">
      <AnimatedBackground />

      <div className="relative z-10">
        {/* HERO SECTION */}
        <section className="pt-28 sm:pt-36 pb-16 sm:pb-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              {/* Hero Editorial Copy */}
              <motion.div
                className="lg:col-span-6 space-y-7"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border bg-white/[0.05] border-white/15 backdrop-blur-xl text-xs font-medium text-white/85">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Zero-Login Creative Studio</span>
                  <span className="text-white/30">•</span>
                  <span className="font-mono text-white/60">100% Free</span>
                </div>

                <h1 className="font-display text-4xl sm:text-6xl xl:text-[4.25rem] font-extrabold text-white tracking-tight leading-[1.03]">
                  Where Moments{' '}
                  <span className={`bg-gradient-to-r ${vibe.swatch} bg-clip-text text-transparent`}>
                    Unfold
                  </span>{' '}
                  With Feeling.
                </h1>

                <p className="text-base sm:text-lg text-white/70 leading-relaxed max-w-xl">
                  Craft interactive musical birthday surprises, bespoke digital wedding invitations, and studio-grade photo
                  edits — engineered for speed, tactile delight, and genuine privacy.
                </p>

                {/* Primary CTAs */}
                <div className="flex flex-wrap items-center gap-3.5 pt-1">
                  <motion.button
                    type="button"
                    onClick={() => launchRoute('/tools/birthday-wishes')}
                    className={`group px-7 py-3.5 rounded-2xl bg-gradient-to-r ${vibe.accentGradient} text-white font-semibold text-sm sm:text-base shadow-xl hover:shadow-2xl transition-all flex items-center gap-2.5`}
                    whileHover={{ scale: 1.03, y: -2 }}
                    whileTap={{ scale: 0.97 }}
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Create a Birthday Wish</span>
                    <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </motion.button>

                  <motion.button
                    type="button"
                    onClick={() => launchRoute('/tools/photo-resizer')}
                    className="px-6 py-3.5 rounded-2xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-white font-semibold text-sm sm:text-base transition-all flex items-center gap-2"
                    whileHover={{ scale: 1.02, y: -2 }}
                    whileTap={{ scale: 0.97 }}
                  >
                    <Sliders className="w-4 h-4 text-emerald-300" />
                    <span>Open Photo Lab</span>
                  </motion.button>

                  <button
                    type="button"
                    onClick={() => setCommandOpen(true)}
                    className="hidden sm:inline-flex items-center gap-2 px-4 py-3.5 rounded-2xl border border-white/10 bg-black/25 hover:bg-white/[0.07] text-xs font-mono text-white/65 hover:text-white transition-all"
                  >
                    <Command className="w-3.5 h-3.5" />
                    <span>⌘K</span>
                  </button>
                </div>

                {/* Live Guarantee Strip */}
                <div className="grid grid-cols-3 gap-3 pt-4 border-t border-white/10 max-w-lg">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-white font-semibold text-sm">
                      <Lock className="w-3.5 h-3.5 text-emerald-400" />
                      <span>On-Device</span>
                    </div>
                    <p className="text-xs text-white/50">Photo Lab & AI Cutout never leave your browser</p>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-white font-semibold text-sm">
                      <Shield className="w-3.5 h-3.5 text-violet-400" />
                      <span>24h Auto-Clean</span>
                    </div>
                    <p className="text-xs text-white/50">Shared wishes & media auto-expire cleanly</p>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-white font-semibold text-sm">
                      <Zap className="w-3.5 h-3.5 text-amber-400" />
                      <span>Zero Sign-Up</span>
                    </div>
                    <p className="text-xs text-white/50">Instant studio access with no accounts</p>
                  </div>
                </div>
              </motion.div>

              {/* Hero Interactive Live Studio Stage */}
              <motion.div
                className="lg:col-span-6"
                initial={{ opacity: 0, y: 30, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.75, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="relative">
                  <div className={`absolute -inset-2 rounded-[2rem] bg-gradient-to-tr ${vibe.swatch} opacity-20 blur-2xl`} />
                  <div className="relative studio-glass rounded-[2rem] p-4 sm:p-6 border border-white/20">
                    {/* Interactive Stage Tabs */}
                    <div className="flex items-center justify-between gap-2 pb-4 border-b border-white/10 overflow-x-auto">
                      <div className="flex items-center gap-1.5">
                        {showcaseTabs.map(tab => {
                          const active = activeTab === tab.id;
                          return (
                            <button
                              key={tab.id}
                              type="button"
                              onClick={() => setActiveTab(tab.id)}
                              className={`relative px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors ${active ? 'text-white' : 'text-white/55 hover:text-white/85'
                                }`}
                            >
                              {active && (
                                <motion.span
                                  layoutId="heroStageTab"
                                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                  className="absolute inset-0 rounded-xl bg-white/15 border border-white/20"
                                />
                              )}
                              <span className="relative z-10 flex items-center gap-1.5">
                                {tab.icon}
                                {tab.label}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          const current = showcaseTabs.find(t => t.id === activeTab);
                          if (current) launchRoute(current.route);
                        }}
                        className="text-[11px] font-mono text-white/70 hover:text-white inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 transition-colors flex-shrink-0"
                      >
                        Launch <ArrowUpRight className="w-3 h-3" />
                      </button>
                    </div>

                    {/* Interactive Micro-Demo Canvas */}
                    <div className="mt-5 min-h-[300px] sm:min-h-[320px] flex flex-col justify-between">
                      <AnimatePresence exitBeforeEnter>
                        {activeTab === 'wish' && (
                          <motion.div
                            key="wish"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.25 }}
                            className="space-y-4"
                          >
                            <div
                              onClick={() => setCardUnfolded(u => !u)}
                              className="cursor-pointer rounded-2xl p-6 border border-white/15 bg-gradient-to-br from-fuchsia-500/20 via-purple-500/15 to-indigo-500/20 relative overflow-hidden group transition-all hover:border-white/30"
                            >
                              <div className="flex items-center justify-between mb-4">
                                <span className="text-[11px] font-mono uppercase tracking-widest text-pink-200/80 px-2.5 py-1 rounded-full bg-pink-500/15 border border-pink-400/25">
                                  {cardUnfolded ? 'Unfolded Surprise' : 'Tap Card to Unfold'}
                                </span>
                                <span className="inline-flex items-center gap-1.5 text-xs text-white/75 bg-black/30 px-2.5 py-1 rounded-full">
                                  <Music className="w-3 h-3 text-pink-300 animate-pulse" />
                                  <span>Golden Hour · 0:24</span>
                                </span>
                              </div>

                              <AnimatePresence exitBeforeEnter>
                                {!cardUnfolded ? (
                                  <motion.div
                                    key="sealed"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="py-8 text-center space-y-3"
                                  >
                                    <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-tr from-pink-500 to-violet-500 flex items-center justify-center shadow-lg shadow-pink-500/30 group-hover:scale-110 transition-transform">
                                      <Sparkles className="w-8 h-8 text-white" />
                                    </div>
                                    <h3 className="font-display text-xl font-bold text-white">
                                      A Birthday Unfold for Maya ✨
                                    </h3>
                                    <p className="text-xs text-white/60">Click to preview the interactive reveal</p>
                                  </motion.div>
                                ) : (
                                  <motion.div
                                    key="unfolded"
                                    initial={{ opacity: 0, scale: 0.96 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.96 }}
                                    className="py-3 space-y-3"
                                  >
                                    <h3 className="font-display text-2xl font-bold bg-gradient-to-r from-pink-200 via-white to-violet-200 bg-clip-text text-transparent">
                                      Happy Birthday, Maya! 🎉
                                    </h3>
                                    <p className="text-sm text-white/80 italic leading-relaxed">
                                      "Wishing you a year packed with late-night laughs, spontaneous road trips, and
                                      moments worth framing forever."
                                    </p>
                                    <div className="flex items-center justify-between pt-2 text-xs text-pink-200/80">
                                      <span>From Alex & the crew</span>
                                      <span className="font-mono text-[11px] text-white/50">Click to fold back</span>
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                            <div className="flex items-center justify-between text-xs text-white/55 px-1">
                              <span>Includes portrait crop, 5-photo journey & audio clip</span>
                              <button
                                type="button"
                                onClick={() => launchRoute('/tools/birthday-wishes')}
                                className="text-pink-300 hover:text-pink-200 font-semibold"
                              >
                                Try Studio →
                              </button>
                            </div>
                          </motion.div>
                        )}

                        {activeTab === 'wedding' && (
                          <motion.div
                            key="wedding"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.25 }}
                            className="space-y-4"
                          >
                            <div className="rounded-2xl p-6 border border-rose-300/20 bg-gradient-to-br from-rose-500/15 via-slate-950/60 to-amber-500/15 text-center space-y-3">
                              <span className="text-[11px] font-mono uppercase tracking-[0.25em] text-rose-200/80">
                                Save The Date
                              </span>
                              <div className="font-script text-5xl sm:text-6xl bg-gradient-to-r from-rose-200 via-amber-200 to-rose-300 bg-clip-text text-transparent leading-none py-1">
                                Aarav & Meera
                              </div>
                              <p className="font-serif italic text-white/80 text-base">
                                Together with their families, joyfully invite you
                              </p>
                              <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs text-white/80">
                                <span>Dec 24 · Udaipur</span>
                                <span className="text-white/30">•</span>
                                <span className="text-rose-300">📍 Map Ready</span>
                              </div>
                            </div>
                            <div className="flex items-center justify-between text-xs text-white/55 px-1">
                              <span>Dynamic color palettes, couple photos & love-story scroll</span>
                              <button
                                type="button"
                                onClick={() => launchRoute('/tools/marriage-invitation')}
                                className="text-rose-300 hover:text-rose-200 font-semibold"
                              >
                                Design Invite →
                              </button>
                            </div>
                          </motion.div>
                        )}

                        {activeTab === 'cutout' && (
                          <motion.div
                            key="cutout"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.25 }}
                            className="space-y-4"
                          >
                            <div className="relative h-56 rounded-2xl overflow-hidden border border-white/15 select-none">
                              {/* Right side: checkerboard transparency cutout simulation */}
                              <div className="absolute inset-0 checkerboard-bg flex items-center justify-center">
                                <div className="w-28 h-36 rounded-3xl bg-gradient-to-b from-cyan-400 to-indigo-500 shadow-[0_0_40px_rgba(56,189,248,0.45)] flex items-center justify-center text-white font-display font-bold text-sm">
                                  Subject PNG
                                </div>
                              </div>
                              {/* Left side: full backdrop */}
                              <div
                                className="absolute inset-0 bg-gradient-to-br from-slate-800 via-indigo-900 to-purple-900 flex items-center justify-center overflow-hidden"
                                style={{ clipPath: `inset(0 ${100 - demoSplit}% 0 0)` }}
                              >
                                <div className="w-28 h-36 rounded-3xl bg-gradient-to-b from-cyan-400 to-indigo-500 flex items-center justify-center text-white font-display font-bold text-sm">
                                  Original BG
                                </div>
                              </div>
                              {/* Divider Line */}
                              <div
                                className="absolute inset-y-0 w-0.5 bg-white shadow-[0_0_10px_rgba(255,255,255,0.8)]"
                                style={{ left: `${demoSplit}%` }}
                              >
                                <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white text-slate-900 flex items-center justify-center text-xs font-bold shadow-lg">
                                  ↔
                                </div>
                              </div>
                              <span className="absolute top-3 left-3 text-[10px] font-mono px-2 py-0.5 rounded-md bg-black/60 text-white/80">
                                Original
                              </span>
                              <span className="absolute top-3 right-3 text-[10px] font-mono px-2 py-0.5 rounded-md bg-black/60 text-emerald-300">
                                Cutout
                              </span>
                            </div>
                            <input
                              type="range"
                              min={10}
                              max={90}
                              value={demoSplit}
                              onChange={e => setDemoSplit(Number(e.target.value))}
                              className="w-full accent-sky-400 cursor-pointer"
                              aria-label="Slide comparison preview"
                            />
                            <div className="flex items-center justify-between text-xs text-white/55 px-1">
                              <span>Drag slider · Transparent PNG or custom backdrop export</span>
                              <button
                                type="button"
                                onClick={() => launchRoute('/tools/remove-background')}
                                className="text-sky-300 hover:text-sky-200 font-semibold"
                              >
                                Remove BG →
                              </button>
                            </div>
                          </motion.div>
                        )}

                        {activeTab === 'resizer' && (
                          <motion.div
                            key="resizer"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.25 }}
                            className="space-y-4"
                          >
                            <div className="rounded-2xl p-5 border border-white/15 bg-black/30 space-y-4">
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-mono text-emerald-300 bg-emerald-500/15 border border-emerald-400/25 px-2.5 py-1 rounded-full">
                                  Passport 35×45mm · 96 DPI
                                </span>
                                <span className="text-xs font-mono text-white/60">2.8 MB → 84 KB</span>
                              </div>
                              <div className="grid grid-cols-3 gap-2.5 text-center">
                                {[
                                  { k: 'Dimensions', v: '413 × 531 px' },
                                  { k: 'Target Size', v: '≤ 100 KB' },
                                  { k: 'Output', v: 'JPG / ZIP / PDF' },
                                ].map(stat => (
                                  <div key={stat.k} className="p-3 rounded-xl bg-white/[0.04] border border-white/10">
                                    <div className="text-[11px] text-white/45">{stat.k}</div>
                                    <div className="text-xs sm:text-sm font-mono font-semibold text-white mt-1">
                                      {stat.v}
                                    </div>
                                  </div>
                                ))}
                              </div>
                              <div className="flex items-center gap-2 text-xs text-white/65">
                                <Wand2 className="w-3.5 h-3.5 text-emerald-300" />
                                <span>8 color filters · Rotate & flip · Multi-file ZIP & PDF export</span>
                              </div>
                            </div>
                            <div className="flex items-center justify-between text-xs text-white/55 px-1">
                              <span>100% browser canvas processing — instant & private</span>
                              <button
                                type="button"
                                onClick={() => launchRoute('/tools/photo-resizer')}
                                className="text-emerald-300 hover:text-emerald-200 font-semibold"
                              >
                                Open Darkroom →
                              </button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* BENTO CREATIVE TOOLS SECTION */}
        <section className="py-14 sm:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-white/50 mb-2">
                  <Layers className="w-3.5 h-3.5" /> Creative Suite
                </div>
                <h2 className="font-display text-3xl sm:text-5xl font-bold text-white tracking-tight">
                  Four Focused Studios. Zero Bloat.
                </h2>
              </div>
              <p className="text-white/60 text-sm sm:text-base max-w-md">
                Every tool is crafted to open fast, look extraordinary, and respect your files.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {tools.map((tool, index) => {
                const Icon = tool.icon;
                return (
                  <motion.div
                    key={tool.id}
                    onClick={() => launchRoute(tool.route)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={e => e.key === 'Enter' && launchRoute(tool.route)}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.08 }}
                    whileHover={{ y: -6 }}
                    className={`${tool.span} group cursor-pointer studio-glass studio-glass-hover rounded-3xl p-7 sm:p-9 relative overflow-hidden ${tool.glow}`}
                  >
                    <div
                      className={`absolute -top-24 -right-24 w-64 h-64 rounded-full bg-gradient-to-br ${tool.gradient} opacity-[0.12] blur-3xl group-hover:opacity-25 transition-opacity duration-500`}
                    />

                    <div className="relative z-10 flex flex-col h-full justify-between space-y-6">
                      <div>
                        <div className="flex items-start justify-between gap-4 mb-6">
                          <div
                            className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${tool.gradient} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}
                          >
                            <Icon className="w-7 h-7 text-white" />
                          </div>
                          <span className="text-[11px] font-mono px-3 py-1 rounded-full bg-white/[0.06] border border-white/15 text-white/80">
                            {tool.tag}
                          </span>
                        </div>

                        <h3 className="font-display text-2xl sm:text-3xl font-bold text-white mb-3">
                          {tool.title}
                        </h3>
                        <p className="text-white/65 text-sm sm:text-base leading-relaxed">
                          {tool.description}
                        </p>
                      </div>

                      <div className="space-y-5">
                        <div className="flex flex-wrap gap-2">
                          {tool.highlights.map(item => (
                            <span
                              key={item}
                              className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-white/75"
                            >
                              <Check className={`w-3 h-3 ${tool.accentText}`} />
                              {item}
                            </span>
                          ))}
                        </div>

                        <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                          <span className={`text-sm font-semibold ${tool.accentText}`}>
                            Open Studio
                          </span>
                          <div className="w-10 h-10 rounded-full bg-white/10 group-hover:bg-white text-white group-hover:text-slate-950 flex items-center justify-center transition-all duration-300">
                            <ArrowUpRight className="w-4 h-4" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* INTERACTIVE ATMOSPHERE / VIBE PICKER STRIP */}
        <section className="py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="studio-glass rounded-3xl p-7 sm:p-10 border border-white/15">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-5 space-y-3">
                  <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-white/50">
                    <Palette className="w-3.5 h-3.5" /> Interactive Studio Vibe
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                    Pick the Mood You Create In.
                  </h3>
                  <p className="text-sm text-white/65 leading-relaxed">
                    Switch Unfoldly’s live ambient lighting, cursor spotlight, and accent glow anytime — your choice
                    persists across every studio.
                  </p>
                </div>

                <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {(Object.keys(STUDIO_VIBES) as StudioVibeId[]).map(id => {
                    const item = STUDIO_VIBES[id];
                    const selected = vibeId === id;
                    return (
                      <motion.button
                        key={id}
                        type="button"
                        onClick={() => {
                          setVibeId(id);
                          showToast(`Studio Vibe: ${item.name}`, { description: item.tagline, variant: 'info' });
                        }}
                        whileHover={{ y: -3 }}
                        whileTap={{ scale: 0.97 }}
                        className={`p-4 rounded-2xl border text-left transition-all ${selected
                          ? 'bg-white/15 border-white/40 shadow-xl'
                          : 'bg-white/[0.04] border-white/10 hover:bg-white/[0.08]'
                          }`}
                      >
                        <div className={`w-8 h-8 rounded-xl bg-gradient-to-tr ${item.swatch} mb-3 shadow-md`} />
                        <div className="text-sm font-semibold text-white">{item.name}</div>
                        <div className="text-[11px] text-white/50 mt-0.5 line-clamp-2">{item.tagline}</div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="py-10 sm:py-14">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              className="studio-glass rounded-[2rem] p-8 sm:p-14 text-center relative overflow-hidden border border-white/20"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <div className={`absolute inset-0 bg-gradient-to-r ${vibe.accentGradient} opacity-10 pointer-events-none`} />
              <div className="relative z-10 space-y-6">
                <h2 className="font-display text-3xl sm:text-5xl font-bold text-white tracking-tight">
                  Ready to Unfold Something Unforgettable?
                </h2>
                <p className="text-white/70 text-base sm:text-lg max-w-2xl mx-auto">
                  Jump straight into any creative studio — no sign-up walls, no watermarks, and automatic privacy
                  cleanup.
                </p>
                <div className="flex flex-wrap justify-center gap-3.5 pt-2">
                  <motion.button
                    type="button"
                    onClick={() => launchRoute('/tools/birthday-wishes')}
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.97 }}
                    className={`px-7 py-3.5 rounded-2xl bg-gradient-to-r ${vibe.accentGradient} text-white font-semibold shadow-xl flex items-center gap-2`}
                  >
                    <Sparkles className="w-4 h-4" /> Create Birthday Wish
                  </motion.button>
                  <motion.button
                    type="button"
                    onClick={() => launchRoute('/tools/marriage-invitation')}
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.97 }}
                    className="px-7 py-3.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold flex items-center gap-2"
                  >
                    <Heart className="w-4 h-4 text-rose-300" /> Design Wedding Invite
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        <AdsterraSocialBanner compact />
        <Footer onNavigate={onNavigate} />
      </div>
    </div>
  );
};

export default LandingPage;
