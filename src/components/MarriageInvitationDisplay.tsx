import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion';
import { Film, Play, Pause, Globe, Share2, Sparkles } from 'lucide-react';
import { supabase, checkAndDeleteExpiredInvitations } from '../supabase';
import AudioPlayer from './AudioPlayer';
import AdsterraSocialBanner from './AdsterraSocialBanner';
import Tilt3DCard from './ui/Tilt3DCard';
import { Lightbox3DModal } from './Wedding3DGallery';
import CinematicWeddingFilm from './CinematicWeddingFilm';
import HeroHeroineTransformStage from './HeroHeroineTransformStage';
import CinemaStory3DShowcase from './CinemaStory3DShowcase';
import FlipClockCountdown from './FlipClockCountdown';
import IsometricMapTile from './IsometricMapTile';
import {
  GoldFiligreeCorner,
  GoldCrownDivider,
  GoldWaxSeal,
  GoldLaurelBranch,
  EventDioramaMandap,
  EventDioramaHomam,
  EventDioramaFeast,
  SculptedOctagonalSlab3D,
} from './RoyalOrnaments';
import {
  Parallax25DBackdrop,
  ToranGarland25D,
  CinematicTransformSection,
  get3DThemeTokens,
} from './Parallax25DGraphics';
import { generateColorTheme, generateThemeCSS, ColorTheme } from '../utils/colorTheme';
import { preloadInvitationMedia } from '../utils/useHasTransparentBg';
import { useIsMobile } from '../utils/useIsMobile';

const ScrollGoldenProgressBar: React.FC<{ primary: string; secondary: string }> = ({
  primary,
  secondary,
}) => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 110, damping: 24, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[3px] z-50 origin-left pointer-events-none"
      style={{
        scaleX,
        background: `linear-gradient(90deg, ${primary} 0%, #FFF2B8 50%, ${secondary} 100%)`,
        boxShadow: `0 0 12px ${primary}AA`,
      }}
    />
  );
};
import { useToast } from '../context/ToastContext';

interface MarriageInvitation {
  id: string;
  male_name: string;
  female_name: string;
  marriage_date: string;
  place: string;
  map_venue?: string;
  song: string;
  additional_info: string;
  images: string[];
  male_image?: string;
  female_image?: string;
  love_images?: string[];
  primary_color?: string;
}

const ChampagneBokehCanvas: React.FC = () => {
  const isMobile = useIsMobile();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (isMobile) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const particles = Array.from({ length: 34 }, (_, i) => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: i % 4 === 0 ? 18 + Math.random() * 28 : 2 + Math.random() * 3.5,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -(0.12 + Math.random() * 0.3),
      alpha: i % 4 === 0 ? 0.08 + Math.random() * 0.1 : 0.3 + Math.random() * 0.45,
      isBokeh: i % 4 === 0,
      color: i % 3 === 0 ? '#FCEBA7' : i % 3 === 1 ? '#D4AF37' : '#FFFDF8',
    }));

    let raf = 0;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -40) {
          p.y = canvas.height + 40;
          p.x = Math.random() * canvas.width;
        }
        if (p.x < -40) p.x = canvas.width + 40;
        if (p.x > canvas.width + 40) p.x = -40;

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        if (!p.isBokeh) {
          ctx.shadowColor = '#F6DF9A';
          ctx.shadowBlur = 10;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [isMobile]);

  if (isMobile) return null;

  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-0" aria-hidden="true" />;
};

