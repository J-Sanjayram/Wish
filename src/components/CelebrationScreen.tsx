import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useScroll,
  useTransform,
  useSpring,
  useReducedMotion,
} from 'framer-motion';
import {
  ChevronDown,
  Copy,
  Check,
  Film,
  Heart,
  PartyPopper,
  Pause,
  Play,
  Plus,
  Share2,
  Sparkles,
  X,
} from 'lucide-react';
import { Wish } from './MainApp';
import AudioPlayer from './AudioPlayer';
import Tilt3DCard from './ui/Tilt3DCard';
import BirthdayParallaxCanvas, {
  BirthdayCameraState,
  BirthdayParallaxCanvasHandle,
  BirthdayWorldRenderState,
} from './BirthdayParallaxCanvas';
import Birthday3DWorldExplorer from './Birthday3DWorldExplorer';
import {
  BirthdayCameraRig,
  BirthdayDepthBackdrop,
  BirthdayGiftBox3D,
  BirthdayParallaxSection,
  BirthdayScrollRail,
  Birthday3DCakeArtifact,
  Birthday3DMemoryStage,
  ChapterItem,
} from './BirthdayParallaxStage';
import { useToast } from '../context/ToastContext';
import { useIsMobile } from '../utils/useIsMobile';
import { useTransparentCutoutInfo } from '../utils/useHasTransparentBg';
import {
  fetchSyncedLyrics,
  findActiveLyricIndex,
  SyncedLyricLine,
} from '../utils/syncedLyrics';

interface CelebrationScreenProps {
  wish: Wish;
  isPreview?: boolean;
  onClosePreview?: () => void;
}

const decodeHtml = (html: string): string => {
  if (typeof document === 'undefined') return html;
  const txt = document.createElement('textarea');
  txt.innerHTML = html;
  return txt.value;
};

