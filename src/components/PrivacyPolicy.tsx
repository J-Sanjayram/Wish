import React from 'react';
import { motion } from 'framer-motion';
import { Shield, Lock, Clock } from 'lucide-react';

const PrivacyPolicy: React.FC = () => {
  return (
    <motion.div
      className="studio-glass rounded-3xl p-7 sm:p-11 border border-white/15 space-y-8"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="text-center border-b border-white/10 pb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 text-xs font-medium mb-3">
          <Shield className="w-3.5 h-3.5" /> Privacy Architecture
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mb-2">Privacy Policy</h1>
        <p className="text-white/50 text-xs font-mono">Last updated: 2026</p>
      </div>

      <div className="space-y-6 text-white/75 text-sm sm:text-base leading-relaxed">
        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold text-white">1. Information We Collect</h2>
          <p>We process only the details you voluntarily enter when creating shareable cards:</p>
          <ul className="list-disc pl-6 space-y-1.5 text-white/65">
            <li>Sender &amp; recipient names and card messages</li>
            <li>Optional uploaded images for birthday wishes or wedding invitations</li>
            <li>Optional background music metadata</li>
          </ul>

          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-400/25 mt-4 space-y-1.5">
            <div className="flex items-center gap-2 text-emerald-200 font-semibold text-sm">
              <Lock className="w-4 h-4" /> On-Device Photo Lab &amp; AI Cutout Guarantee
            </div>
            <p className="text-xs text-emerald-100/80">
              Files opened in Photo Resizer &amp; Darkroom and AI Background Studio are processed strictly inside your
              browser memory and are never uploaded to our servers.
            </p>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold text-white">2. Automatic Deletion</h2>
          <div className="p-4 rounded-2xl bg-sky-500/10 border border-sky-400/25 space-y-1.5">
            <div className="flex items-center gap-2 text-sky-200 font-semibold text-sm">
              <Clock className="w-4 h-4" /> 24-Hour Ephemeral Retention
            </div>
            <p className="text-xs text-sky-100/80">
              Birthday wishes and their media automatically delete after 24 hours. Wedding invitations expire 24 hours
              after the event date. You can also remove wish images immediately via the Vault (`/manage`).
            </p>
          </div>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-white">3. Advertising &amp; Cookies</h2>
          <p className="text-white/65">
            We may display ads from third-party networks (such as Adsterra) which may use cookies to serve relevant ads.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-white">4. Contact</h2>
          <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 text-xs font-mono text-white/75">
            Email: privacy@unfoldly.com
          </div>
        </section>
      </div>
    </motion.div>
  );
};

export default PrivacyPolicy;