const MarriageInvitationDisplay: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { showToast } = useToast();
  const isMobile = useIsMobile();

  const [invitation, setInvitation] = useState<MarriageInvitation | null>(null);
  const [loading, setLoading] = useState(true);
  const [envelopeStage, setEnvelopeStage] = useState<'closed' | 'opening' | 'opened'>('closed');
  const [viewMode, setViewMode] = useState<'diorama' | 'cinema'>('cinema');
  const [transitionKind, setTransitionKind] = useState<'none' | 'to-film' | 'to-invitation'>('none');
  const [filmPreloaded, setFilmPreloaded] = useState(false);
  const [lang, setLang] = useState<'ta' | 'en'>('ta');
  const [autoTour, setAutoTour] = useState(false);
  const transitionTimersRef = useRef<number[]>([]);

  const theme = useMemo<ColorTheme>(() => generateColorTheme('#D4AF37'), []);
  const [showAudioPlayer, setShowAudioPlayer] = useState(false);
  const [parsedSong, setParsedSong] = useState<{
    title: string;
    artist: string;
    previewUrl: string;
    startTime: number;
    duration: number;
  } | null>(null);
  const [isExpired, setIsExpired] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Interactive RSVP form state
  const [rsvpName, setRsvpName] = useState('');
  const [rsvpGuests, setRsvpGuests] = useState('2');
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);

  // Auto-tour gentle scroll (stops immediately on user wheel/touch/keydown)
  useEffect(() => {
    if (!autoTour || envelopeStage !== 'opened' || viewMode !== 'diorama') return;

    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollHeight <= 0) return;

    let raf = 0;
    const speedPxPerFrame = 1.15;

    const stopTour = () => {
      setAutoTour(false);
    };

    window.addEventListener('wheel', stopTour, { passive: true });
    window.addEventListener('touchstart', stopTour, { passive: true });
    window.addEventListener('keydown', stopTour);

    const step = () => {
      const current = window.scrollY;
      if (current >= scrollHeight - 2) {
        setAutoTour(false);
        return;
      }
      window.scrollTo(0, current + speedPxPerFrame);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('wheel', stopTour);
      window.removeEventListener('touchstart', stopTour);
      window.removeEventListener('keydown', stopTour);
    };
  }, [autoTour, envelopeStage, viewMode]);

  useEffect(() => {
    const fetchInvitation = async () => {
      if (!id) return;

      await checkAndDeleteExpiredInvitations();

      const { data, error } = await supabase
        .from('marriage_invitations')
        .select('*')
        .eq('id', id)
        .single();

      if (error || !data) {
        setLoading(false);
        return;
      }

      const weddingDate = new Date(data.marriage_date);
      const today = new Date();
      const oneDayAfterWedding = new Date(weddingDate.getTime() + 24 * 60 * 60 * 1000);

      if (today > oneDayAfterWedding) {
        setIsExpired(true);
        setLoading(false);
        return;
      }

      setInvitation(data);

      // Eagerly preload all portraits & story photos so the full-screen film starts instantaneously
      setFilmPreloaded(false);
      preloadInvitationMedia([
        data.male_image,
        data.female_image,
        ...(data.love_images || []),
      ]).then(() => {
        setFilmPreloaded(true);
      });

      if (data.song) {
        try {
          const songData = JSON.parse(data.song);
          setParsedSong(songData);
        } catch (e) {
          console.error('Error parsing song data:', e);
        }
      }

      setLoading(false);
    };

    const disableRightClick = (e: MouseEvent) => e.preventDefault();
    const disableKeys = (e: KeyboardEvent) => {
      if (e.key === 'F12' || (e.ctrlKey && ['u', 'U', 'i', 'I', 's', 'S'].includes(e.key))) {
        e.preventDefault();
      }
    };

    document.addEventListener('contextmenu', disableRightClick);
    document.addEventListener('keydown', disableKeys);
    fetchInvitation();

    return () => {
      document.removeEventListener('contextmenu', disableRightClick);
      document.removeEventListener('keydown', disableKeys);
      transitionTimersRef.current.forEach(t => clearTimeout(t));
      transitionTimersRef.current = [];
    };
  }, [id]);

  const lightboxItems = useMemo(() => {
    if (!invitation) return [];
    const items: { url: string; caption: string }[] = [];
    if (invitation.male_image) items.push({ url: invitation.male_image, caption: invitation.male_name });
    if (invitation.female_image) items.push({ url: invitation.female_image, caption: invitation.female_name });
    if (invitation.love_images) {
      invitation.love_images.forEach((url, i) => {
        items.push({ url, caption: `${invitation.male_name} & ${invitation.female_name} · ${i + 1}` });
      });
    }
    return items;
  }, [invitation]);

  const inspectByUrl = (url: string) => {
    const idx = lightboxItems.findIndex(item => item.url === url);
    if (idx !== -1) setLightboxIndex(idx);
  };

  const clearTransitionTimers = useCallback(() => {
    transitionTimersRef.current.forEach(t => clearTimeout(t));
    transitionTimersRef.current = [];
  }, []);

  const openInvitationFromFilm = useCallback(() => {
    if (transitionKind === 'to-invitation') return;
    clearTransitionTimers();
    setTransitionKind('to-invitation');

    transitionTimersRef.current.push(
      window.setTimeout(() => {
        if (document.fullscreenElement) {
          document.exitFullscreen?.().catch(() => {});
        }
        setViewMode('diorama');
        window.scrollTo({ top: 0 });
      }, 620),
      window.setTimeout(() => {
        setTransitionKind('none');
        setAutoTour(true);
      }, 1550)
    );
  }, [clearTransitionTimers, transitionKind]);

  const handleOpenEnvelope = () => {
    if (envelopeStage !== 'closed') return;
    clearTransitionTimers();
    // Request native fullscreen synchronously inside the user gesture for immediate full-screen film playback
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
    setEnvelopeStage('opening');
    setViewMode('cinema');
    setTransitionKind('to-film');
    if (parsedSong) {
      setShowAudioPlayer(true);
    }
    transitionTimersRef.current.push(
      window.setTimeout(() => {
        setEnvelopeStage('opened');
      }, 950),
      window.setTimeout(() => {
        setTransitionKind('none');
      }, 1750)
    );
  };

  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpName.trim()) {
      showToast(lang === 'ta' ? 'உங்கள் பெயரை உள்ளிடவும்' : 'Please enter your name', { variant: 'error' });
      return;
    }
    setRsvpSubmitted(true);
    showToast(
      lang === 'ta' ? `நன்றி ${rsvpName}! உங்கள் வருகை உறுதி செய்யப்பட்டது` : `Thank you, ${rsvpName}! RSVP noted.`,
      { description: `${rsvpGuests} guest(s) · ${invitation?.place}` }
    );
  };

  const handleShareWishes = async () => {
    if (!invitation) return;
    const shareText =
      lang === 'ta'
        ? `${invitation.male_name} & ${invitation.female_name} திருமண வாழ்த்துகள்! அழைப்பிதழைப் பார்க்கவும்:`
        : `Heartfelt wishes to ${invitation.male_name} & ${invitation.female_name}! View the invitation:`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `${invitation.male_name} & ${invitation.female_name}`,
          text: shareText,
          url: window.location.href,
        });
        return;
      } catch {
        // fallback to WhatsApp
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(`${shareText} ${window.location.href}`)}`, '_blank');
  };

  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center p-6"
        style={{ background: 'radial-gradient(circle at center, #F5EFE6 0%, #D8CBB8 100%)' }}
      >
        <motion.div
          className="text-center rounded-3xl p-8 border border-[#D4AF37]/40 bg-[#FAF6EE]/80 backdrop-blur-xl shadow-2xl"
          initial={{ scale: 0.92, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
        >
          <motion.div
            className="w-12 h-12 border-4 border-[#D4AF37] border-t-transparent rounded-full mx-auto mb-4"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          />
          <p className="text-[#4A2E1B] text-sm font-serif font-semibold tracking-wide">
            Preparing your royal invitation…
          </p>
        </motion.div>
      </div>
    );
  }

  if (!invitation || isExpired) {
    return (
      <div
        className="min-h-screen flex items-center justify-center p-6"
        style={{ background: 'radial-gradient(circle at center, #F5EFE6 0%, #D8CBB8 100%)' }}
      >
        <div className="text-center rounded-3xl p-8 sm:p-10 max-w-md border border-[#D4AF37]/40 bg-[#FAF6EE]/90 shadow-2xl">
          <div className="text-5xl mb-4">💌</div>
          <h2 className="font-royal text-2xl font-bold text-[#3A2618] mb-3">
            {isExpired ? 'Invitation Expired' : 'Invitation Not Found'}
          </h2>
          <p className="text-[#4A2E1B]/75 text-sm leading-relaxed">
            {isExpired
              ? 'This wedding invitation has passed its celebration date and automatically expired.'
              : 'This invitation may have expired or the link is no longer active.'}
          </p>
          <button
            type="button"
            onClick={() => (window.location.href = '/tools/marriage-invitation')}
            className="mt-7 px-6 py-3 rounded-full text-[#3A2618] text-sm font-semibold shadow-lg border border-[#F6DF9A]"
            style={{ background: 'linear-gradient(135deg, #F6DF9A 0%, #D4AF37 60%, #B8860B 100%)' }}
          >
            Create New Invitation
          </button>
        </div>
      </div>
    );
  }

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString(lang === 'ta' ? 'ta-IN' : 'en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

  const polaroidPhotos =
    invitation.love_images && invitation.love_images.length > 0
      ? invitation.love_images
      : [invitation.male_image, invitation.female_image].filter(Boolean) as string[];

  const initials = `${invitation.male_name.trim().charAt(0) || 'A'}${invitation.female_name.trim().charAt(0) || 'P'}`;

  // Transition Overlays: Distinct 3D Choreographies Between Invitation <-> Film
  const renderTransitionPortalOverlay = () => (
    <AnimatePresence>
      {transitionKind === 'to-film' && (
        <motion.div
          key="portal-to-film"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 0] }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.15, delay: 0.45, times: [0, 0.45, 1], ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none fixed inset-0 z-[200] overflow-hidden flex items-center justify-center"
        >
          {/* GPU-Composited Radial Gold Aura & Anamorphic Lens Flare Flare */}
          <motion.div
            initial={{ scaleX: 0.15, scaleY: 0.5, opacity: 0 }}
            animate={{ scaleX: [0.15, 1.5, 2.1], scaleY: [0.5, 1.1, 0.4], opacity: [0, 0.95, 0] }}
            transition={{ duration: 1.05, delay: 0.48, ease: [0.16, 1, 0.3, 1] }}
            className="w-[90vw] h-40 rounded-full blur-2xl"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(255,250,230,0.95) 0%, rgba(252,235,167,0.55) 38%, rgba(212,175,55,0.2) 68%, transparent 85%)',
            }}
          />
          <motion.div
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: [0.4, 1.8, 3.2], opacity: [0, 0.85, 0] }}
            transition={{ duration: 1.05, delay: 0.52, ease: [0.16, 1, 0.3, 1] }}
            className="absolute w-64 h-64 rounded-full border-2 border-[#FFF4CA]/80"
            style={{
              boxShadow: '0 0 60px rgba(252, 235, 167, 0.65)',
            }}
          />
        </motion.div>
      )}

      {transitionKind === 'to-invitation' && (
        <motion.div
          key="portal-to-invitation"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          className="pointer-events-none fixed inset-0 z-[200] overflow-hidden"
          style={{ perspective: '1600px' }}
        >
          {/* Sweeping Diagonal Brushed-Gold & Silk Curtain Veil */}
          <motion.div
            initial={{ x: '-125%', skewX: -14 }}
            animate={{ x: ['-125%', '0%', '125%'], skewX: [-14, -8, -14] }}
            transition={{ duration: 1.45, times: [0, 0.45, 1], ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-y-0 -inset-x-24 shadow-[0_0_90px_rgba(212,175,55,0.65)]"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(250,246,238,0.92) 22%, #FFF4CA 50%, rgba(235,224,206,0.96) 78%, transparent 100%)',
            }}
          />

          {/* Ascending Monogram Seal Vignette During Film -> Invitation Handoff */}
          <motion.div
            initial={{ opacity: 0, scale: 0.65, rotateY: -45 }}
            animate={{ opacity: [0, 1, 1, 0], scale: [0.65, 1.08, 1.15, 1.35], rotateY: [-45, 0, 12, 30] }}
            transition={{ duration: 1.45, times: [0, 0.3, 0.65, 1], ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 flex flex-col items-center justify-center gap-3"
          >
            <GoldWaxSeal initials={initials.toUpperCase()} className="w-24 h-24 sm:w-28 sm:h-28" />
            <span className="px-4 py-1 rounded-full bg-[#3A2618]/90 border border-[#D4AF37]/70 text-xs font-royal tracking-[0.25em] text-[#FCEBA7] shadow-xl">
              {invitation.male_name} &amp; {invitation.female_name}
            </span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  // STAGE 1 & PRELOADED FULL-SCREEN CINEMA FILM -> AUTO-OPENS 3D INVITATION
  if (envelopeStage !== 'opened' || viewMode === 'cinema') {
    const isOpening = envelopeStage === 'opening';
    const isEnvelopeVisible = envelopeStage !== 'opened';
    const isExitingFilm = transitionKind === 'to-invitation';

    return (
      <div className="relative min-h-screen overflow-hidden" style={{ perspective: '1800px' }}>
        {renderTransitionPortalOverlay()}

        {/* Persistent Preloaded Full-Screen Cinema Film (GPU-Smooth Composited Entrance / Depth-Fold Exit) */}
        <motion.div
          animate={
            isEnvelopeVisible
              ? { scale: 0.94, rotateX: 5, opacity: 0 }
              : isExitingFilm
              ? { scale: 0.84, rotateX: -16, rotateY: 12, opacity: 0.15 }
              : { scale: 1, rotateX: 0, rotateY: 0, opacity: 1 }
          }
          transition={{ duration: isExitingFilm ? 0.6 : 0.85, ease: [0.16, 1, 0.3, 1] }}
          className={
            isEnvelopeVisible
              ? 'fixed inset-0 w-screen h-[100dvh] pointer-events-none'
              : 'fixed inset-0 z-10 w-screen h-[100dvh]'
          }
        >
          <CinematicWeddingFilm
            maleName={invitation.male_name}
            femaleName={invitation.female_name}
            marriageDate={invitation.marriage_date}
            place={invitation.place}
            mapVenue={invitation.map_venue}
            additionalInfo={invitation.additional_info}
            maleImage={invitation.male_image}
            femaleImage={invitation.female_image}
            loveImages={invitation.love_images || []}
            theme={theme}
            fullScreen={true}
            hideControls={true}
            paused={isEnvelopeVisible}
            onFilmComplete={openInvitationFromFilm}
            onExploreInteractive={openInvitationFromFilm}
          />
        </motion.div>

        {showAudioPlayer && parsedSong && (
          <div className="sr-only pointer-events-none" aria-hidden="true">
            <AudioPlayer
              song={parsedSong}
              wisherName={`${invitation.male_name} & ${invitation.female_name}`}
              theme={theme}
              isMarriage={true}
              noTimeLimit={true}
            />
          </div>
        )}

        {isEnvelopeVisible && (
          <motion.div
            animate={
              isOpening
                ? { scale: 1.06, rotateX: -8, opacity: 0 }
                : { scale: 1, rotateX: 0, opacity: 1 }
            }
            transition={{ duration: 0.65, delay: isOpening ? 0.38 : 0, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-20 min-h-screen flex items-center justify-center overflow-hidden p-4 sm:p-8"
            style={{
              background:
                'radial-gradient(circle at 20% 25%, #FAF6EE 0%, #E7DBC8 48%, #CBB89D 100%)',
            }}
          >
            <ChampagneBokehCanvas />

            {/* Subtle Dappled Leaf Shadow on Right (Desktop only for mobile perf) */}
            <div
              className="hidden md:block fixed inset-y-0 right-0 w-1/3 pointer-events-none opacity-15"
              style={{
                background:
                  'radial-gradient(ellipse at 70% 30%, #4A2E1B 0%, transparent 55%), radial-gradient(ellipse at 85% 65%, #4A2E1B 0%, transparent 50%)',
                filter: 'blur(36px)',
              }}
            />

            {/* Floating Frosted Glass Stage Frame */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-full max-w-2xl rounded-[2rem] p-6 sm:p-12 border md:backdrop-blur-xl shadow-[0_32px_90px_rgba(58,38,24,0.28)]"
              style={{
                background: isMobile
                  ? 'linear-gradient(145deg, rgba(255, 250, 242, 0.94), rgba(235, 224, 206, 0.90))'
                  : 'linear-gradient(145deg, rgba(255, 250, 242, 0.55), rgba(235, 224, 206, 0.38))',
                borderColor: 'rgba(255, 255, 255, 0.72)',
              }}
            >
              {/* Language Toggle Pill */}
              <div className="flex justify-between items-center mb-6">
                <span className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#7A5C28]">
                  {invitation.male_name} &amp; {invitation.female_name}
                </span>
                <button
                  type="button"
                  onClick={() => setLang(l => (l === 'ta' ? 'en' : 'ta'))}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF6EE]/80 border border-[#D4AF37]/40 text-xs font-semibold text-[#4A2E1B] hover:bg-[#FAF6EE] transition-colors"
                >
                  <Globe className="w-3.5 h-3.5 text-[#B8860B]" />
                  {lang === 'ta' ? 'English' : 'தமிழ்'}
                </button>
              </div>

              {/* 3D Interactive Envelope */}
              <div
                onClick={handleOpenEnvelope}
                className="relative mx-auto w-full max-w-[460px] h-[300px] sm:h-[330px] cursor-pointer group"
                style={{ perspective: '1300px' }}
              >
                {/* Warm Golden Light Radiating from Inside Pocket */}
                <motion.div
                  initial={{ opacity: 0, scaleY: 0.4 }}
                  animate={isOpening ? { opacity: 1, scaleY: 1.25 } : { opacity: 0, scaleY: 0.4 }}
                  transition={{ duration: 0.8 }}
                  className="absolute inset-x-8 -top-12 h-48 rounded-full blur-2xl pointer-events-none z-10"
                  style={{ background: 'radial-gradient(circle, rgba(252,235,167,0.95), rgba(212,175,55,0.4), transparent 70%)' }}
                />

                {/* Rising Inner Invitation Card */}
                <motion.div
                  initial={{ y: 12, opacity: 0 }}
                  animate={isOpening ? { y: -72, opacity: 1 } : { y: 12, opacity: 0 }}
                  transition={{ duration: 0.9, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-x-6 top-6 bottom-6 rounded-xl bg-[#FAF6EE] border-2 border-[#D4AF37] shadow-2xl z-10 flex flex-col items-center justify-center p-4 text-center"
                >
                  <p className="font-serif text-sm sm:text-base font-bold text-[#7A5C28]">
                    {lang === 'ta' ? 'திருமணப் பத்திரிக்கை' : 'Wedding Invitation'}
                  </p>
                  <p className="font-royal text-xl sm:text-2xl font-bold text-[#3A2618] mt-1">
                    {invitation.male_name} &amp; {invitation.female_name}
                  </p>
                </motion.div>

                {/* Envelope Main Back Body */}
                <div
                  className="absolute inset-0 rounded-2xl border border-[#D4AF37]/45 shadow-[0_24px_50px_rgba(58,38,24,0.3)] overflow-hidden"
                  style={{
                    background: 'linear-gradient(145deg, #FAF6EE 0%, #ECE1CF 100%)',
                  }}
                >
                  {/* Embossed Corner Filigrees */}
                  <GoldFiligreeCorner className="w-16 h-16 sm:w-20 sm:h-20 absolute top-1 left-1 opacity-90" />
                  <GoldFiligreeCorner className="w-16 h-16 sm:w-20 sm:h-20 absolute top-1 right-1 opacity-90" flipX />
                  <GoldFiligreeCorner className="w-16 h-16 sm:w-20 sm:h-20 absolute bottom-1 left-1 opacity-90" flipY />
                  <GoldFiligreeCorner className="w-16 h-16 sm:w-20 sm:h-20 absolute bottom-1 right-1 opacity-90" flipX flipY />
                </div>

                {/* Bottom Triangular Pocket Overlay */}
                <div
                  className="absolute inset-0 rounded-2xl pointer-events-none z-20"
                  style={{
                    background: 'linear-gradient(180deg, rgba(245,239,230,0) 40%, rgba(235,224,205,0.96) 41%)',
                    clipPath: 'polygon(0 28%, 50% 62%, 100% 28%, 100% 100%, 0 100%)',
                    boxShadow: 'inset 0 2px 12px rgba(122,92,40,0.2)',
                  }}
                />

                {/* Hinged 3D Top Flap */}
                <motion.div
                  initial={{ rotateX: 0 }}
                  animate={isOpening ? { rotateX: 175 } : { rotateX: 0 }}
                  transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    transformOrigin: 'top center',
                    transformStyle: 'preserve-3d',
                    clipPath: 'polygon(0 0, 100% 0, 50% 62%)',
                    background: 'linear-gradient(180deg, #FDF9F2 0%, #E7D9C3 100%)',
                  }}
                  className="absolute inset-0 rounded-t-2xl z-30 border-t border-[#D4AF37]/50 shadow-lg"
                >
                  <div
                    className="w-full h-full"
                    style={{
                      borderBottom: '2px solid #D4AF37',
                    }}
                  />
                </motion.div>

                {/* Embossed Gold Wax Seal Button (Centered in static wrapper so Framer scale never overrides translate) */}
                <div className="absolute left-1/2 top-[60%] -translate-x-1/2 -translate-y-1/2 z-40">
                  <motion.button
                    type="button"
                    onClick={handleOpenEnvelope}
                    animate={
                      isOpening
                        ? { scale: 0, opacity: 0, rotate: 25 }
                        : { scale: [1, 1.06, 1] }
                    }
                    transition={
                      isOpening ? { duration: 0.35 } : { duration: 2.4, repeat: Infinity, ease: 'easeInOut' }
                    }
                    className="block focus:outline-none"
                    aria-label="Open wedding invitation seal"
                  >
                    <GoldWaxSeal initials={initials.toUpperCase()} className="w-20 h-20 sm:w-24 sm:h-24 group-hover:scale-110 transition-transform" />
                  </motion.button>
                </div>
              </div>

              <div className="text-center mt-7 space-y-2">
                <motion.button
                  type="button"
                  onClick={handleOpenEnvelope}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  className="px-8 py-3 rounded-full text-sm font-semibold text-[#3A2618] shadow-[0_10px_24px_rgba(122,92,40,0.3)] border border-[#F6DF9A]"
                  style={{ background: 'linear-gradient(135deg, #F6DF9A 0%, #D4AF37 55%, #B8860B 100%)' }}
                >
                  {isOpening
                    ? lang === 'ta'
                      ? 'திரைப்படம் தொடங்குகிறது…'
                      : 'Starting Cinema Film…'
                    : lang === 'ta'
                    ? '✨ முத்திரையைத் தொட்டுத் திறக்கவும்'
                    : '✨ Tap Gold Seal to Open'}
                </motion.button>
                <p className="text-xs text-[#4A2E1B]/65 font-serif">
                  {formatDate(invitation.marriage_date)} · {invitation.place}
                </p>
                <p className="text-[11px] font-mono text-[#8A6728]/80">
                  {filmPreloaded
                    ? lang === 'ta'
                      ? '● முழுத்திரை திரைப்படம் தயாராக உள்ளது'
                      : '● Full-Screen Cinema Film Preloaded'
                    : lang === 'ta'
                    ? '○ காட்சிகள் தயாராகிறது…'
                    : '○ Preparing Full-Screen Cinema…'}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </div>
    );
  }

  // STAGE 2: FULL 3D ROYAL THEME-SYNCED DIORAMA & 2.5D PARALLAX WORLD (ACTS 3 – 8)
  const tokens3D = get3DThemeTokens(theme);

  return (
    <motion.div
      initial={
        isMobile
          ? { opacity: 0, y: 12 }
          : {
              opacity: 0,
              scale: 0.9,
              rotateY: -16,
              rotateX: 8,
              clipPath: 'polygon(0 0, 16% 0, 4% 100%, 0 100%)',
            }
      }
      animate={
        isMobile
          ? { opacity: 1, y: 0 }
          : {
              opacity: 1,
              scale: 1,
              rotateY: 0,
              rotateX: 0,
              clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)',
            }
      }
      transition={{ duration: isMobile ? 0.5 : 1.05, ease: [0.16, 1, 0.3, 1] }}
      className="min-h-screen relative overflow-x-hidden pb-4 sm:pb-6"
      style={
        isMobile
          ? { background: tokens3D.backdropGradient }
          : {
              background: tokens3D.backdropGradient,
              perspective: '1800px',
              transformOrigin: 'left center',
            }
      }
    >
      {renderTransitionPortalOverlay()}
      <style>{`:root { ${generateThemeCSS(theme)} }`}</style>
      <ScrollGoldenProgressBar primary={theme.primary} secondary={theme.secondary} />
      <Parallax25DBackdrop theme={theme} />
      <ChampagneBokehCanvas />

      {/* Audio Player */}
      {showAudioPlayer && parsedSong && (
        <div className="fixed bottom-4 right-4 z-[100] max-w-xs">
          <AudioPlayer
            song={parsedSong}
            wisherName={`${invitation.male_name} & ${invitation.female_name}`}
            theme={theme}
            isMarriage={true}
            noTimeLimit={true}
          />
        </div>
      )}

      {/* 3D Depth Lightbox */}
      <Lightbox3DModal
        items={lightboxItems}
        activeIndex={lightboxIndex}
        theme={theme}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />

      {/* Outer Frosted Studio Container (solid ivory opacity on mobile for zero scroll-blur jank) */}
      <div className="relative z-10 max-w-6xl mx-auto px-3 sm:px-6 pt-4 sm:pt-8">
        <div
          className="rounded-[2rem] border overflow-hidden md:backdrop-blur-xl"
          style={{
            background: isMobile
              ? 'linear-gradient(180deg, rgba(250, 246, 238, 0.97) 0%, rgba(235, 224, 206, 0.95) 100%)'
              : 'linear-gradient(180deg, rgba(250, 246, 238, 0.86) 0%, rgba(235, 224, 206, 0.74) 100%)',
            borderColor: tokens3D.borderAccent,
            boxShadow: isMobile
              ? '0 16px 36px rgba(58,38,24,0.18)'
              : `0 32px 90px rgba(58,38,24,0.26), 0 0 64px ${tokens3D.cardAuraGlow}`,
          }}
        >
          {/* TOP DEEP ESPRESSO NAVBAR (Act 3) */}
          <header className="bg-[#3A2618] text-[#FAF6EE] px-4 sm:px-7 py-3 flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#D4AF37]/50">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full border border-[#D4AF37] bg-[#4A2E1B] flex items-center justify-center font-royal text-xs font-bold text-[#F6DF9A]">
                {initials.toUpperCase()}
              </div>
              <span className="font-royal text-sm font-semibold tracking-wide text-[#FAF6EE]">
                {invitation.male_name} &amp; {invitation.female_name}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <nav className="hidden md:flex items-center gap-4 mr-2 text-[#FAF6EE]/80">
                <a href="#hero-diorama" className="hover:text-[#F6DF9A] transition-colors">
                  {lang === 'ta' ? 'முகப்பு' : 'Home'}
                </a>
                <a href="#couple-arch" className="hover:text-[#F6DF9A] transition-colors">
                  {lang === 'ta' ? 'தம்பதியர்' : 'Couple'}
                </a>
                <a href="#events-diorama" className="hover:text-[#F6DF9A] transition-colors">
                  {lang === 'ta' ? 'நிகழ்ச்சிகள்' : 'Events'}
                </a>
                <a href="#polaroid-gallery" className="hover:text-[#F6DF9A] transition-colors">
                  {lang === 'ta' ? 'புகைப்படங்கள்' : 'Gallery'}
                </a>
              </nav>

              <button
                type="button"
                onClick={() => setAutoTour(t => !t)}
                className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-[#FAF6EE] font-medium flex items-center gap-1.5 transition-colors"
                title="Toggle smooth scroll tour"
              >
                {autoTour ? <Pause className="w-3 h-3 text-[#F6DF9A]" /> : <Play className="w-3 h-3 text-[#F6DF9A]" />}
                <span>{autoTour ? (lang === 'ta' ? 'நிறுத்து' : 'Pause Tour') : lang === 'ta' ? 'சுற்றுலா' : 'Auto Tour'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
                    document.documentElement.requestFullscreen().catch(() => {});
                  }
                  setViewMode('cinema');
                }}
                className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-[#F6DF9A] font-medium flex items-center gap-1.5 transition-colors"
              >
                <Film className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{lang === 'ta' ? 'சினிமா வீடியோ' : 'Cinema Film'}</span>
              </button>

              <button
                type="button"
                onClick={() => setLang(l => (l === 'ta' ? 'en' : 'ta'))}
                className="px-3 py-1.5 rounded-full font-semibold text-[#3A2618]"
                style={{ background: 'linear-gradient(135deg, #F6DF9A 0%, #D4AF37 100%)' }}
              >
                {lang === 'ta' ? 'EN' : 'தமிழ்'}
              </button>
            </div>
          </header>

          {/* 2.5D Marigold Toran & Brass Bells Canopy */}
          <ToranGarland25D theme={theme} />

          {/* ACT 3: FLOATING SCULPTED OCTAGONAL HERO WELCOME DIORAMA */}
          <CinematicTransformSection
            id="hero-diorama"
            preset="unfold-pop"
            className="relative px-4 sm:px-10 pt-6 pb-14 text-center overflow-visible"
          >
            <SculptedOctagonalSlab3D variant="ivory" floralPreset="hero-banner" maxTilt={6} className="max-w-3xl mx-auto">
              <div className="relative z-10 space-y-3">
                <GoldCrownDivider className="w-44 h-9 mx-auto" />

                <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#3A2618] tracking-tight">
                  {lang === 'ta' ? 'திருமணப் பத்திரிக்கை' : 'Wedding Invitation'}
                </h1>

                <p className="font-serif text-base sm:text-xl text-[#7A5C28] font-medium">
                  {lang === 'ta' ? 'அன்புடன் அழைக்கிறோம்' : 'We Cordially Invite You'}
                </p>

                <div className="pt-1 pb-4">
                  <h2 className="font-royal text-3xl sm:text-5xl md:text-6xl font-bold text-[#3A2618] tracking-wide">
                    {invitation.male_name} <span className="text-[#B8860B]">&amp;</span> {invitation.female_name}
                  </h2>
                </div>

                {/* Elevated Pop-Up Octagonal-Style Couple Medallion Plaque */}
                <div className="pt-2" style={{ perspective: '900px' }}>
                  <Tilt3DCard
                    maxTilt={11}
                    glareColor="rgba(246, 223, 154, 0.45)"
                    className="max-w-md mx-auto p-5 sm:p-6 border border-[#D4AF37]/75 bg-gradient-to-b from-[#FFFDF9] to-[#EFE5D4] shadow-[0_22px_45px_rgba(58,38,24,0.25)]"
                    style={{
                      clipPath:
                        'polygon(16px 0%, calc(100% - 16px) 0%, 100% 16px, 100% calc(100% - 16px), calc(100% - 16px) 100%, 16px 100%, 0% calc(100% - 16px), 0% 16px)',
                    }}
                  >
                    <div style={{ transformStyle: 'preserve-3d' }} className="space-y-2">
                      <div
                        className="w-8 h-8 mx-auto rounded-full flex items-center justify-center shadow-md mb-1 border border-[#FFF4CA]"
                        style={{
                          transform: 'translateZ(26px)',
                          background: 'linear-gradient(135deg, #FCEBA7, #D4AF37, #9B7421)',
                        }}
                      >
                        <span className="text-[#4A2E1B] text-xs">♥</span>
                      </div>
                      <div className="font-royal text-lg sm:text-xl font-bold text-[#3A2618]" style={{ transform: 'translateZ(20px)' }}>
                        {invitation.male_name} &amp; {invitation.female_name}
                      </div>
                      <p className="text-xs sm:text-sm font-serif text-[#4A2E1B]/85" style={{ transform: 'translateZ(14px)' }}>
                        {lang === 'ta'
                          ? 'இரு மனங்கள் இணையும் இனிய நன்னாளில் உங்கள் நல்வரவை நாடுகிறோம்'
                          : 'Together with our families, celebrate our sacred union of love'}
                      </p>
                      <div className="text-xs font-mono text-[#7A5C28] pt-1 font-semibold">
                        {formatDate(invitation.marriage_date)} · {invitation.place}
                      </div>
                    </div>
                  </Tilt3DCard>
                </div>
              </div>
            </SculptedOctagonalSlab3D>
          </CinematicTransformSection>

          {/* ACT 4: HERO & HEROINE CINEMA 3D ARCH THEATRE + DATE & VENUE PLAQUE */}
          <CinematicTransformSection
            id="couple-arch"
            preset="gate-open"
            className="relative px-4 sm:px-10 pt-6 pb-8 sm:pt-8 sm:pb-10"
          >
            <div className="max-w-4xl mx-auto">
              <HeroHeroineTransformStage
                maleName={invitation.male_name}
                femaleName={invitation.female_name}
                maleImage={invitation.male_image}
                femaleImage={invitation.female_image}
                lang={lang}
                theme={theme}
                onInspectImage={inspectByUrl}
              />

              {/* Overlapping Ornate Ivory-and-Gold Cartouche Date/Venue Plaque */}
              <div className="relative z-30 -mt-7 sm:-mt-9 max-w-md mx-auto px-2">
                <div className="relative px-7 sm:px-10 py-5 sm:py-6 text-center drop-shadow-[0_18px_36px_rgba(58,38,24,0.28)]">
                  <svg
                    viewBox="0 0 420 120"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-0 w-full h-full"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient id="plaqueIvoryBg" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#FFFDF8" />
                        <stop offset="100%" stopColor="#EFE4D0" />
                      </linearGradient>
                      <linearGradient id="plaqueGoldTrim" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#FFF4CA" />
                        <stop offset="45%" stopColor="#D4AF37" />
                        <stop offset="100%" stopColor="#8A6728" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M 28 12 L 194 12 L 210 3 L 226 12 L 392 12 C 392 26, 404 34, 412 34 L 412 86 C 404 86, 392 94, 392 108 L 226 108 L 210 117 L 194 108 L 28 108 C 28 94, 16 86, 8 86 L 8 34 C 16 34, 28 26, 28 12 Z"
                      fill="url(#plaqueIvoryBg)"
                      stroke="url(#plaqueGoldTrim)"
                      strokeWidth="2"
                    />
                    <path
                      d="M 33 18 L 196 18 L 210 10 L 224 18 L 387 18 C 388 30, 397 38, 405 39 L 405 81 C 397 82, 388 90, 387 102 L 224 102 L 210 110 L 196 102 L 33 102 C 32 90, 23 82, 15 81 L 15 39 C 23 38, 32 30, 33 18 Z"
                      fill="none"
                      stroke="rgba(212, 175, 55, 0.45)"
                      strokeWidth="1"
                    />
                  </svg>

                  <div className="relative z-10">
                    <p className="font-serif text-base sm:text-xl font-bold text-[#3A2618]">
                      {lang === 'ta' ? 'நாள்: ' : 'Date: '}
                      {formatDate(invitation.marriage_date)}
                    </p>
                    <p className="font-serif text-sm sm:text-lg font-semibold text-[#4A2E1B] mt-0.5">
                      {lang === 'ta' ? 'இடம்: ' : 'Venue: '}
                      {invitation.place}
                    </p>
                    {invitation.additional_info && (
                      <p className="text-xs sm:text-sm italic text-[#7A5C28] mt-2 pt-1.5 border-t border-[#D4AF37]/30">
                        “{invitation.additional_info}”
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </CinematicTransformSection>

          {/* ACT 5: EVENT SCHEDULE (நிகழ்ச்சி நிரல்) WITH 3D DIORAMAS ON PEDESTALS */}
          <CinematicTransformSection
            id="events-diorama"
            preset="pedestal-flip"
            className="relative px-4 sm:px-10 py-12 sm:py-16"
          >
            {/* Side Gold Laurel Sprays */}
            <div className="hidden lg:block absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none opacity-85">
              <GoldLaurelBranch className="w-24 h-48" />
            </div>
            <div className="hidden lg:block absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none opacity-85">
              <GoldLaurelBranch className="w-24 h-48" mirror />
            </div>

            <div className="max-w-5xl mx-auto">
              <div className="text-center mb-10">
                <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#3A2618]">
                  {lang === 'ta' ? 'நிகழ்ச்சி நிரல்' : 'Wedding Celebrations'}
                </h2>
                <GoldCrownDivider className="w-40 h-8 mx-auto mt-1" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  {
                    title: lang === 'ta' ? 'வரவேற்பு' : 'Reception',
                    sub: lang === 'ta' ? 'மாலை வரவேற்பு & இசை' : 'Evening Welcome & Music',
                    diorama: <EventDioramaMandap />,
                  },
                  {
                    title: lang === 'ta' ? 'திருமணம்' : 'Muhurtham',
                    sub: lang === 'ta' ? 'மங்கல நாண் பூட்டும் சுபவேளை' : 'Sacred Vows & Rituals',
                    diorama: <EventDioramaHomam />,
                  },
                  {
                    title: lang === 'ta' ? 'விருந்து' : 'Royal Feast',
                    sub: lang === 'ta' ? 'அறுசுவை கல்யாண விருந்து' : 'Traditional Wedding Feast',
                    diorama: <EventDioramaFeast />,
                  },
                ].map((ev, idx) => (
                  <motion.div
                    key={ev.title}
                    initial={isMobile ? { opacity: 0, y: 18 } : { opacity: 0, rotateX: -32, y: 38, scale: 0.94 }}
                    whileInView={isMobile ? { opacity: 1, y: 0 } : { opacity: 1, rotateX: 0, y: 0, scale: 1 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: isMobile ? 0.45 : 0.72,
                      delay: isMobile ? idx * 0.08 : idx * 0.18,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    style={isMobile ? undefined : { transformPerspective: 1000 }}
                  >
                    <SculptedOctagonalSlab3D
                      variant="ivory"
                      compact
                      showFoliage={true}
                      floralPreset={`celebration-${idx}` as 'celebration-0' | 'celebration-1' | 'celebration-2'}
                      maxTilt={9}
                      className="text-center h-full"
                    >
                      <div className="space-y-2">
                        <h3 className="font-serif text-2xl font-bold text-[#3A2618]">{ev.title}</h3>
                        <p className="text-xs font-serif text-[#7A5C28]">{ev.sub}</p>
                        <div className="pt-2">{ev.diorama}</div>
                      </div>
                    </SculptedOctagonalSlab3D>
                  </motion.div>
                ))}
              </div>
            </div>
          </CinematicTransformSection>

          {/* ACT 6: 3D SPATIAL CINEMA COVER-FLOW & EXHIBITION STORY GALLERY */}
          {polaroidPhotos.length > 0 && (
            <CinematicTransformSection
              id="polaroid-gallery"
              preset="curtain-prism"
              className="relative px-4 sm:px-10 py-10 sm:py-14"
            >
              <CinemaStory3DShowcase
                photos={polaroidPhotos}
                maleName={invitation.male_name}
                femaleName={invitation.female_name}
                lang={lang}
                theme={theme}
                onInspectImage={inspectByUrl}
              />
            </CinematicTransformSection>
          )}

          {/* ACT 7: 3D ISOMETRIC MAP + GLASSMORPHIC RSVP + 3D FLIP-CLOCK */}
          <CinematicTransformSection
            id="rsvp-section"
            preset="hinge-split"
            className="relative px-4 sm:px-10 py-12 sm:py-16"
          >
            <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              {/* Left: 3D Isometric Cutaway Map Tile */}
              <div className="lg:col-span-6 space-y-4">
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#3A2618] text-center">
                  {lang === 'ta' ? 'இடம் மற்றும் வரைபடம்' : 'Venue & Map'}
                </h2>
                <IsometricMapTile
                  place={invitation.place}
                  mapVenue={invitation.map_venue}
                  buttonLabel={lang === 'ta' ? 'வரைபடம் பார்க்க' : 'Open Map'}
                  onJumpToRsvp={() => {
                    document.getElementById('rsvp-card')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                />
              </div>

              {/* Right: Frosted Glass RSVP Card + Floating Glass Spheres + Flip-Clock */}
              <div id="rsvp-card" className="lg:col-span-6 space-y-5 relative">
                {/* Decorative Floating 3D Glass Spheres */}
                <div
                  className="hidden sm:block absolute -top-5 -right-3 w-11 h-11 rounded-full pointer-events-none z-20"
                  style={{
                    background: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.9), rgba(255,255,255,0.15) 60%, rgba(212,175,55,0.2))',
                    border: '1px solid rgba(255,255,255,0.7)',
                    boxShadow: '0 8px 18px rgba(58,38,24,0.15)',
                  }}
                />
                <div
                  className="hidden sm:block absolute top-28 -left-5 w-8 h-8 rounded-full pointer-events-none z-20"
                  style={{
                    background: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.9), rgba(255,255,255,0.15))',
                    border: '1px solid rgba(255,255,255,0.7)',
                    boxShadow: '0 6px 14px rgba(58,38,24,0.14)',
                  }}
                />

                {/* Glass RSVP Form */}
                <motion.div
                  initial={isMobile ? { opacity: 0, y: 18 } : { opacity: 0, x: 48, rotateY: 16 }}
                  whileInView={isMobile ? { opacity: 1, y: 0 } : { opacity: 1, x: 0, rotateY: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: isMobile ? 0.45 : 0.8, delay: isMobile ? 0 : 0.14, ease: [0.22, 1, 0.36, 1] }}
                  className="rounded-3xl p-6 sm:p-7 border md:backdrop-blur-xl shadow-[0_18px_45px_rgba(58,38,24,0.18)]"
                  style={{
                    background: isMobile
                      ? 'linear-gradient(145deg, rgba(255, 252, 246, 0.96), rgba(235, 224, 205, 0.92))'
                      : 'linear-gradient(145deg, rgba(255, 252, 246, 0.72), rgba(235, 224, 205, 0.5))',
                    borderColor: tokens3D.borderAccent,
                    transformPerspective: isMobile ? undefined : 1100,
                  }}
                >
                  <h3 className="font-royal text-2xl font-bold text-[#3A2618] text-center mb-5 tracking-wider">
                    RSVP
                  </h3>

                  {!rsvpSubmitted ? (
                    <form onSubmit={handleRsvpSubmit} className="space-y-4">
                      <div>
                        <label className="block text-xs font-serif font-semibold text-[#4A2E1B] mb-1">
                          {lang === 'ta' ? 'பெயர்' : 'Your Name'}
                        </label>
                        <input
                          type="text"
                          value={rsvpName}
                          onChange={e => setRsvpName(e.target.value)}
                          placeholder={lang === 'ta' ? 'உங்கள் பெயர்' : 'Enter your full name'}
                          className="w-full px-4 py-2.5 rounded-full border border-[#D4AF37]/45 bg-[#FAF6EE]/90 text-[#3A2618] placeholder-[#7A5C28]/50 text-sm focus:outline-none focus:border-[#B8860B]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-serif font-semibold text-[#4A2E1B] mb-1">
                          {lang === 'ta' ? 'விருந்தினர்கள் எண்ணிக்கை' : 'Number of Guests'}
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={20}
                          value={rsvpGuests}
                          onChange={e => setRsvpGuests(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-full border border-[#D4AF37]/45 bg-[#FAF6EE]/90 text-[#3A2618] text-sm focus:outline-none focus:border-[#B8860B]"
                        />
                      </div>

                      <motion.button
                        type="submit"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="w-full py-3 rounded-full text-sm font-semibold text-[#3A2618] shadow-md border border-[#F6DF9A]"
                        style={{
                          background: 'linear-gradient(135deg, #F6DF9A 0%, #D4AF37 60%, #B8860B 100%)',
                        }}
                      >
                        {lang === 'ta' ? 'சமர்ப்பிக்க' : 'Confirm Attendance'}
                      </motion.button>
                    </form>
                  ) : (
                    <div className="text-center py-4 space-y-2">
                      <div className="text-3xl">🎉</div>
                      <p className="font-serif font-bold text-lg text-[#3A2618]">
                        {lang === 'ta' ? `நன்றி ${rsvpName}!` : `See you there, ${rsvpName}!`}
                      </p>
                      <p className="text-xs text-[#7A5C28]">
                        {lang === 'ta'
                          ? `${rsvpGuests} விருந்தினர்(கள்) உறுதி செய்யப்பட்டது`
                          : `Confirmed for ${rsvpGuests} guest(s)`}
                      </p>
                    </div>
                  )}
                </motion.div>

                {/* Mechanical 3D Flip-Clock Countdown */}
                <motion.div
                  initial={{ opacity: 0, y: 28, rotateX: 22 }}
                  whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.78, delay: 0.26, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformPerspective: 1000 }}
                >
                  <FlipClockCountdown targetDate={invitation.marriage_date} isTamil={lang === 'ta'} />
                </motion.div>
              </div>
            </div>
          </CinematicTransformSection>

          {/* ACT 8: FLOATING SCULPTED OCTAGONAL BURGUNDY ROYAL CLOSING PLAQUE */}
          <CinematicTransformSection
            preset="imperial-seal"
            className="relative px-4 sm:px-10 pt-8 pb-6 sm:pb-8 overflow-visible"
          >
            <div className="relative max-w-xl mx-auto text-center">
              <SculptedOctagonalSlab3D variant="burgundy" floralPreset="closing-seal" maxTilt={8}>
                <div className="relative z-10 space-y-4">
                  <Sparkles className="w-6 h-6 text-[#F6DF9A] mx-auto" />
                  <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#FCEBA7] leading-snug">
                    {lang === 'ta'
                      ? 'உங்கள் நல்வரவை எதிர்நோக்கும்...'
                      : 'Looking Forward to Welcoming You...'}
                  </h2>
                  <p className="font-royal text-base sm:text-xl text-[#FAF6EE]/90 tracking-wide">
                    {invitation.male_name} &amp; {invitation.female_name}
                  </p>
                </div>
              </SculptedOctagonalSlab3D>

              {/* Glowing Brushed-Gold Share Wishes CTA */}
              <div className="relative z-30 -mt-4 flex flex-col items-center gap-4">
                <motion.button
                  type="button"
                  onClick={handleShareWishes}
                  whileHover={{ scale: 1.06, boxShadow: '0 0 36px rgba(246, 223, 154, 0.8)' }}
                  whileTap={{ scale: 0.96 }}
                  className="px-8 py-3.5 rounded-full text-sm sm:text-base font-bold text-[#3A2618] shadow-[0_14px_30px_rgba(58,38,24,0.38)] border-2 border-[#FFF4CA] flex items-center gap-2"
                  style={{
                    background: 'linear-gradient(135deg, #FFF4CA 0%, #F6DF9A 35%, #D4AF37 75%, #B8860B 100%)',
                  }}
                >
                  <Share2 className="w-4 h-4" />
                  <span>{lang === 'ta' ? 'வாழ்த்துகளைப் பகிர்க' : 'Share Wishes'}</span>
                </motion.button>

                <button
                  type="button"
                  onClick={() => window.open('/tools/marriage-invitation', '_blank')}
                  className="text-xs font-serif text-[#4A2E1B]/75 hover:text-[#3A2618] underline underline-offset-4 transition-colors"
                >
                  {lang === 'ta' ? 'உங்கள் திருமண அழைப்பிதழை உருவாக்க' : 'Create your own 3D invitation'}
                </button>
              </div>
            </div>

            <AdsterraSocialBanner compact />
          </CinematicTransformSection>
        </div>
      </div>
    </motion.div>
  );
};

export default MarriageInvitationDisplay;
