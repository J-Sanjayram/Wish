import React from 'react';
import { motion } from 'framer-motion';
import { FileText } from 'lucide-react';

const TermsOfService: React.FC = () => {
  return (
    <motion.div
      className="studio-glass rounded-3xl p-7 sm:p-11 border border-white/15 space-y-8"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="text-center border-b border-white/10 pb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-white/80 text-xs font-medium mb-3">
          <FileText className="w-3.5 h-3.5" /> Service Guidelines
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mb-2">Terms of Service</h1>
        <p className="text-white/50 text-xs font-mono">Last updated: 2026</p>
      </div>

      <div className="space-y-6 text-white/75 text-sm sm:text-base leading-relaxed">
        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-white">1. Acceptance of Terms</h2>
          <p className="text-white/65">
            By accessing and using Unfoldly, you agree to be bound by these Terms of Service.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-white">2. Description of Service</h2>
          <p className="text-white/65">
            Unfoldly provides free creative tools for birthday wishes, wedding invitations, AI background removal, and
            in-browser photo resizing/compression.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-white">3. User Responsibilities</h2>
          <ul className="list-disc pl-6 space-y-1.5 text-white/65">
            <li>Use the service strictly for lawful, respectful purposes</li>
            <li>Do not upload offensive, harmful, or unauthorized copyrighted media</li>
            <li>Respect others&apos; privacy when sharing generated links</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-white">4. Contact Information</h2>
          <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 text-xs font-mono text-white/75">
            Email: legal@unfoldly.com
          </div>
        </section>
      </div>
    </motion.div>
  );
};

export default TermsOfService;
