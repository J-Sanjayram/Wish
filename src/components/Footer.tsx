import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Shield, Lock, Sparkles, ArrowUpRight } from 'lucide-react';
import UnfoldlyLogo from './UnfoldlyLogo';
import { useStudio } from '../context/StudioContext';

interface FooterProps {
  onNavigate?: (page: string) => void;
}

const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const currentYear = new Date().getFullYear();
  const navigate = useNavigate();
  const { vibe, setCommandOpen } = useStudio();

  const go = (route: string, key: string) => {
    navigate(route);
    onNavigate?.(key);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const footerLinks = {
    studio: [
      { label: 'Birthday Wishes', route: '/tools/birthday-wishes', key: 'birthday-wishes' },
      { label: 'Wedding Invites', route: '/tools/marriage-invitation', key: 'marriage-invitation' },
      { label: 'AI Background Remover', route: '/tools/remove-background', key: 'remove-background' },
      { label: 'Photo Resizer & Lab', route: '/tools/photo-resizer', key: 'photo-resizer' },
    ],
    company: [
      { label: 'Manage Images', route: '/manage', key: 'manage' },
      { label: 'About Unfoldly', route: '/about', key: 'about' },
      { label: 'Contact Support', route: '/contact', key: 'contact' },
    ],
    legal: [
      { label: 'Privacy Policy', route: '/privacy', key: 'privacy' },
      { label: 'Terms of Service', route: '/terms', key: 'terms' },
    ],
  };

  return (
    <motion.footer
      className="relative z-10 border-t border-white/10 bg-slate-950/60 backdrop-blur-2xl mt-10"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-5">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className={`absolute -inset-1 rounded-xl bg-gradient-to-tr ${vibe.swatch} opacity-50 blur-md`} />
                <div className="relative bg-slate-950/80 p-1 rounded-xl border border-white/15">
                  <UnfoldlyLogo size={32} />
                </div>
              </div>
              <div>
                <h3 className="font-display text-white font-bold text-xl tracking-tight">Unfoldly</h3>
                <p className="text-white/50 text-xs font-mono uppercase tracking-widest">Creative Studio</p>
              </div>
            </div>

            <p className="text-white/65 text-sm leading-relaxed max-w-sm">
              Where meaningful moments unfold. Craft animated birthday surprises, bespoke wedding invitations, and
              process photos on-device with zero clutter.
            </p>

            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-400/25 text-emerald-200 text-xs">
                <Lock className="w-3 h-3" /> On-device Image Tools
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white/70 text-xs">
                <Shield className="w-3 h-3" /> 24h Ephemeral Wishes
              </span>
              <button
                type="button"
                onClick={() => setCommandOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-white/75 text-xs transition-colors"
              >
                <Sparkles className="w-3 h-3" /> Press ⌘K
              </button>
            </div>
          </div>

          {/* Columns */}
          <div className="md:col-span-3">
            <h4 className="text-white font-semibold text-xs font-mono uppercase tracking-widest mb-4">
              Creative Tools
            </h4>
            <ul className="space-y-2.5">
              {footerLinks.studio.map(link => (
                <li key={link.route}>
                  <button
                    type="button"
                    onClick={() => go(link.route, link.key)}
                    className="group inline-flex items-center gap-1.5 text-white/65 hover:text-white text-sm transition-colors"
                  >
                    <span>{link.label}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <h4 className="text-white font-semibold text-xs font-mono uppercase tracking-widest mb-4">
              Studio
            </h4>
            <ul className="space-y-2.5">
              {footerLinks.company.map(link => (
                <li key={link.route}>
                  <button
                    type="button"
                    onClick={() => go(link.route, link.key)}
                    className="text-white/65 hover:text-white text-sm transition-colors"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <h4 className="text-white font-semibold text-xs font-mono uppercase tracking-widest mb-4">
              Trust & Legal
            </h4>
            <ul className="space-y-2.5">
              {footerLinks.legal.map(link => (
                <li key={link.route}>
                  <button
                    type="button"
                    onClick={() => go(link.route, link.key)}
                    className="text-white/65 hover:text-white text-sm transition-colors"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 mt-12 pt-7 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-white/50">
          <p>© {currentYear} Unfoldly Creative Studio. All rights reserved.</p>
          <p className="flex items-center gap-1.5">
            Crafted with care for celebrations worldwide
          </p>
        </div>
      </div>
    </motion.footer>
  );
};

export default Footer;
