import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { supabase, uploadMarriageImage } from '../supabase';
import {
  Heart,
  Calendar,
  MapPin,
  Music,
  X,
  User,
  Users,
  MessageCircle,
  Camera,
  Plus,
  ChevronDown,
  Check,
  AlertCircle,
  ExternalLink,
  Copy,
  Eye,
  Sparkles,
  Film,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import MusicSelector from './MusicSelector';
import AdsterraDisplayBanner from './AdsterraDisplayBanner';
import { ProfilePictureUpload } from './ProfilePictureUpload';
import { generateColorTheme } from '../utils/colorTheme';
import { useToast } from '../context/ToastContext';
import Tilt3DCard from './ui/Tilt3DCard';
import CinematicWeddingFilm from './CinematicWeddingFilm';
import AudioPlayer from './AudioPlayer';
import { GoldFiligreeCorner, GoldCrownDivider, Royal3DArchFrame } from './RoyalOrnaments';
import AdaptiveImageCanvas from './ui/AdaptiveImageCanvas';

interface MarriageFormData {
  maleName: string;
  femaleName: string;
  date: string;
  place: string;
  mapVenue: string;
  song?: {
    title: string;
    artist: string;
    previewUrl: string;
    startTime: number;
    duration: number;
  };
  additionalInfo: string;
  maleImage: string | null;
  femaleImage: string | null;
  loveImages: File[];
  primaryColor: string;
}

const MarriageInvitationFormNew: React.FC = () => {
  const { showToast } = useToast();
  const [formData, setFormData] = useState<MarriageFormData>({
    maleName: '',
    femaleName: '',
    date: '',
    place: '',
    mapVenue: '',
    song: undefined,
    additionalInfo: '',
    maleImage: null,
    femaleImage: null,
    loveImages: [],
    primaryColor: '#D4AF37',
  });
  const [lovePreviewUrls, setLovePreviewUrls] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [invitationUrl, setInvitationUrl] = useState('');
  const [isMusicSelectorOpen, setIsMusicSelectorOpen] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [expandedSections, setExpandedSections] = useState({
    photos: true,
  });
  const [showCinemaPreview, setShowCinemaPreview] = useState(false);

  useEffect(() => {
    const urls = formData.loveImages.map(f => URL.createObjectURL(f));
    setLovePreviewUrls(urls);
    return () => {
      urls.forEach(u => URL.revokeObjectURL(u));
    };
  }, [formData.loveImages]);

  const liveTheme = useMemo(() => generateColorTheme('#D4AF37'), []);

  const isFormValid = useMemo(() => {
    return Boolean(formData.maleName.trim() && formData.femaleName.trim() && formData.date && formData.place.trim());
  }, [formData.maleName, formData.femaleName, formData.date, formData.place]);

  const completionPct = useMemo(() => {
    let score = 0;
    if (formData.maleName.trim()) score += 20;
    if (formData.femaleName.trim()) score += 20;
    if (formData.date) score += 20;
    if (formData.place.trim()) score += 20;
    if (formData.song || formData.maleImage || formData.femaleImage || formData.loveImages.length > 0) score += 20;
    return score;
  }, [formData]);

  const handleLoveImageUpload = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files || []);
      const remaining = 4 - formData.loveImages.length;
      const validFiles = files.filter(file => file.type.startsWith('image/')).slice(0, remaining);
      setFormData(prev => ({ ...prev, loveImages: [...prev.loveImages, ...validFiles] }));
    },
    [formData.loveImages.length]
  );

  const removeLoveImage = useCallback((index: number) => {
    setFormData(prev => ({
      ...prev,
      loveImages: prev.loveImages.filter((_, i) => i !== index),
    }));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (loading || isMusicSelectorOpen) return;

    const newErrors: Record<string, string> = {};
    if (!formData.maleName.trim()) newErrors.maleName = 'Groom name is required';
    if (!formData.femaleName.trim()) newErrors.femaleName = 'Bride name is required';
    if (!formData.date) newErrors.date = 'Wedding date is required';
    if (!formData.place.trim()) newErrors.place = 'Venue is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      showToast('Missing required details', { description: 'Please complete the highlighted fields.', variant: 'error' });
      return;
    }

    setErrors({});
    setLoading(true);
    setUploadProgress(0);

    const progressInterval = setInterval(() => {
      setUploadProgress(prev => (prev < 90 ? prev + 10 : 90));
    }, 300);

    try {
      const imageUrls: string[] = [];
      const imageIds: string[] = [];

      if (formData.maleImage) {
        const response = await fetch(formData.maleImage);
        const blob = await response.blob();
        const file = new File([blob], 'groom-profile.png', { type: 'image/png' });
        const result = await uploadMarriageImage(file);
        imageUrls.push(result.url);
        imageIds.push(result.fileId);
      }

      if (formData.femaleImage) {
        const response = await fetch(formData.femaleImage);
        const blob = await response.blob();
        const file = new File([blob], 'bride-profile.png', { type: 'image/png' });
        const result = await uploadMarriageImage(file);
        imageUrls.push(result.url);
        imageIds.push(result.fileId);
      }

      for (const file of formData.loveImages) {
        const result = await uploadMarriageImage(file);
        imageUrls.push(result.url);
        imageIds.push(result.fileId);
      }

      const invitationId = `${Date.now()}-${Math.random().toString(36).substring(2)}`;

      const { error } = await supabase.from('marriage_invitations').insert({
        id: invitationId,
        male_name: formData.maleName,
        female_name: formData.femaleName,
        marriage_date: formData.date,
        place: formData.place,
        song: formData.song ? JSON.stringify(formData.song) : null,
        additional_info: formData.additionalInfo,
        images: imageUrls,
        image_ids: imageIds,
        male_image: formData.maleImage ? imageUrls[0] : null,
        female_image: formData.femaleImage ? imageUrls[formData.maleImage ? 1 : 0] : null,
        love_images: imageUrls.slice((formData.maleImage ? 1 : 0) + (formData.femaleImage ? 1 : 0)),
        map_venue: formData.mapVenue,
        primary_color: formData.primaryColor,
        created_at: new Date().toISOString(),
        expires_at: new Date(new Date(formData.date).getTime() + 24 * 60 * 60 * 1000).toISOString(),
      });

      if (error) throw error;

      setUploadProgress(100);
      const url = `${window.location.origin}/marriage-invitation/${invitationId}`;
      setInvitationUrl(url);
      showToast('Wedding invitation published!', { description: 'Ready to share with your guests.' });
    } catch (error) {
      console.error('Error creating invitation:', error);
      showToast('Failed to publish invitation', { description: 'Please try again in a moment.', variant: 'error' });
    } finally {
      clearInterval(progressInterval);
      setTimeout(() => {
        setLoading(false);
        setUploadProgress(0);
      }, 400);
    }
  };

  if (invitationUrl) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-28 pb-16 px-4">
        <motion.div
          className="studio-glass rounded-3xl p-7 sm:p-10 border border-white/20 max-w-lg w-full text-center"
          initial={{ scale: 0.94, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ type: 'spring', damping: 26, stiffness: 300 }}
        >
          <motion.div
            className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-xl"
            style={{ background: `linear-gradient(135deg, ${liveTheme.primary}, ${liveTheme.secondary})` }}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.15, type: 'spring', damping: 16 }}
          >
            <Check className="w-8 h-8 text-white" />
          </motion.div>
          <h2 className="font-display text-3xl font-bold text-white mb-2">Invitation Ready</h2>
          <p className="text-white/65 text-sm mb-6">
            {formData.maleName} &amp; {formData.femaleName}’s digital invite is live and auto-cleans 24h after the date.
          </p>

          <div className="p-3.5 rounded-2xl bg-black/35 border border-white/15 mb-5 flex items-center gap-2">
            <span className="flex-1 text-left font-mono text-xs text-white/85 truncate select-all">
              {invitationUrl}
            </span>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(invitationUrl);
                showToast('Invitation link copied!');
              }}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 flex-shrink-0"
            >
              <Copy className="w-3.5 h-3.5" /> Copy
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
            <button
              type="button"
              onClick={() => window.open(invitationUrl, '_blank', 'noopener,noreferrer')}
              className="py-3 px-4 rounded-2xl text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg hover:scale-[1.02] transition-transform"
              style={{ background: `linear-gradient(135deg, ${liveTheme.primary}, ${liveTheme.secondary})` }}
            >
              <ExternalLink className="w-4 h-4" /> Open Invitation
            </button>
            <button
              type="button"
              onClick={() => {
                const msg = `You are invited to the wedding of ${formData.maleName} & ${formData.femaleName}! ${invitationUrl}`;
                window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');
              }}
              className="py-3 px-4 rounded-2xl bg-emerald-500/90 hover:bg-emerald-500 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg"
            >
              <i className="fab fa-whatsapp text-base" /> Share WhatsApp
            </button>
          </div>

          <button
            type="button"
            onClick={() => setInvitationUrl('')}
            className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/75 hover:text-white text-sm font-medium transition-colors mb-4"
          >
            Create Another Invitation
          </button>

          <AdsterraDisplayBanner />
        </motion.div>
      </div>
    );
  }

  const formattedDatePreview = formData.date
    ? new Date(formData.date).toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Date to be announced';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-10">
      {/* Studio Header */}
      <motion.div
        className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8"
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div>
          <div className="text-[11px] font-mono uppercase tracking-[0.22em] text-rose-300/80 mb-1.5">
            Wedding Atelier
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Design Your Wedding Invitation
          </h1>
          <p className="text-white/60 text-sm sm:text-base mt-1">
            Craft a bespoke, color-themed digital invitation with soundtrack and couple story.
          </p>
        </div>

        <div className="studio-glass rounded-2xl px-4 py-2.5 border border-white/15 flex items-center gap-3 self-start md:self-auto">
          <span className="text-xs text-white/60">Completion</span>
          <div className="w-24 h-1.5 rounded-full bg-white/10 overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{ background: `linear-gradient(90deg, ${liveTheme.primary}, ${liveTheme.secondary})` }}
              animate={{ width: `${completionPct}%` }}
            />
          </div>
          <span className="text-xs font-mono text-white font-semibold">{completionPct}%</span>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Left: Builder Form */}
        <div className="lg:col-span-7 space-y-6">
          {/* Essential Details */}
          <motion.div
            className="studio-glass rounded-3xl p-6 sm:p-8 border border-white/15"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-rose-500/15 border border-rose-400/25 rounded-xl flex items-center justify-center">
                  <Users className="w-5 h-5 text-rose-300" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-white">Couple &amp; Ceremony</h2>
                  <p className="text-xs text-white/55">Essential invitation details</p>
                </div>
              </div>
              {isFormValid && (
                <div className="w-7 h-7 bg-emerald-500/20 border border-emerald-400/30 rounded-full flex items-center justify-center">
                  <Check className="w-4 h-4 text-emerald-300" />
                </div>
              )}
            </div>

            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-white/90">Groom&apos;s Name *</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-sky-300 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={formData.maleName}
                      onChange={e => setFormData(prev => ({ ...prev, maleName: e.target.value }))}
                      placeholder="Enter groom's name"
                      className={`w-full pl-10 pr-4 py-3 rounded-xl border bg-white/[0.06] text-white placeholder-white/40 focus:outline-none focus:ring-2 transition-all ${
                        errors.maleName
                          ? 'border-rose-400/60 focus:ring-rose-400/25'
                          : 'border-white/15 focus:border-rose-400/60 focus:ring-rose-400/20'
                      }`}
                    />
                  </div>
                  {errors.maleName && (
                    <p className="text-rose-400 text-xs flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" /> {errors.maleName}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-white/90">Bride&apos;s Name *</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-pink-300 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={formData.femaleName}
                      onChange={e => setFormData(prev => ({ ...prev, femaleName: e.target.value }))}
                      placeholder="Enter bride's name"
                      className={`w-full pl-10 pr-4 py-3 rounded-xl border bg-white/[0.06] text-white placeholder-white/40 focus:outline-none focus:ring-2 transition-all ${
                        errors.femaleName
                          ? 'border-rose-400/60 focus:ring-rose-400/25'
                          : 'border-white/15 focus:border-rose-400/60 focus:ring-rose-400/20'
                      }`}
                    />
                  </div>
                  {errors.femaleName && (
                    <p className="text-rose-400 text-xs flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" /> {errors.femaleName}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-white/90">Wedding Date *</label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-violet-300 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="date"
                      value={formData.date}
                      onChange={e => setFormData(prev => ({ ...prev, date: e.target.value }))}
                      className={`w-full pl-10 pr-4 py-3 rounded-xl border bg-white/[0.06] text-white [color-scheme:dark] focus:outline-none focus:ring-2 transition-all ${
                        errors.date
                          ? 'border-rose-400/60 focus:ring-rose-400/25'
                          : 'border-white/15 focus:border-rose-400/60 focus:ring-rose-400/20'
                      }`}
                    />
                  </div>
                  {errors.date && (
                    <p className="text-rose-400 text-xs flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" /> {errors.date}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-white/90">Venue *</label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-emerald-300 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={formData.place}
                      onChange={e => setFormData(prev => ({ ...prev, place: e.target.value }))}
                      placeholder="City, hall or palace name"
                      className={`w-full pl-10 pr-4 py-3 rounded-xl border bg-white/[0.06] text-white placeholder-white/40 focus:outline-none focus:ring-2 transition-all ${
                        errors.place
                          ? 'border-rose-400/60 focus:ring-rose-400/25'
                          : 'border-white/15 focus:border-rose-400/60 focus:ring-rose-400/20'
                      }`}
                    />
                  </div>
                  {errors.place && (
                    <p className="text-rose-400 text-xs flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" /> {errors.place}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-semibold text-white/90">
                    Google Maps Link <span className="text-white/40 font-normal">(Optional)</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => window.open('https://www.google.com/maps', '_blank', 'noopener,noreferrer')}
                    className="inline-flex items-center gap-1 text-xs text-sky-300 hover:text-sky-200 transition-colors"
                  >
                    <MapPin className="w-3.5 h-3.5" /> Find on Google Maps
                  </button>
                </div>
                <input
                  type="url"
                  value={formData.mapVenue}
                  onChange={e => setFormData(prev => ({ ...prev, mapVenue: e.target.value }))}
                  placeholder="https://maps.google.com/..."
                  className="w-full px-4 py-3 rounded-xl border border-white/15 bg-white/[0.06] text-white placeholder-white/40 focus:border-sky-400/60 focus:ring-2 focus:ring-sky-400/20 focus:outline-none transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-white/90">
                  Invitation Note <span className="text-white/40 font-normal">(Optional)</span>
                </label>
                <div className="relative">
                  <MessageCircle className="w-4 h-4 text-amber-300 absolute left-3.5 top-3.5 pointer-events-none" />
                  <textarea
                    value={formData.additionalInfo}
                    onChange={e => setFormData(prev => ({ ...prev, additionalInfo: e.target.value }))}
                    placeholder="Ceremony timings, dress code, or heartfelt message..."
                    rows={3}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-white/15 bg-white/[0.06] text-white placeholder-white/40 focus:border-amber-400/60 focus:ring-2 focus:ring-amber-400/20 focus:outline-none transition-all resize-none"
                  />
                </div>
              </div>
            </div>
          </motion.div>

          {/* Music Section */}
          <motion.div
            className={`studio-glass rounded-3xl p-6 sm:p-8 border border-white/15 ${
              isMusicSelectorOpen ? 'relative z-50' : ''
            }`}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
          >
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-violet-500/15 border border-violet-400/25 rounded-xl flex items-center justify-center">
                  <Music className="w-5 h-5 text-violet-300" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-white">Wedding Soundtrack</h2>
                  <p className="text-xs text-white/55">Plays automatically when guests open your card</p>
                </div>
              </div>
              {formData.song && (
                <div className="w-7 h-7 bg-emerald-500/20 border border-emerald-400/30 rounded-full flex items-center justify-center">
                  <Check className="w-4 h-4 text-emerald-300" />
                </div>
              )}
            </div>

            {formData.song ? (
              <div className="mb-5 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-400/30 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                    <Music className="w-5 h-5 text-emerald-300" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-white text-sm truncate">{formData.song.title}</p>
                    <p className="text-emerald-200/75 text-xs truncate">{formData.song.artist}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, song: undefined }))}
                  className="p-2 rounded-xl text-white/60 hover:text-white hover:bg-white/10 transition-colors"
                  aria-label="Remove song"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="mb-5 p-5 rounded-2xl bg-white/[0.03] border border-dashed border-white/15 text-center">
                <p className="text-white/75 text-sm font-medium">No song selected yet</p>
                <p className="text-white/45 text-xs mt-0.5">Search for a track below to set the mood</p>
              </div>
            )}

            <div onClick={e => e.stopPropagation()}>
              <MusicSelector
                onSongSelect={song => setFormData(prev => ({ ...prev, song }))}
                selectedSong={formData.song}
                onModalStateChange={setIsMusicSelectorOpen}
              />
            </div>
          </motion.div>

          {/* Couple & Love Story Photos */}
          <div className="studio-glass rounded-3xl border border-white/15 overflow-hidden">
            <button
              type="button"
              onClick={() => setExpandedSections(prev => ({ ...prev, photos: !prev.photos }))}
              className="w-full flex items-center justify-between p-6 hover:bg-white/[0.04] transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-500/15 border border-indigo-400/25 rounded-xl flex items-center justify-center">
                  <Camera className="w-5 h-5 text-indigo-300" />
                </div>
                <div className="text-left">
                  <h2 className="font-display text-lg font-bold text-white">Portraits &amp; Love Story</h2>
                  <p className="text-xs text-white/55">Shown in interactive 3D cameos &amp; orbital carousel</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {(formData.maleImage || formData.femaleImage || formData.loveImages.length > 0) && (
                  <span className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center">
                    <Check className="w-3.5 h-3.5 text-emerald-300" />
                  </span>
                )}
                <ChevronDown className={`w-5 h-5 text-white/60 transition-transform ${expandedSections.photos ? 'rotate-180' : ''}`} />
              </div>
            </button>

            <AnimatePresence>
              {expandedSections.photos && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="px-6 pb-6 space-y-6 overflow-hidden"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <ProfilePictureUpload
                      userType="groom"
                      onImageProcessed={processed => setFormData(prev => ({ ...prev, maleImage: processed }))}
                    />
                    <ProfilePictureUpload
                      userType="bride"
                      onImageProcessed={processed => setFormData(prev => ({ ...prev, femaleImage: processed }))}
                    />
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-white mb-3">Love Story Photos (Up to 4)</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {lovePreviewUrls.map((url, index) => (
                        <div key={index} className="relative group">
                          <img
                            src={url}
                            alt={`Love ${index + 1}`}
                            className="w-full h-24 object-cover rounded-xl border border-white/20 shadow-lg"
                          />
                          <button
                            type="button"
                            onClick={() => removeLoveImage(index)}
                            className="absolute -top-2 -right-2 w-6 h-6 bg-rose-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}

                      {formData.loveImages.length < 4 && (
                        <label className="w-full h-24 border-2 border-dashed border-white/25 hover:border-rose-400/70 rounded-xl flex flex-col items-center justify-center cursor-pointer bg-white/[0.03] hover:bg-white/[0.07] transition-all">
                          <Plus className="w-5 h-5 text-rose-300 mb-1" />
                          <span className="text-white/70 text-xs font-medium">Add Photo</span>
                          <input
                            type="file"
                            multiple
                            accept="image/*"
                            onChange={handleLoveImageUpload}
                            className="hidden"
                          />
                        </label>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Publish Button */}
          <motion.button
            type="button"
            disabled={loading || isMusicSelectorOpen || !isFormValid}
            onClick={e => {
              if (!loading && !isMusicSelectorOpen) {
                handleSubmit(e);
              }
            }}
            className={`w-full py-4 px-6 rounded-2xl font-bold text-base shadow-2xl transition-all flex items-center justify-center gap-2.5 ${
              loading || isMusicSelectorOpen || !isFormValid
                ? 'bg-white/10 text-white/40 border border-white/10 cursor-not-allowed'
                : 'text-white'
            }`}
            style={
              !loading && !isMusicSelectorOpen && isFormValid
                ? { background: `linear-gradient(135deg, ${liveTheme.primary}, ${liveTheme.secondary})` }
                : undefined
            }
            whileHover={!loading && !isMusicSelectorOpen && isFormValid ? { scale: 1.015, y: -1 } : {}}
            whileTap={!loading && !isMusicSelectorOpen && isFormValid ? { scale: 0.985 } : {}}
          >
            {loading ? (
              <div className="flex flex-col items-center gap-1.5">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Publishing Invitation… {uploadProgress}%</span>
                </div>
                <div className="w-40 h-1 bg-white/25 rounded-full overflow-hidden">
                  <div className="h-full bg-white transition-all" style={{ width: `${uploadProgress}%` }} />
                </div>
              </div>
            ) : isMusicSelectorOpen ? (
              <>
                <Music className="w-5 h-5" />
                <span>Complete Song Selection</span>
              </>
            ) : (
              <>
                <Heart className="w-5 h-5" />
                <span>Create Wedding Invitation</span>
              </>
            )}
          </motion.button>
        </div>

        {/* Right: Sticky 3D Live Invitation Preview */}
        <div className="lg:col-span-5 lg:sticky lg:top-24">
          <div className="studio-glass rounded-3xl p-5 sm:p-6 border border-white/15">
            <div className="flex items-center justify-between mb-4">
              <span className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-white/60">
                <Eye className="w-3.5 h-3.5 text-rose-300" />
                3D Live Invitation Card
              </span>
              <span
                className="text-[11px] font-mono px-2.5 py-0.5 rounded-full border border-[#D4AF37]/40 text-[#FCEBA7]"
                style={{ backgroundColor: 'rgba(212, 175, 55, 0.16)' }}
              >
                Royal Ivory &amp; Gold
              </span>
            </div>

            <Tilt3DCard
              maxTilt={12}
              glareColor="rgba(252, 235, 167, 0.35)"
              className="rounded-2xl p-6 sm:p-7 border-2 border-[#D4AF37]/70 text-center relative overflow-hidden shadow-2xl"
            >
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: 'linear-gradient(155deg, #FAF6EE 0%, #EFE7DA 55%, #E4D7C3 100%)',
                }}
              />
              <GoldFiligreeCorner className="w-12 h-12 absolute top-1 left-1 opacity-90" />
              <GoldFiligreeCorner className="w-12 h-12 absolute top-1 right-1 opacity-90" flipX />
              <GoldFiligreeCorner className="w-12 h-12 absolute bottom-1 left-1 opacity-90" flipY />
              <GoldFiligreeCorner className="w-12 h-12 absolute bottom-1 right-1 opacity-90" flipX flipY />

              <div className="relative z-10 space-y-4" style={{ transformStyle: 'preserve-3d' }}>
                <GoldCrownDivider className="w-32 h-6 mx-auto" />
                <div className="text-[11px] font-serif font-bold tracking-wide text-[#7A5C28]" style={{ transform: 'translateZ(18px)' }}>
                  திருமணப் பத்திரிக்கை · Wedding Invitation
                </div>

                {(formData.maleImage || formData.femaleImage) && (
                  <div
                    className="flex items-center justify-center gap-2.5 py-1"
                    style={{ perspective: '800px', transform: 'translateZ(34px)' }}
                  >
                    {formData.maleImage && (
                      <div className="w-28" style={{ transform: 'rotateY(10deg)' }}>
                        <Royal3DArchFrame
                          src={formData.maleImage}
                          alt="Groom"
                          name={formData.maleName.trim() || 'Hero'}
                          variant="hero"
                          maxHeight="96px"
                          compact={true}
                        />
                      </div>
                    )}
                    {formData.maleImage && formData.femaleImage && (
                      <div
                        className="w-7 h-7 rounded-full flex items-center justify-center shadow-lg border border-[#FFF4CA] flex-shrink-0"
                        style={{ background: 'linear-gradient(135deg, #FCEBA7, #D4AF37, #9B7421)' }}
                      >
                        <Heart className="w-3.5 h-3.5 text-[#4A2E1B] fill-[#4A2E1B]" />
                      </div>
                    )}
                    {formData.femaleImage && (
                      <div className="w-28" style={{ transform: 'rotateY(-10deg)' }}>
                        <Royal3DArchFrame
                          src={formData.femaleImage}
                          alt="Bride"
                          name={formData.femaleName.trim() || 'Heroine'}
                          variant="heroine"
                          maxHeight="96px"
                          compact={true}
                        />
                      </div>
                    )}
                  </div>
                )}

                <div style={{ transform: 'translateZ(38px)' }}>
                  <h3 className="font-royal text-2xl sm:text-3xl font-bold text-[#3A2618] leading-tight py-1">
                    {formData.maleName.trim() || 'Anand'}{' '}
                    <span className="text-[#B8860B]">&amp;</span>{' '}
                    {formData.femaleName.trim() || 'Priya'}
                  </h3>
                  <p className="font-serif italic text-[#7A5C28] text-sm mt-0.5">
                    Cordially invite you to celebrate
                  </p>
                </div>

                <div
                  className="p-3.5 rounded-xl bg-[#FFFDF8]/85 border border-[#D4AF37]/50 space-y-1 shadow-md"
                  style={{ transform: 'translateZ(26px)' }}
                >
                  <div className="text-sm font-serif font-bold text-[#3A2618]">{formattedDatePreview}</div>
                  <div className="text-xs font-serif text-[#4A2E1B]">{formData.place.trim() || 'Wedding Venue Location'}</div>
                  {formData.additionalInfo.trim() && (
                    <p className="text-xs italic text-[#7A5C28] pt-1.5 border-t border-[#D4AF37]/30 line-clamp-2">
                      “{formData.additionalInfo}”
                    </p>
                  )}
                </div>

                {/* Mini 3D Tilted Polaroid Stack */}
                {lovePreviewUrls.length > 0 && (
                  <div
                    className="flex items-center justify-center py-2"
                    style={{ perspective: '700px', transform: 'translateZ(36px)' }}
                  >
                    <div className="flex items-center justify-center -space-x-2">
                      {lovePreviewUrls.map((u, idx) => {
                        const mid = (lovePreviewUrls.length - 1) / 2;
                        const angle = (idx - mid) * 9;
                        return (
                          <div
                            key={idx}
                            className="w-16 p-1 pb-2.5 bg-[#FAF6EE] border border-[#D8CBB8] shadow-xl"
                            style={{ transform: `rotate(${angle}deg)` }}
                          >
                            <AdaptiveImageCanvas src={u} alt={`Love ${idx + 1}`} mode="natural" maxHeight="64px" />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {formData.song && (
                  <div
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#3A2618] text-xs text-[#FCEBA7] max-w-full shadow"
                    style={{ transform: 'translateZ(30px)' }}
                  >
                    <Sparkles className="w-3.5 h-3.5 flex-shrink-0 text-[#F6DF9A]" />
                    <span className="truncate">
                      {formData.song.title} — {formData.song.artist}
                    </span>
                  </div>
                )}
              </div>
            </Tilt3DCard>
            <p className="text-[11px] font-mono text-white/40 text-center mt-3">
              Move cursor over card to preview 3D tilt &amp; foil reflection
            </p>

            <motion.button
              type="button"
              onClick={() => setShowCinemaPreview(true)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full mt-4 py-3 px-4 rounded-2xl text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg border border-white/20"
              style={{ background: `linear-gradient(135deg, ${liveTheme.primary}, ${liveTheme.secondary})` }}
            >
              <Film className="w-4 h-4" />
              <span>Watch Live Cinema Film Preview</span>
            </motion.button>
          </div>
        </div>
      </div>

      {/* Live Cinema Film Preview Modal */}
      {showCinemaPreview && (
        <>
          {formData.song && (
            <div className="fixed bottom-24 right-4 z-[160] max-w-xs">
              <AudioPlayer
                song={formData.song}
                wisherName={`${formData.maleName || 'Groom'} & ${formData.femaleName || 'Bride'}`}
                theme={liveTheme}
                isMarriage={true}
                noTimeLimit={true}
              />
            </div>
          )}
          <CinematicWeddingFilm
            maleName={formData.maleName}
            femaleName={formData.femaleName}
            marriageDate={formData.date}
            place={formData.place}
            mapVenue={formData.mapVenue}
            additionalInfo={formData.additionalInfo}
            maleImage={formData.maleImage}
            femaleImage={formData.femaleImage}
            loveImages={lovePreviewUrls}
            theme={liveTheme}
            isPreviewModal={true}
            onClose={() => setShowCinemaPreview(false)}
          />
        </>
      )}
    </div>
  );
};

export default MarriageInvitationFormNew;
