import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Send, MessageSquare } from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import { useToast } from '../context/ToastContext';

const Contact: React.FC = () => {
  const { vibe } = useStudio();
  const { showToast } = useToast();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.subject || !formData.message) {
      showToast('Please fill in all fields', { variant: 'error' });
      return;
    }
    showToast('Message received!', { description: "We'll get back to you within 24 hours." });
    setFormData({ name: '', email: '', subject: '', message: '' });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  return (
    <motion.div
      className="studio-glass rounded-3xl p-7 sm:p-10 border border-white/15"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="text-center mb-8">
        <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-medium mb-3 ${vibe.badgeClass}`}>
          <MessageSquare className="w-3.5 h-3.5" /> Get in Touch
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mb-2">Contact Unfoldly</h1>
        <p className="text-white/60 text-sm sm:text-base">Questions, ideas, or feedback — we’d love to hear from you.</p>
      </div>

      <div className="grid md:grid-cols-12 gap-7">
        <div className="md:col-span-8 p-6 rounded-2xl bg-white/[0.04] border border-white/10">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-white/80 mb-1.5">Your Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-white/15 bg-white/[0.06] text-white placeholder-white/40 focus:border-violet-400 focus:outline-none"
                  placeholder="Enter your name"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-white/80 mb-1.5">Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-white/15 bg-white/[0.06] text-white placeholder-white/40 focus:border-violet-400 focus:outline-none"
                  placeholder="your@email.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-white/80 mb-1.5">Subject</label>
              <select
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl border border-white/15 bg-slate-900 text-white focus:border-violet-400 focus:outline-none"
                required
              >
                <option value="">Select a subject</option>
                <option value="general">General Inquiry</option>
                <option value="support">Technical Support</option>
                <option value="feedback">Feedback</option>
                <option value="business">Business Partnership</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-white/80 mb-1.5">Message</label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                rows={5}
                className="w-full px-4 py-3 rounded-xl border border-white/15 bg-white/[0.06] text-white placeholder-white/40 focus:border-violet-400 focus:outline-none resize-none"
                placeholder="Tell us how we can help..."
                required
              />
            </div>

            <button
              type="submit"
              className={`w-full py-3.5 px-6 rounded-xl bg-gradient-to-r ${vibe.accentGradient} text-white font-semibold flex items-center justify-center gap-2 shadow-lg hover:scale-[1.01] transition-transform`}
            >
              <Send className="w-4 h-4" /> Send Message
            </button>
          </form>
        </div>

        <div className="md:col-span-4 space-y-4">
          <div className="p-6 rounded-2xl bg-white/[0.04] border border-white/10 space-y-4">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
              <Mail className="w-5 h-5 text-violet-300" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-white">Direct Email</h3>
              <p className="text-white/60 text-sm mt-1">Spodude@proton.me</p>
            </div>
            <p className="text-xs text-white/45 leading-relaxed">
              Typical response window is under 24 hours for feedback, bug reports, and privacy requests.
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Contact;
