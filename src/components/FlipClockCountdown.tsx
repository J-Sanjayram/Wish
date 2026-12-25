import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface FlipUnitProps {
  value: number;
  label: string;
}

const FlipUnit: React.FC<FlipUnitProps> = ({ value, label }) => {
  const padded = String(Math.max(0, value)).padStart(2, '0');

  return (
    <div className="flex flex-col items-center">
      <div
        className="relative w-12 h-14 sm:w-14 sm:h-16 rounded-xl overflow-hidden border border-[#C9B9A0] shadow-[0_6px_14px_rgba(58,38,24,0.2)]"
        style={{
          perspective: '400px',
          background: 'linear-gradient(180deg, #FAF6EE 0%, #EFE7DA 49%, #E5D9C6 51%, #F5EFE6 100%)',
        }}
      >
        <AnimatePresence exitBeforeEnter>
          <motion.div
            key={padded}
            initial={{ rotateX: -75, opacity: 0.4 }}
            animate={{ rotateX: 0, opacity: 1 }}
            exit={{ rotateX: 75, opacity: 0.4 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="w-full h-full flex items-center justify-center font-mono font-bold text-xl sm:text-2xl text-[#3A2618] tracking-tight"
          >
            {padded}
          </motion.div>
        </AnimatePresence>

        {/* Mechanical Split-Flap Center Seam */}
        <div className="absolute inset-x-0 top-1/2 h-px bg-[#7A5C28]/35 pointer-events-none" />
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-2 bg-[#7A5C28]/45 rounded-r-sm pointer-events-none" />
        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-2 bg-[#7A5C28]/45 rounded-l-sm pointer-events-none" />
      </div>
      <span className="text-[10px] font-mono uppercase tracking-widest text-[#4A2E1B]/75 mt-1.5 font-semibold">
        {label}
      </span>
    </div>
  );
};

interface FlipClockCountdownProps {
  targetDate: string;
  isTamil?: boolean;
}

export const FlipClockCountdown: React.FC<FlipClockCountdownProps> = ({ targetDate, isTamil = false }) => {
  const calcRemaining = () => {
    const target = new Date(targetDate).getTime();
    const now = Date.now();
    const diff = Math.max(0, target - now);
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);
    return { days, hours, minutes, seconds };
  };

  const [timeLeft, setTimeLeft] = useState(calcRemaining);

  useEffect(() => {
    setTimeLeft(calcRemaining());
    const id = setInterval(() => setTimeLeft(calcRemaining()), 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetDate]);

  return (
    <div
      className="rounded-2xl p-4 sm:p-5 border md:backdrop-blur-xl shadow-[0_14px_34px_rgba(58,38,24,0.16)]"
      style={{
        background: 'linear-gradient(145deg, rgba(255, 250, 242, 0.94), rgba(239, 231, 218, 0.9))',
        borderColor: 'rgba(212, 175, 55, 0.45)',
      }}
    >
      <div className="text-center text-[11px] font-royal uppercase tracking-[0.22em] text-[#4A2E1B]/80 font-semibold mb-3">
        {isTamil ? 'திருமண கவுண்டவுன்' : 'Countdown to Forever'}
      </div>
      <div className="flex items-start justify-center gap-2 sm:gap-2.5">
        <FlipUnit value={timeLeft.days} label={isTamil ? 'நாள்' : 'Days'} />
        <span className="text-[#7A5C28] font-bold text-xl pt-3.5">:</span>
        <FlipUnit value={timeLeft.hours} label={isTamil ? 'மணி' : 'Hrs'} />
        <span className="text-[#7A5C28] font-bold text-xl pt-3.5">:</span>
        <FlipUnit value={timeLeft.minutes} label={isTamil ? 'நிமி' : 'Min'} />
        <span className="text-[#7A5C28] font-bold text-xl pt-3.5">:</span>
        <FlipUnit value={timeLeft.seconds} label={isTamil ? 'விநா' : 'Sec'} />
      </div>
    </div>
  );
};

export default FlipClockCountdown;

