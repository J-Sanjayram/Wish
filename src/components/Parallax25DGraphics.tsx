import React, { useEffect, useRef } from 'react';
import { motion, useScroll, useTransform, useSpring, useMotionValue } from 'framer-motion';
import { ColorTheme } from '../utils/colorTheme';
import { useIsMobile } from '../utils/useIsMobile';

export interface Theme3DTokens {
  backdropGradient: string;
  cardAuraGlow: string;
  closingPlaqueGradient: string;
  borderAccent: string;
  isRoyalGold: boolean;
}

export const get3DThemeTokens = (_theme?: ColorTheme): Theme3DTokens => ({
  isRoyalGold: true,
  backdropGradient:
    'radial-gradient(circle at 14% 16%, #FAF6EE 0%, #EFE7DA 42%, #D4C4AC 100%)',
  cardAuraGlow: 'rgba(212, 175, 55, 0.25)',
  closingPlaqueGradient: 'linear-gradient(145deg, #4A1929 0%, #3D1622 55%, #270C15 100%)',
  borderAccent: '#D4AF37',
});

// Architectural Luxury Gold Filigree & Crystal Chandelier Valance (Replaces flat garland)
export const ToranGarland25D: React.FC<{ theme: ColorTheme }> = ({ theme }) => (
  <svg
    viewBox="0 0 1200 76"
    preserveAspectRatio="none"
    className="w-full h-10 sm:h-14 pointer-events-none select-none opacity-85"
    style={{ filter: 'drop-shadow(0 6px 14px rgba(58, 38, 24, 0.18))' }}
  >
    <defs>
      <linearGradient id="toranFineGold" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.25" />
        <stop offset="25%" stopColor="#FCEBA7" />
        <stop offset="50%" stopColor="#D4AF37" />
        <stop offset="75%" stopColor="#FCEBA7" />
        <stop offset="100%" stopColor="#D4AF37" stopOpacity="0.25" />
      </linearGradient>
    </defs>
    {[0, 240, 480, 720, 960].map((x, idx) => (
      <g key={x}>
        <path
          d={`M${x} 0 Q${x + 120} 44 ${x + 240} 0`}
          fill="none"
          stroke="url(#toranFineGold)"
          strokeWidth="1.25"
        />
        <path
          d={`M${x + 24} 0 Q${x + 120} 32 ${x + 216} 0`}
          fill="none"
          stroke="url(#toranFineGold)"
          strokeWidth="0.65"
          opacity="0.65"
        />
        {/* Faceted Hanging Crystal Prism Drop */}
        <motion.g
          animate={{ rotate: [-2.5, 2.5, -2.5] }}
          transition={{ duration: 4.2 + idx * 0.4, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: `${x + 120}px 22px` }}
        >
          <line x1={x + 120} y1="22" x2={x + 120} y2="42" stroke="#D4AF37" strokeWidth="0.9" />
          <polygon
            points={`${x + 120},42 ${x + 125},52 ${x + 120},62 ${x + 115},52`}
            fill="#FFF7D6"
            stroke="#D4AF37"
            strokeWidth="0.8"
            opacity="0.92"
          />
        </motion.g>
      </g>
    ))}
  </svg>
);

// Minimal Architectural Brass Beacon Accent
export const FloatingBrassDiya25D: React.FC<{ className?: string }> = ({ className = 'w-12 h-12' }) => (
  <div className={`relative flex items-center justify-center ${className}`}>
    <motion.div
      animate={{ scale: [1, 1.25, 1], opacity: [0.45, 0.75, 0.45] }}
      transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
      className="w-8 h-8 rounded-full blur-md"
      style={{ background: 'radial-gradient(circle, #FFF3B0, #D4AF37 55%, transparent 75%)' }}
    />
    <span className="absolute w-2 h-2 rotate-45 bg-[#FFF7D6] shadow-[0_0_12px_#FCEBA7]" />
  </div>
);

interface Particle3D {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  size: number;
  alpha: number;
  isStar: boolean;
  tint: 'gold' | 'theme' | 'ivory';
}

