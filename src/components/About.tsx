import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Camera, Music, Shield, Lock, Zap } from 'lucide-react';
import { useStudio } from '../context/StudioContext';

const About: React.FC = () => {
  const { vibe } = useStudio();

  return (
    <motion.div
      className="studio-glass rounded-3xl p-7 sm:p-11 border border-white/15 space-y-10"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-medium ${vibe.badgeClass}`}>
          <Sparkles className="w-3.5 h-3.5" /> Our Mission
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-bold text-white tracking-tight">
          Built for Meaningful Moments
        </h1>
        <p className="text-white/65 text-base leading-relaxed">
          Unfoldly turns personal photos, favorite songs, and heartfelt notes into joyful digital experiences — with
          zero sign-ups and true privacy by design.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[
          {
            icon: <Sparkles className="w-6 h-6 text-pink-300" />,
            title: 'Bespoke Reveals',
            desc: 'Interactive unfolding cards with confetti physics, color themes, and timed soundtracks.',
          },
          {
            icon: <Camera className="w-6 h-6 text-sky-300" />,
            title: 'On-Device Image Tools',
            desc: 'Resize, compress, filter, and remove backgrounds right inside your browser with zero server uploads.',
          },
          {
            icon: <Music className="w-6 h-6 text-violet-300" />,
            title: 'Music & Instant Sharing',
            desc: 'Pair clips from your favorite tracks and share a single private link in seconds.',
          },
        ].map(card => (
          <div key={card.title} className="p-6 rounded-2xl bg-white/[0.04] border border-white/10 space-y-3">
            <div className="w-11 h-11 rounded-xl bg-white/10 flex items-center justify-center">{card.icon}</div>
            <h3 className="font-display text-lg font-bold text-white">{card.title}</h3>
            <p className="text-white/60 text-sm leading-relaxed">{card.desc}</p>
          </div>
        ))}
      </div>

      <div className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-400/25 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="flex items-start gap-3">
          <Lock className="w-5 h-5 text-emerald-300 mt-0.5 flex-shrink-0" />
          <div>
            <div className="text-sm font-semibold text-white">Local-First Media</div>
            <p className="text-xs text-white/60 mt-0.5">Photo Resizer &amp; AI Cutout stay 100% on your device.</p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <Shield className="w-5 h-5 text-emerald-300 mt-0.5 flex-shrink-0" />
          <div>
            <div className="text-sm font-semibold text-white">24h Auto-Cleanup</div>
            <p className="text-xs text-white/60 mt-0.5">Wishes expire cleanly after 24 hours.</p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <Zap className="w-5 h-5 text-emerald-300 mt-0.5 flex-shrink-0" />
          <div>
            <div className="text-sm font-semibold text-white">Always Free</div>
            <p className="text-xs text-white/60 mt-0.5">No subscriptions, accounts, or watermarks.</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default About;
