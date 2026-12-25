import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, ExternalLink, Plus, Share2, Shield, Sparkles } from 'lucide-react';
import AdsterraBanner from './AdsterraBanner';
import { useStudio } from '../context/StudioContext';
import { useToast } from '../context/ToastContext';

interface SuccessCardProps {
  shareUrl: string;
  masterId?: string;
  onCopyLink: () => void;
  onShareWhatsApp: () => void;
  onCreateAnother: () => void;
}

const SuccessCard: React.FC<SuccessCardProps> = ({
  shareUrl,
  masterId,
  onCopyLink,
  onShareWhatsApp,
  onCreateAnother,
}) => {
  const { vibe } = useStudio();
  const { showToast } = useToast();
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

  const handleCopy = () => {
    onCopyLink();
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyMasterId = () => {
    if (!masterId) return;
    navigator.clipboard.writeText(masterId).then(() => {
      setCopiedId(true);
      showToast('Master ID copied', { description: 'Use it anytime in Vault to manage images.' });
      setTimeout(() => setCopiedId(false), 2000);
    });
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'A Special Birthday Wish For You',
          text: 'Unfold your birthday surprise:',
          url: shareUrl,
        });
      } catch {
        // user cancelled native share
      }
    } else {
      handleCopy();
    }
  };

  return (
    <motion.div
      className="studio-glass rounded-3xl p-6 sm:p-9 border border-white/20 max-w-xl mx-auto text-center"
      initial={{ opacity: 0, scale: 0.94, y: 16 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div
        className={`w-16 h-16 mx-auto mb-5 rounded-2xl bg-gradient-to-tr ${vibe.accentGradient} flex items-center justify-center shadow-xl`}
        initial={{ scale: 0, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 20 }}
      >
        <Sparkles className="w-8 h-8 text-white" />
      </motion.div>

      <h3 className="font-display text-2xl sm:text-3xl font-bold text-white mb-2">
        Your Wish Is Live!
      </h3>
      <p className="text-white/65 text-sm mb-6">
        Send this private unfolding link to the birthday star — it auto-expires in 24 hours.
      </p>

      {/* Link Box */}
      <div className="p-3.5 rounded-2xl bg-black/35 border border-white/15 mb-4 flex items-center gap-2">
        <span className="flex-1 text-left font-mono text-xs text-white/85 truncate select-all">
          {shareUrl}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors flex-shrink-0"
        >
          {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          {copiedLink ? 'Copied' : 'Copy'}
        </button>
      </div>

      {masterId && (
        <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-400/25 mb-6 text-left flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-200">
              <Shield className="w-3.5 h-3.5" />
              <span>Media Master ID</span>
            </div>
            <p className="font-mono text-xs text-amber-100/80 truncate mt-0.5">{masterId}</p>
          </div>
          <button
            type="button"
            onClick={handleCopyMasterId}
            className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-100 text-xs font-medium flex items-center gap-1 flex-shrink-0"
          >
            {copiedId ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedId ? 'Copied' : 'ID'}
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
        <motion.button
          type="button"
          onClick={() => window.open(shareUrl, '_blank', 'noopener,noreferrer')}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className={`py-3 px-4 rounded-2xl bg-gradient-to-r ${vibe.accentGradient} text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg`}
        >
          <ExternalLink className="w-4 h-4" /> Preview Live Wish
        </motion.button>

        <motion.button
          type="button"
          onClick={onShareWhatsApp}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="py-3 px-4 rounded-2xl bg-emerald-500/90 hover:bg-emerald-500 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg"
        >
          <i className="fab fa-whatsapp text-base" /> Share on WhatsApp
        </motion.button>
      </div>

      <AdsterraBanner />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
        <button
          type="button"
          onClick={handleNativeShare}
          className="py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors"
        >
          <Share2 className="w-4 h-4" /> Share Sheet
        </button>
        <button
          type="button"
          onClick={onCreateAnother}
          className="py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/80 hover:text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors"
        >
          <Plus className="w-4 h-4" /> Create Another
        </button>
      </div>
    </motion.div>
  );
};

export default SuccessCard;