// 60fps Interactive 3D Depth Field with Mobile Lightweight 30fps Path
const Cinema3DParticleField: React.FC<{ theme: ColorTheme; isMobile: boolean }> = ({
  theme,
  isMobile,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const resize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize);

    const COUNT = isMobile ? 16 : 85;
    const focalLength = 420;
    const particles: Particle3D[] = Array.from({ length: COUNT }, (_, i) => ({
      x: (Math.random() - 0.5) * width * 1.8,
      y: (Math.random() - 0.5) * height * 1.8,
      z: Math.random() * 800 + 80,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -0.18 - Math.random() * 0.3,
      vz: -0.35 - Math.random() * 0.4,
      size: Math.random() * 2.8 + 1.2,
      alpha: Math.random() * 0.55 + 0.25,
      isStar: !isMobile && i % 5 === 0,
      tint: i % 3 === 0 ? 'theme' : i % 2 === 0 ? 'gold' : 'ivory',
    }));

    let mouseNX = 0;
    let mouseNY = 0;
    const onMove = (e: MouseEvent) => {
      mouseNX = (e.clientX / width - 0.5) * 80;
      mouseNY = (e.clientY / height - 0.5) * 55;
    };
    if (!isMobile) {
      window.addEventListener('mousemove', onMove, { passive: true });
    }

    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;
    let lastFrameTime = 0;

    let rafId = 0;
    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      if (isMobile && now - lastFrameTime < 33) return;
      lastFrameTime = now;

      const currentScroll = window.scrollY;
      const delta = currentScroll - lastScrollY;
      lastScrollY = currentScroll;
      scrollVelocity = isMobile ? 0 : scrollVelocity * 0.85 + delta * 0.28;

      ctx.clearRect(0, 0, width, height);
      const cx = width / 2 - mouseNX;
      const cy = height / 2 - mouseNY;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy - scrollVelocity * 0.08;
        p.z += p.vz - Math.abs(scrollVelocity) * 0.35;

        if (p.z < 50) {
          p.z = 880;
          p.x = (Math.random() - 0.5) * width * 1.8;
          p.y = (Math.random() - 0.5) * height * 1.8;
        }
        if (p.y < -height) p.y = height;
        if (p.y > height) p.y = -height;

        const scale = focalLength / p.z;
        const sx = cx + p.x * scale;
        const sy = cy + p.y * scale;
        if (sx < -40 || sx > width + 40 || sy < -40 || sy > height + 40) continue;

        const depthFade = Math.min(1, Math.max(0.08, 1 - p.z / 900));
        const r = p.size * scale;

        ctx.save();
        ctx.globalAlpha = p.alpha * depthFade;

        const fill =
          p.tint === 'theme'
            ? '#D4AF37'
            : p.tint === 'gold'
              ? '#FCEBA7'
              : '#FFFDF5';

        if (p.isStar && r > 1.8) {
          // Precision 4-Point Specular Star Glint (desktop only)
          ctx.translate(sx, sy);
          ctx.fillStyle = fill;
          ctx.shadowColor = fill;
          ctx.shadowBlur = 10;
          const arm = r * 2.8;
          const waist = r * 0.42;
          ctx.beginPath();
          ctx.moveTo(0, -arm);
          ctx.quadraticCurveTo(waist, -waist, arm, 0);
          ctx.quadraticCurveTo(waist, waist, 0, arm);
          ctx.quadraticCurveTo(-waist, waist, -arm, 0);
          ctx.quadraticCurveTo(-waist, -waist, 0, -arm);
          ctx.closePath();
          ctx.fill();
        } else if (isMobile) {
          ctx.fillStyle = fill;
          ctx.beginPath();
          ctx.arc(sx, sy, Math.max(1.2, r * 1.35), 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Soft 3D Bokeh Ember Sphere
          const grad = ctx.createRadialGradient(sx, sy, 0, sx, sy, r * 2.2);
          grad.addColorStop(0, fill);
          grad.addColorStop(0.55, fill);
          grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(sx, sy, r * 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      if (!isMobile) {
        window.removeEventListener('mousemove', onMove);
      }
    };
  }, [theme.primary, isMobile]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      aria-hidden="true"
    />
  );
};

