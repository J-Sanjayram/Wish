import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useStudio } from '../context/StudioContext';

const AnimatedBackground: React.FC = () => {
  const { vibe } = useStudio();
  const [pointer, setPointer] = useState({ x: 50, y: 30 });

  useEffect(() => {
    let rafId = 0;
    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const x = (e.clientX / window.innerWidth) * 100;
        const y = (e.clientY / window.innerHeight) * 100;
        setPointer({ x, y });
      });
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, []);

  return (
    <div
      className={`fixed inset-0 bg-gradient-to-br ${vibe.gradientClass} overflow-hidden pointer-events-none select-none z-0 transition-colors duration-700`}
      aria-hidden="true"
    >
      {/* Subtle Architectural Grid + Grain */}
      <div className="absolute inset-0 studio-grid-bg opacity-70" />
      <div className="absolute inset-0 studio-noise opacity-35" />

      {/* Interactive Cursor Spotlight */}
      <div
        className="hidden md:block absolute inset-0 transition-opacity duration-500"
        style={{
          background: `radial-gradient(620px circle at ${pointer.x}% ${pointer.y}%, ${vibe.spotlightColor}, transparent 65%)`,
        }}
      />

      {/* Ambient Floating Aurora Orbs */}
      <motion.div
        className={`absolute -top-32 -left-24 w-[32rem] h-[32rem] rounded-full blur-[120px] ${vibe.orb1}`}
        animate={{
          x: [0, 60, -20, 0],
          y: [0, 40, 20, 0],
          scale: [1, 1.1, 0.96, 1],
        }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className={`absolute top-1/3 -right-32 w-[30rem] h-[30rem] rounded-full blur-[130px] ${vibe.orb2}`}
        animate={{
          x: [0, -50, 20, 0],
          y: [0, -40, 30, 0],
          scale: [1, 0.94, 1.08, 1],
        }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className={`absolute -bottom-40 left-1/3 w-[34rem] h-[34rem] rounded-full blur-[140px] ${vibe.orb3}`}
        animate={{
          x: [0, 40, -30, 0],
          y: [0, -35, 15, 0],
        }}
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Top Subtle Horizon Glow */}
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
    </div>
  );
};

export default AnimatedBackground;