const CelebrationScreen: React.FC<CelebrationScreenProps> = ({
  wish,
  isPreview = false,
  onClosePreview,
}) => {
  const isMobile = useIsMobile();
  const prefersReduced = Boolean(useReducedMotion());
  const { showToast } = useToast();

  const scrollRef = useRef<HTMLDivElement>(null);
  const canvasHandleRef = useRef<BirthdayParallaxCanvasHandle>(null);
  const worldRenderRef = useRef<BirthdayWorldRenderState | null>(null);
  const cameraStateRef = useRef<BirthdayCameraState>({
    x: 0,
    y: 0,
    z: 0,
    yaw: 0,
    pitch: 0,
    roll: 0,
  });

  // Shared Blender 2.5D Camera Rig (smooth cinema crane springs — zero React re-renders)
  const camTargetX = useMotionValue(0);
  const camTargetY = useMotionValue(18);
  const camTargetZ = useMotionValue(-130);
  const camTargetYaw = useMotionValue(-4.5);
  const camTargetPitch = useMotionValue(4.5);
  const camTargetRoll = useMotionValue(-0.7);

  const craneSpring = { stiffness: 36, damping: 20, mass: 1.35 };
  const rigX = useSpring(camTargetX, craneSpring);
  const rigY = useSpring(camTargetY, craneSpring);
  const rigZ = useSpring(camTargetZ, craneSpring);
  const rigYaw = useSpring(camTargetYaw, craneSpring);
  const rigPitch = useSpring(camTargetPitch, craneSpring);
  const rigRoll = useSpring(camTargetRoll, craneSpring);

  const cameraRig = useMemo<BirthdayCameraRig>(
    () => ({ x: rigX, y: rigY, z: rigZ, yaw: rigYaw, pitch: rigPitch, roll: rigRoll }),
    [rigX, rigY, rigZ, rigYaw, rigPitch, rigRoll]
  );

  // Sync live spring camera rig directly into Canvas ref (zero state updates!)
  useEffect(() => {
    const unsubs = [
      rigX.onChange(v => {
        cameraStateRef.current.x = v;
      }),
      rigY.onChange(v => {
        cameraStateRef.current.y = v;
      }),
      rigZ.onChange(v => {
        cameraStateRef.current.z = v;
      }),
      rigYaw.onChange(v => {
        cameraStateRef.current.yaw = v;
      }),
      rigPitch.onChange(v => {
        cameraStateRef.current.pitch = v;
      }),
      rigRoll.onChange(v => {
        cameraStateRef.current.roll = v;
      }),
    ];
    return () => unsubs.forEach(fn => fn());
  }, [rigX, rigY, rigZ, rigYaw, rigPitch, rigRoll]);

  const handleCameraWaypoint = useCallback(
    (pose: Required<BirthdayCameraState>) => {
      if (prefersReduced) return;
      camTargetX.set(pose.x);
      camTargetY.set(pose.y);
      camTargetZ.set(pose.z);
      camTargetYaw.set(pose.yaw);
      camTargetPitch.set(pose.pitch);
      camTargetRoll.set(pose.roll);
    },
    [prefersReduced, camTargetX, camTargetY, camTargetZ, camTargetYaw, camTargetPitch, camTargetRoll]
  );

  const [introStage, setIntroStage] = useState<'sealed' | 'opening' | 'opened'>('sealed');
  const [audioStarted, setAudioStarted] = useState(false);
  const [experienceMode, setExperienceMode] = useState<'cinema' | 'scroll'>('cinema');
  const [activeChapter, setActiveChapter] = useState('chapter-hero');
  const [autoTour, setAutoTour] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeLyric, setActiveLyric] = useState<string>('');
  const lyricLinesRef = useRef<SyncedLyricLine[]>([]);
  const lastLyricIdxRef = useRef<number>(-1);

  const decodedMessage = useMemo(() => decodeHtml(wish.message), [wish.message]);
  const decodedFrom = useMemo(() => decodeHtml(wish.from), [wish.from]);
  const decodedTo = useMemo(() => decodeHtml(wish.to), [wish.to]);

  const portraitInfo = useTransparentCutoutInfo(wish.imageUrl);
  const displayPortrait = portraitInfo.trimmedSrc || wish.imageUrl;
  const hasMemories = Boolean(wish.journeyImages && wish.journeyImages.length > 0);

  const chapters = useMemo<ChapterItem[]>(() => {
    const list: ChapterItem[] = [
      { id: 'chapter-hero', label: 'Star' },
      { id: 'chapter-cake', label: 'Wish' },
    ];
    if (hasMemories) {
      list.push({ id: 'chapter-memories', label: 'Memories' });
    }
    list.push(
      { id: 'chapter-letter', label: 'Letter' },
      { id: 'chapter-finale', label: 'Celebrate' }
    );
    return list;
  }, [hasMemories]);

  // Smooth scroll-linked 3D hero parallax (attached directly to always-mounted scrollRef)
  const { scrollY } = useScroll({ container: scrollRef });
  const heroScrollSmooth = useSpring(scrollY, { stiffness: 120, damping: 28, mass: 0.4 });
  const heroTitleY = useTransform(heroScrollSmooth, [0, 520], [0, -90]);
  const heroPortraitY = useTransform(heroScrollSmooth, [0, 520], [0, -42]);
  const heroScale = useTransform(heroScrollSmooth, [0, 520], [1, 0.88]);
  const heroOpacity = useTransform(heroScrollSmooth, [0, 440], [1, 0.12]);
  const heroRotateX = useTransform(heroScrollSmooth, [0, 520], [0, 14]);

  // IntersectionObserver for zero-jank chapter rail tracking
  useEffect(() => {
    if (introStage !== 'opened' || experienceMode !== 'scroll') return;
    const root = scrollRef.current;
    if (!root || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      entries => {
        const visible = entries
          .filter(e => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveChapter(visible[0].target.id);
        }
      },
      { root, threshold: [0.25, 0.55] }
    );

    chapters.forEach(ch => {
      const el = document.getElementById(ch.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [chapters, introStage, experienceMode]);

  // Smooth Auto-Tour gentle scroll (stops immediately on user input)
  useEffect(() => {
    if (!autoTour || introStage !== 'opened' || experienceMode !== 'scroll') return;
    const container = scrollRef.current;
    if (!container) return;

    let rafId = 0;
    const speed = isMobile ? 0.9 : 1.2;
    const stop = () => setAutoTour(false);

    container.addEventListener('wheel', stop, { passive: true, once: true });
    container.addEventListener('touchstart', stop, { passive: true, once: true });
    window.addEventListener('keydown', stop, { once: true });

    const tick = () => {
      const maxScroll = container.scrollHeight - container.clientHeight;
      if (container.scrollTop >= maxScroll - 4) {
        setAutoTour(false);
        canvasHandleRef.current?.burstConfetti(110);
        canvasHandleRef.current?.launchFireworks(3);
        return;
      }
      container.scrollTop += speed;
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      container.removeEventListener('wheel', stop);
      container.removeEventListener('touchstart', stop);
      window.removeEventListener('keydown', stop);
    };
  }, [autoTour, introStage, experienceMode, isMobile]);

  const handleBurstConfetti = useCallback(
    (count?: number, originX?: number, originY?: number) => {
      canvasHandleRef.current?.burstConfetti(count, originX, originY);
    },
    []
  );

  const handleFireworks = useCallback((waves?: number) => {
    canvasHandleRef.current?.launchFireworks(waves);
  }, []);

  const handleWishGrantedToast = useCallback(() => {
    showToast(`Happy Birthday, ${decodedTo}!`, {
      description: 'May every wish come true ✨',
    });
  }, [decodedTo, showToast]);

  // Load time-synced lyrics in background (silently skips if unavailable)
  useEffect(() => {
    const song = wish.song;
    if (!song?.title) {
      lyricLinesRef.current = [];
      lastLyricIdxRef.current = -1;
      setActiveLyric('');
      return;
    }

    const controller = new AbortController();
    fetchSyncedLyrics(song.title, song.artist || '', controller.signal).then(lines => {
      if (controller.signal.aborted) return;
      lyricLinesRef.current = lines;
      lastLyricIdxRef.current = -1;
    });

    return () => {
      controller.abort();
    };
  }, [wish.song]);

  // Track Fullscreen API state cleanly across desktop & mobile browsers
  useEffect(() => {
    const syncFs = () => {
      const doc = document as Document & { webkitFullscreenElement?: Element | null };
      setIsFullscreen(Boolean(document.fullscreenElement || doc.webkitFullscreenElement));
    };
    document.addEventListener('fullscreenchange', syncFs);
    document.addEventListener('webkitfullscreenchange', syncFs);
    return () => {
      document.removeEventListener('fullscreenchange', syncFs);
      document.removeEventListener('webkitfullscreenchange', syncFs);
    };
  }, []);

  const requestEnterFullscreen = useCallback(() => {
    if (typeof document === 'undefined') return;
    const el = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void> | void;
    };
    if (document.fullscreenElement) return;
    if (el.requestFullscreen) {
      el.requestFullscreen({ navigationUI: 'hide' } as FullscreenOptions).catch(() => {});
    } else if (el.webkitRequestFullscreen) {
      try {
        el.webkitRequestFullscreen();
      } catch {
        // unsupported on this browser
      }
    }
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    const doc = document as Document & {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void> | void;
    };
    if (document.fullscreenElement || doc.webkitFullscreenElement) {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      } else if (doc.webkitExitFullscreen) {
        try {
          doc.webkitExitFullscreen();
        } catch {
          // ignore
        }
      }
    } else {
      requestEnterFullscreen();
    }
  }, [requestEnterFullscreen]);

  const handleClosePreviewClean = useCallback(() => {
    const doc = document as Document & {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void> | void;
    };
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    } else if (doc.webkitFullscreenElement && doc.webkitExitFullscreen) {
      try {
        doc.webkitExitFullscreen();
      } catch {
        // ignore
      }
    }
    onClosePreview?.();
  }, [onClosePreview]);

  const handleAudioTimeUpdate = useCallback((currentTimeSec: number) => {
    const lines = lyricLinesRef.current;
    if (lines.length === 0) return;
    const idx = findActiveLyricIndex(lines, currentTimeSec);
    if (idx !== lastLyricIdxRef.current) {
      lastLyricIdxRef.current = idx;
      setActiveLyric(idx >= 0 ? lines[idx].text : '');
    }
  }, []);

  const handleOpenGift = useCallback(() => {
    if (introStage !== 'sealed') return;
    setIntroStage('opening');
    setExperienceMode('cinema');
    // Trigger both fullscreen and user-picked song synchronously inside the user-gesture click!
    requestEnterFullscreen();
    setAudioStarted(true);
    canvasHandleRef.current?.burstConfetti(120, 0.5, 0.48);
    window.setTimeout(() => {
      setIntroStage('opened');
    }, 560);
  }, [introStage, requestEnterFullscreen]);

  const handleSwitchToScrollWorld = useCallback(() => {
    setExperienceMode('scroll');
    handleCameraWaypoint({ x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0 });
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [handleCameraWaypoint]);

  const handleSwitchToCinema = useCallback(() => {
    setAutoTour(false);
    setExperienceMode('cinema');
  }, []);

  const handleCelebrateBurst = useCallback(() => {
    canvasHandleRef.current?.burstConfetti(120);
    canvasHandleRef.current?.launchFireworks(isMobile ? 2 : 3);
  }, [isMobile]);

  const handleJumpChapter = useCallback((id: string) => {
    setAutoTour(false);
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, []);

  const handleShare = useCallback(async () => {
    const shareText = `Check out this 3D birthday surprise for ${decodedTo}!`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Happy Birthday ${decodedTo}!`,
          text: shareText,
          url: window.location.href,
        });
        return;
      } catch {
        // fallback below
      }
    }
    window.open(
      `https://wa.me/?text=${encodeURIComponent(`🎉 ${shareText} ${window.location.href}`)}`,
      '_blank'
    );
  }, [decodedTo]);

  const handleCopyUrl = useCallback(() => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopiedLink(true);
      showToast('Wish link copied!');
      window.setTimeout(() => setCopiedLink(false), 2000);
    });
  }, [showToast]);

  return (
    <div
      ref={scrollRef}
      className="fixed inset-0 z-[80] overflow-y-auto overflow-x-hidden bg-[#05030e] text-white"
      style={{ scrollBehavior: autoTour ? 'auto' : 'smooth' }}
    >
      {/* Deep Cosmic Aurora Sky (Explorer uses the live 3D Canvas grid/portals so no duplicate grid!) */}
      {introStage === 'opened' && experienceMode === 'cinema' ? (
        <div
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
          style={{
            background:
              'radial-gradient(ellipse 115% 82% at 50% 8%, #28114d 0%, #100723 48%, #04020b 100%)',
          }}
        >
          <div
            className="absolute -top-[18vh] -left-[10vw] w-[62vw] h-[62vw] max-w-[760px] max-h-[760px] rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(236,72,153,0.28) 0%, rgba(168,85,247,0.14) 40%, rgba(0,0,0,0) 72%)',
            }}
          />
          <div
            className="absolute top-[18vh] -right-[12vw] w-[58vw] h-[58vw] max-w-[740px] max-h-[740px] rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(56,189,248,0.2) 0%, rgba(139,92,246,0.12) 44%, rgba(0,0,0,0) 74%)',
            }}
          />
          <div
            className="absolute -bottom-[14vh] left-[20vw] w-[56vw] h-[56vw] max-w-[700px] max-h-[700px] rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(251,191,36,0.16) 0%, rgba(244,114,182,0.08) 46%, rgba(0,0,0,0) 74%)',
            }}
          />
        </div>
      ) : (
        <BirthdayDepthBackdrop
          isMobile={isMobile}
          reducedMotion={prefersReduced}
          scrollContainerRef={scrollRef}
          cameraRig={cameraRig}
        />
      )}

      {/* Unified DPR-Capped 3D World Spline + Portal + Star + Confetti Canvas */}
      <BirthdayParallaxCanvas
        ref={canvasHandleRef}
        isMobile={isMobile}
        reducedMotion={prefersReduced}
        scrollContainerRef={scrollRef}
        cameraStateRef={cameraStateRef}
        worldRenderRef={worldRenderRef}
      />

      {/* Scroll Progress Ribbon + Chapter Rail (Scroll World mode) */}
      {introStage === 'opened' && experienceMode === 'scroll' && (
        <BirthdayScrollRail
          chapters={chapters}
          activeChapter={activeChapter}
          onJump={handleJumpChapter}
          scrollContainerRef={scrollRef}
        />
      )}

      {/* Optional Preview Close Button */}
      {isPreview && onClosePreview && (
        <button
          type="button"
          onClick={handleClosePreviewClean}
          className="fixed top-[max(0.85rem,env(safe-area-inset-top))] right-3 sm:right-5 z-[60] px-3 py-1.5 rounded-full bg-[#0a0614]/65 hover:bg-[#0a0614]/85 border border-white/15 text-white/85 text-[11px] font-medium backdrop-blur-md flex items-center gap-1.5 shadow-xl transition-colors"
        >
          <X className="w-3.5 h-3.5" />
          <span>Exit</span>
        </button>
      )}

      {/* Interactive 3D Gift Box Unfold Portal */}
      <AnimatePresence>
        {introStage !== 'opened' && (
          <BirthdayGiftBox3D
            recipientName={decodedTo}
            senderName={decodedFrom}
            opening={introStage === 'opening'}
            onOpen={handleOpenGift}
            isMobile={isMobile}
          />
        )}
      </AnimatePresence>

      {/* Audio Player: starts at the user's picked startTime & plays to completion! */}
      {wish.song && audioStarted && (
        <div
          className={`fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-3 sm:left-4 z-[45] sm:z-40 transition-opacity duration-500 ${
            introStage === 'opened' ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          <AudioPlayer
            song={wish.song}
            wisherName={decodedFrom}
            noTimeLimit={true}
            loop={false}
            startFromBeginning={false}
            onTimeUpdate={handleAudioTimeUpdate}
          />
        </div>
      )}

      {/* CONTINUOUS BLENDER 2.5D ONE-BY-ONE 3D WORLD EXPLORER */}
      {introStage === 'opened' && experienceMode === 'cinema' && (
        <Birthday3DWorldExplorer
          recipientName={decodedTo}
          senderName={decodedFrom}
          message={decodedMessage}
          displayPortrait={displayPortrait}
          isPortraitTransparent={portraitInfo.isTransparent}
          photos={wish.journeyImages || []}
          isMobile={isMobile}
          reducedMotion={prefersReduced}
          worldRenderRef={worldRenderRef}
          activeLyric={activeLyric}
          isFullscreen={isFullscreen}
          onToggleFullscreen={handleToggleFullscreen}
          isPreview={isPreview}
          onClosePreview={handleClosePreviewClean}
          onSwitchToScrollWorld={handleSwitchToScrollWorld}
          onBurstConfetti={handleBurstConfetti}
          onFireworks={handleFireworks}
          onShare={handleShare}
          onWishGrantedToast={handleWishGrantedToast}
        />
      )}

      {/* Floating Control Dock (Scroll World mode) */}
      {introStage === 'opened' && experienceMode === 'scroll' && (
        <motion.div
          className="fixed bottom-4 right-4 z-30 flex items-center gap-2"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
        >
          <button
            type="button"
            onClick={handleSwitchToCinema}
            className="px-3.5 py-2.5 rounded-full border text-xs font-semibold backdrop-blur-md flex items-center gap-1.5 shadow-xl bg-white/10 hover:bg-white/20 text-white border-white/20 transition-all"
            title="Watch Automatic Cinematic Film"
          >
            <Film className="w-3.5 h-3.5 text-pink-300" />
            <span className="hidden sm:inline">Cinema Film</span>
          </button>

          <button
            type="button"
            onClick={() => setAutoTour(t => !t)}
            className={`px-3.5 py-2.5 rounded-full border text-xs font-semibold backdrop-blur-md flex items-center gap-1.5 shadow-xl transition-all ${autoTour
              ? 'bg-amber-300 text-slate-950 border-white/60'
              : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
              }`}
            title={autoTour ? 'Pause 3D Tour' : 'Play 3D Auto-Tour'}
          >
            {autoTour ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
            <span className="hidden sm:inline">{autoTour ? 'Touring' : 'Auto Tour'}</span>
          </button>

          <button
            type="button"
            onClick={handleCelebrateBurst}
            className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-amber-300 backdrop-blur-md hover:scale-110 transition-transform shadow-xl"
            title="Launch Fireworks & Confetti"
          >
            <PartyPopper className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          {!isPreview && (
            <button
              type="button"
              onClick={handleShare}
              className="p-2.5 rounded-full bg-emerald-500/90 hover:bg-emerald-500 text-white hover:scale-110 transition-transform shadow-xl"
              title="Share Celebration"
            >
              <Share2 className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          )}
        </motion.div>
      )}

      {/* Main 5-Chapter 3D Parallax World (Scroll World mode) */}
      <main
        className={`relative z-10 w-full transition-opacity duration-700 ${introStage === 'opened' && experienceMode === 'scroll'
          ? 'opacity-100'
          : 'hidden opacity-0 pointer-events-none'
          }`}
      >
        {/* CHAPTER 01: Grand 3D Hero Portal */}
        <section
          id="chapter-hero"
          className="relative min-h-[100svh] flex flex-col items-center justify-center px-5 py-20 text-center"
          style={{ perspective: isMobile ? undefined : '1400px' }}
        >
          <motion.div
            style={
              isMobile || prefersReduced
                ? undefined
                : {
                  y: heroTitleY,
                  scale: heroScale,
                  opacity: heroOpacity,
                  rotateX: heroRotateX,
                  transformStyle: 'preserve-3d',
                  willChange: 'transform, opacity',
                }
            }
            className="max-w-3xl mx-auto space-y-6"
          >
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={introStage === 'opened' ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 0.65, delay: 0.1 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.08] border border-white/20 text-[11px] font-mono uppercase tracking-[0.28em] text-amber-200"
            >
              <Sparkles className="w-3.5 h-3.5 text-pink-300" />
              <span>A Special Day For</span>
            </motion.div>

            {/* Portrait (Cutout-Aware!) */}
            {displayPortrait && (
              <motion.div
                style={
                  isMobile || prefersReduced
                    ? undefined
                    : { y: heroPortraitY, transform: 'translateZ(40px)', willChange: 'transform' }
                }
                initial={{ opacity: 0, scale: 0.78 }}
                animate={introStage === 'opened' ? { opacity: 1, scale: 1 } : undefined}
                transition={{ duration: 0.85, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
                className="relative mx-auto flex items-center justify-center"
              >
                {/* Pre-feathered halo glow (no expensive filter:blur) */}
                <div
                  aria-hidden="true"
                  className="absolute w-64 h-64 sm:w-80 sm:h-80 rounded-full pointer-events-none"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(244,114,182,0.42) 0%, rgba(168,85,247,0.22) 44%, rgba(0,0,0,0) 74%)',
                  }}
                />
                {portraitInfo.isTransparent ? (
                  <div
                    className="relative flex items-end justify-center"
                    style={{
                      WebkitMaskImage:
                        'linear-gradient(to bottom, #000000 0%, #000000 62%, rgba(0,0,0,0.72) 76%, rgba(0,0,0,0.28) 89%, rgba(0,0,0,0) 100%)',
                      maskImage:
                        'linear-gradient(to bottom, #000000 0%, #000000 62%, rgba(0,0,0,0.72) 76%, rgba(0,0,0,0.28) 89%, rgba(0,0,0,0) 100%)',
                    }}
                  >
                    <img
                      src={displayPortrait}
                      alt={decodedTo}
                      className="relative max-h-[240px] sm:max-h-[320px] w-auto object-contain select-none"
                      style={{
                        filter: isMobile
                          ? 'drop-shadow(0 14px 20px rgba(0,0,0,0.55))'
                          : 'drop-shadow(0 22px 34px rgba(0,0,0,0.65)) drop-shadow(0 0 22px rgba(253,230,138,0.24))',
                      }}
                    />
                  </div>
                ) : (
                  <Tilt3DCard
                    maxTilt={12}
                    glareColor="rgba(253,230,138,0.3)"
                    className="relative w-44 h-44 sm:w-56 sm:h-56 rounded-full p-1.5 bg-gradient-to-tr from-pink-400 via-amber-200 to-violet-400 shadow-[0_26px_60px_rgba(0,0,0,0.55)] mx-auto"
                  >
                    <img
                      src={displayPortrait}
                      alt={decodedTo}
                      className="w-full h-full rounded-full object-cover border-2 border-slate-950/60"
                    />
                  </Tilt3DCard>
                )}
              </motion.div>
            )}

            <div className="space-y-2">
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={introStage === 'opened' ? { opacity: 1, y: 0 } : undefined}
                transition={{ duration: 0.7, delay: 0.25 }}
                className="font-serif italic text-2xl sm:text-3xl text-pink-200/95 tracking-wide"
              >
                Happy Birthday
              </motion.p>
              <motion.h1
                initial={{ opacity: 0, y: 20, scale: 0.94 }}
                animate={introStage === 'opened' ? { opacity: 1, y: 0, scale: 1 } : undefined}
                transition={{ duration: 0.85, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
                className="font-display text-5xl sm:text-7xl md:text-8xl font-extrabold tracking-tight leading-[1.03] bg-gradient-to-r from-amber-100 via-white to-pink-200 bg-clip-text text-transparent break-words"
                style={{
                  textShadow: isMobile ? undefined : '0 18px 48px rgba(168,85,247,0.32)',
                }}
              >
                {decodedTo}!
              </motion.h1>
            </div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={introStage === 'opened' ? { opacity: 1 } : undefined}
              transition={{ delay: 0.55 }}
              className="text-sm sm:text-base text-white/65 max-w-md mx-auto"
            >
              Crafted with love by <span className="text-amber-200 font-semibold">{decodedFrom}</span>
            </motion.p>
          </motion.div>

          {/* Scroll Prompt */}
          <motion.button
            type="button"
            onClick={() => handleJumpChapter('chapter-cake')}
            initial={{ opacity: 0 }}
            animate={introStage === 'opened' ? { opacity: 1, y: [0, 7, 0] } : undefined}
            transition={{
              opacity: { delay: 0.85, duration: 0.5 },
              y: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' },
            }}
            className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-[10px] font-mono uppercase tracking-[0.26em] text-white/50 hover:text-amber-200 transition-colors"
          >
            <span>Scroll to Explore</span>
            <ChevronDown className="w-4 h-4" />
          </motion.button>
        </section>

        {/* CHAPTER 02: Interactive 3D Make-a-Wish Cake */}
        <BirthdayParallaxSection
          id="chapter-cake"
          isMobile={isMobile}
          reducedMotion={prefersReduced}
          tiltDirection="forward"
          className="px-4 sm:px-6 py-20 sm:py-28"
        >
          <Birthday3DCakeArtifact
            recipientName={decodedTo}
            onWishGranted={() => {
              canvasHandleRef.current?.burstConfetti(140, 0.5, 0.44);
              canvasHandleRef.current?.launchFireworks(isMobile ? 2 : 4);
              showToast(`Happy Birthday, ${decodedTo}!`, {
                description: 'May every wish come true ✨',
              });
            }}
          />
        </BirthdayParallaxSection>

        {/* CHAPTER 03: 3D Memory Theater & Parallax Wall */}
        {hasMemories && (
          <BirthdayParallaxSection
            id="chapter-memories"
            isMobile={isMobile}
            reducedMotion={prefersReduced}
            tiltDirection="left"
            className="px-4 sm:px-6 py-20 sm:py-28"
          >
            <Birthday3DMemoryStage
              photos={wish.journeyImages!}
              recipientName={decodedTo}
              isMobile={isMobile}
            />
          </BirthdayParallaxSection>
        )}

        {/* CHAPTER 04: Floating 3D Heirloom Letter */}
        <BirthdayParallaxSection
          id="chapter-letter"
          isMobile={isMobile}
          reducedMotion={prefersReduced}
          tiltDirection="right"
          className="px-4 sm:px-6 py-20 sm:py-28"
        >
          <Tilt3DCard
            maxTilt={8}
            glareColor="rgba(249, 168, 212, 0.22)"
            className="max-w-2xl mx-auto rounded-[2.2rem] p-7 sm:p-12 border border-white/20 bg-gradient-to-br from-white/[0.11] via-white/[0.05] to-violet-500/[0.08] backdrop-blur-lg shadow-[0_32px_80px_rgba(0,0,0,0.48)]"
          >
            <div className="flex items-center justify-between gap-4 mb-6">
              <span className="text-[10px] font-mono uppercase tracking-[0.28em] text-pink-300/90">
                Heartfelt Note
              </span>
              <span className="w-9 h-9 rounded-full bg-gradient-to-tr from-pink-500 to-amber-400 flex items-center justify-center shadow-lg">
                <Heart className="w-4 h-4 text-white fill-white" />
              </span>
            </div>

            <blockquote className="font-serif italic text-2xl sm:text-3xl text-white/95 leading-relaxed break-words">
              “{decodedMessage}”
            </blockquote>

            <div className="mt-8 pt-5 border-t border-white/15 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-white/45">
                  With Love From
                </p>
                <p className="font-display text-lg sm:text-xl font-bold text-amber-200 mt-0.5">
                  {decodedFrom}
                </p>
              </div>

              {!isPreview && (
                <button
                  type="button"
                  onClick={handleCopyUrl}
                  className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-mono text-white/80 flex items-center gap-1.5 transition-colors"
                >
                  {copiedLink ? (
                    <Check className="w-3.5 h-3.5 text-emerald-300" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedLink ? 'Copied!' : 'Copy Link'}</span>
                </button>
              )}
            </div>
          </Tilt3DCard>
        </BirthdayParallaxSection>

        {/* CHAPTER 05: Celebration Finale */}
        <BirthdayParallaxSection
          id="chapter-finale"
          isMobile={isMobile}
          reducedMotion={prefersReduced}
          tiltDirection="forward"
          className="px-4 sm:px-6 pt-16 pb-28 sm:pb-32 text-center"
        >
          <div className="max-w-xl mx-auto space-y-6">
            <div className="space-y-2">
              <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-amber-200/90">
                Cheers To A New Chapter
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-white">
                Keep Shining, {decodedTo}
              </h2>
              <p className="text-sm text-white/60">
                Tap below anytime to launch another burst of 3D confetti &amp; fireworks.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <motion.button
                type="button"
                onClick={handleCelebrateBurst}
                whileHover={{ scale: 1.04, y: -2 }}
                whileTap={{ scale: 0.96 }}
                className="px-6 py-3.5 rounded-2xl text-slate-950 font-bold text-sm flex items-center gap-2 shadow-[0_14px_34px_rgba(253,230,138,0.28)]"
                style={{
                  background: 'linear-gradient(120deg, #fde68a 0%, #f9a8d4 55%, #e9d5ff 100%)',
                }}
              >
                <PartyPopper className="w-4 h-4 text-fuchsia-700" />
                <span>Fireworks &amp; Confetti</span>
              </motion.button>

              {isPreview && onClosePreview ? (
                <button
                  type="button"
                  onClick={onClosePreview}
                  className="px-6 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-sm font-semibold flex items-center gap-2 transition-colors"
                >
                  <X className="w-4 h-4" />
                  <span>Back to Editor</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    window.location.href = `${window.location.origin}/tools/birthday-wishes`;
                  }}
                  className="px-6 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-sm font-semibold flex items-center gap-2 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Send a Wish Back</span>
                </button>
              )}
            </div>
          </div>
        </BirthdayParallaxSection>
      </main>
    </div>
  );
};

export default CelebrationScreen;