// Multi-Plane 3D Spatial Atmosphere (Particle Engine + Celestial Astrolabe + Volumetric Light Beams)
export const Parallax25DBackdrop: React.FC<{ theme: ColorTheme }> = ({ theme }) => {
  const isMobile = useIsMobile();
  const { scrollY } = useScroll();
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothMX = useSpring(mouseX, { stiffness: 75, damping: 24 });
  const smoothMY = useSpring(mouseY, { stiffness: 75, damping: 24 });

  const farScrollY = useTransform(scrollY, [0, 3200], [0, -160]);
  const midScrollY = useTransform(scrollY, [0, 3200], [0, -340]);
  const astrolabeSpin = useTransform(scrollY, [0, 3200], [0, 120]);

  const farPX = useTransform(smoothMX, [-1, 1], [-14, 14]);
  const midPX = useTransform(smoothMX, [-1, 1], [-26, 26]);
  const midPY = useTransform(smoothMY, [-1, 1], [-18, 18]);

  useEffect(() => {
    if (isMobile) return;
    const onMove = (e: MouseEvent) => {
      mouseX.set((e.clientX / window.innerWidth) * 2 - 1);
      mouseY.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [mouseX, mouseY, isMobile]);

  return (
    <>
      <Cinema3DParticleField theme={theme} isMobile={isMobile} />

      {!isMobile && (
        <div
          className="fixed inset-0 pointer-events-none overflow-hidden z-0 select-none"
          aria-hidden="true"
        >
          {/* PLANE Z-0: Far Architectural Celestial Astrolabe in True 3D Perspective */}
          <motion.div
            style={{ y: farScrollY, x: farPX }}
            className="absolute inset-0 flex items-start justify-center opacity-25"
          >
            <motion.div
              style={{
                rotateZ: astrolabeSpin,
                transform: 'perspective(1100px) rotateX(66deg)',
              }}
              className="mt-12 w-[560px] h-[560px] sm:w-[820px] sm:h-[820px]"
            >
              <svg viewBox="0 0 200 200" className="w-full h-full">
                <circle cx="100" cy="100" r="94" fill="none" stroke="#D4AF37" strokeWidth="0.45" strokeDasharray="2 5" />
                <circle cx="100" cy="100" r="78" fill="none" stroke="#B8860B" strokeWidth="0.55" />
                <circle cx="100" cy="100" r="58" fill="none" stroke="#D4AF37" strokeWidth="0.45" strokeDasharray="1 4" />
                {[0, 30, 60, 90, 120, 150].map(deg => (
                  <ellipse
                    key={deg}
                    cx="100"
                    cy="100"
                    rx="88"
                    ry="22"
                    fill="none"
                    stroke="#B8860B"
                    strokeWidth="0.35"
                    transform={`rotate(${deg} 100 100)`}
                  />
                ))}
              </svg>
            </motion.div>
          </motion.div>

          {/* PLANE Z-1: Mid-Depth Volumetric Cinema Spotlight Shafts & Optical Glass Prisms */}
          <motion.div style={{ y: midScrollY, x: midPX, translateY: midPY }} className="absolute inset-0">
            <div
              className="absolute -top-32 left-[18%] w-80 h-[130vh] -rotate-12 opacity-20 blur-3xl"
              style={{ background: 'linear-gradient(180deg, #FFF7D6, rgba(212, 175, 55, 0.25), transparent)' }}
            />
            <div
              className="absolute -top-32 right-[18%] w-72 h-[130vh] rotate-12 opacity-15 blur-3xl"
              style={{ background: 'linear-gradient(180deg, #FCEBA7, rgba(212, 175, 55, 0.2), transparent)' }}
            />

            {/* Floating Beveled Frosted Glass Orbs in Depth */}
            <div
              className="hidden md:block absolute top-[40vh] right-[6vw] w-14 h-14 rounded-full opacity-60 backdrop-blur-sm"
              style={{
                background: 'radial-gradient(circle at 28% 28%, rgba(255,255,255,0.9), rgba(212, 175, 55, 0.22) 65%, transparent)',
                border: '1px solid rgba(255,255,255,0.6)',
                boxShadow: '0 14px 28px rgba(58,38,24,0.12)',
              }}
            />
          </motion.div>
        </div>
      )}
    </>
  );
};

// Sequential Per-Section Distinct 3D Cinema Reveal Wrapper
export type TransformPreset =
  | 'unfold-pop'
  | 'gate-open'
  | 'pedestal-flip'
  | 'curtain-prism'
  | 'hinge-split'
  | 'imperial-seal';

interface CinematicTransformSectionProps {
  id?: string;
  preset: TransformPreset;
  className?: string;
  children: React.ReactNode;
}

const PRESET_VARIANTS: Record<
  TransformPreset,
  { initial: Record<string, any>; animate: Record<string, any>; transition: Record<string, any> }
> = {
  'unfold-pop': {
    initial: { opacity: 0, rotateX: 28, scale: 0.9, y: 46, clipPath: 'inset(8% 4% 8% 4% round 28px)' },
    animate: { opacity: 1, rotateX: 0, scale: 1, y: 0, clipPath: 'inset(0% 0% 0% 0% round 0px)' },
    transition: { duration: 1.0, ease: [0.16, 1, 0.3, 1] },
  },
  'gate-open': {
    initial: { opacity: 0, rotateY: -14, scale: 0.92, y: 42, clipPath: 'inset(0% 14% 0% 14% round 28px)' },
    animate: { opacity: 1, rotateY: 0, scale: 1, y: 0, clipPath: 'inset(0% 0% 0% 0% round 0px)' },
    transition: { duration: 1.05, delay: 0.08, ease: [0.16, 1, 0.3, 1] },
  },
  'pedestal-flip': {
    initial: { opacity: 0, rotateX: -22, scale: 0.91, y: 50 },
    animate: { opacity: 1, rotateX: 0, scale: 1, y: 0 },
    transition: { duration: 0.95, delay: 0.08, ease: [0.16, 1, 0.3, 1] },
  },
  'curtain-prism': {
    initial: { opacity: 0, rotateY: 14, scale: 0.92, y: 44, clipPath: 'inset(6% 0% 6% 0% round 24px)' },
    animate: { opacity: 1, rotateY: 0, scale: 1, y: 0, clipPath: 'inset(0% 0% 0% 0% round 0px)' },
    transition: { duration: 1.0, delay: 0.08, ease: [0.16, 1, 0.3, 1] },
  },
  'hinge-split': {
    initial: { opacity: 0, rotateX: 18, scale: 0.91, y: 48 },
    animate: { opacity: 1, rotateX: 0, scale: 1, y: 0 },
    transition: { duration: 0.95, delay: 0.08, ease: [0.16, 1, 0.3, 1] },
  },
  'imperial-seal': {
    initial: { opacity: 0, scale: 0.84, rotateX: -18, y: 42 },
    animate: { opacity: 1, scale: 1, rotateX: 0, y: 0 },
    transition: { duration: 1.05, delay: 0.08, ease: [0.16, 1, 0.3, 1] },
  },
};

export const CinematicTransformSection: React.FC<CinematicTransformSectionProps> = ({
  id,
  preset,
  className = '',
  children,
}) => {
  const isMobile = useIsMobile();
  const cfg = PRESET_VARIANTS[preset];

  if (isMobile) {
    return (
      <div id={id} className="relative">
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className={className}
        >
          {children}
        </motion.section>
      </div>
    );
  }

  return (
    <div id={id} style={{ perspective: '1650px' }} className="relative">
      <motion.section
        initial={cfg.initial}
        whileInView={cfg.animate}
        viewport={{ once: true, amount: 0.14 }}
        transition={cfg.transition}
        style={{ transformStyle: 'preserve-3d' }}
        className={className}
      >
        {children}
      </motion.section>
    </div>
  );
};
