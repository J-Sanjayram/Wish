import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Music, Shield, Image as ImageIcon } from 'lucide-react';
import AdsterraDisplayBanner from './AdsterraDisplayBanner';
import { useStudio } from '../context/StudioContext';

const Header: React.FC = () => {
  const { vibe } = useStudio();

  return (
    <div className="text-left space-y-6">
      <motion.div
        className="space-y-4"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-medium ${vibe.badgeClass}`}>
          <Sparkles className="w-3.5 h-3.5" />
          <span>Interactive Birthday Studio</span>
        </div>

        <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight tracking-tight">
          Craft a Wish That{' '}
          <span className={`bg-gradient-to-r ${vibe.swatch} bg-clip-text text-transparent`}>
            Unfolds Like Magic
          </span>
        </h1>

        <p className="text-white/70 text-base leading-relaxed max-w-md">
          Pair a cropped portrait, your favorite photo memories, and a timed song clip into an animated celebration link.
        </p>
      </motion.div>

      <div className="grid grid-cols-2 gap-3 max-w-md">
        {[
          { icon: <Sparkles className="w-4 h-4 text-pink-300" />, title: 'Confetti Reveal', desc: 'Interactive tap-to-unfold' },
          { icon: <Music className="w-4 h-4 text-violet-300" />, title: 'Soundtrack', desc: 'Custom start time clip' },
          { icon: <ImageIcon className="w-4 h-4 text-sky-300" />, title: 'Story Carousel', desc: 'Up to 5 memory photos' },
          { icon: <Shield className="w-4 h-4 text-emerald-300" />, title: '24h Ephemeral', desc: 'Auto-deleted after 24 hrs' },
        ].map(card => (
          <div key={card.title} className="studio-glass rounded-2xl p-3.5 border border-white/10">
            <div className="mb-2">{card.icon}</div>
            <h3 className="text-white font-semibold text-xs sm:text-sm">{card.title}</h3>
            <p className="text-white/55 text-[11px] mt-0.5">{card.desc}</p>
          </div>
        ))}
      </div>

      <AdsterraDisplayBanner />
    </div>
  );
};

export default Header;
