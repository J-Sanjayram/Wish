import React, { useState, useEffect, Suspense, lazy } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Cake, Sparkles, Music, Lock, Eye, Gift, Heart, Maximize2 } from 'lucide-react';
import { useFormValidation } from '../hooks/useFormValidation';
import { TextInput, TextArea } from './ui/FormInputs';
import { FileUpload } from './ui/FileUpload';
import { ProfilePictureUpload } from './ProfilePictureUpload';
import MusicSelector from './MusicSelector';
import { useStudio } from '../context/StudioContext';

const CelebrationScreen = lazy(() => import('./CelebrationScreen'));

interface WishFormProps {
  onSubmit: (formData: {
    fromName: string;
    toName: string;
    message: string;
    image: string | null;
    journeyImages: File[];
    song?: {
      title: string;
      artist: string;
      previewUrl: string;
      startTime: number;
      duration: number;
    };
  }) => void;
  isSubmitting: boolean;
}

interface FormData {
  fromName: string;
  toName: string;
  message: string;
  image: string | null;
  journeyImages: File[];
  song?: {
    title: string;
    artist: string;
    previewUrl: string;
    startTime: number;
    duration: number;
  };
}

const MESSAGE_PRESETS = [
  {
    label: 'Heartfelt',
    text: 'Happy Birthday! May this year bring you endless laughter, bold adventures, and quiet moments of pure joy. So grateful to have you in my life!',
  },
  {
    label: 'Warm & Short',
    text: 'Wishing you the brightest birthday filled with cake, good music, and everyone who loves you most!',
  },
  {
    label: 'Milestone',
    text: 'Cheers to another incredible chapter around the sun! Keep shining, dreaming big, and making every day unforgettable.',
  },
];

const WishForm: React.FC<WishFormProps> = ({ onSubmit, isSubmitting }) => {
  const { vibe } = useStudio();
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [journeyImages, setJourneyImages] = useState<File[]>([]);
  const [journeyPreviewUrls, setJourneyPreviewUrls] = useState<string[]>([]);
  const [selectedSong, setSelectedSong] = useState<FormData['song']>();
  const [previewMode, setPreviewMode] = useState<'unfolded' | 'sealed'>('unfolded');
  const [show3DPreview, setShow3DPreview] = useState(false);

  useEffect(() => {
    const urls = journeyImages.map(f => URL.createObjectURL(f));
    setJourneyPreviewUrls(urls);
    return () => {
      urls.forEach(u => URL.revokeObjectURL(u));
    };
  }, [journeyImages]);

  const { values, errors, isValid, setValue, validateAll } = useFormValidation<
    Omit<FormData, 'image' | 'journeyImages' | 'song'>
  >(
    {
      fromName: '',
      toName: '',
      message: '',
    },
    {
      fromName: { required: true, minLength: 2, maxLength: 50 },
      toName: { required: true, minLength: 2, maxLength: 50 },
      message: { required: true, minLength: 10, maxLength: 500 },
    }
  );

  const handleSubmit = () => {
    if (!validateAll()) {
      return;
    }

    onSubmit({
      ...values,
      image: profileImage,
      journeyImages,
      song: selectedSong,
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
      {/* Creator Form */}
      <motion.div
        className="lg:col-span-7 studio-glass rounded-3xl p-6 sm:p-8 border border-white/15"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center justify-between gap-4 mb-7 pb-5 border-b border-white/10">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-white/45 mb-1">
              Birthday Studio
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">Create Your Wish</h2>
            <p className="text-white/60 text-sm mt-1">
              Personalize photos, soundtrack, and words — watch it update live.
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-pink-500 to-violet-500 flex items-center justify-center shadow-lg flex-shrink-0">
            <Cake className="w-5 h-5 text-white" />
          </div>
        </div>

        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TextInput
              label="From (Your Name)"
              placeholder="e.g. Alex"
              value={values.fromName}
              onChange={value => setValue('fromName', value)}
              error={errors.fromName}
              required
              icon={<User className="w-4 h-4" />}
              maxLength={50}
            />

            <TextInput
              label="To (Birthday Star)"
              placeholder="e.g. Maya"
              value={values.toName}
              onChange={value => setValue('toName', value)}
              error={errors.toName}
              required
              icon={<Cake className="w-4 h-4" />}
              maxLength={50}
            />
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-4">
            <ProfilePictureUpload
              userType="birthday"
              onImageProcessed={setProfileImage}
            />

            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-emerald-500/10 border border-emerald-400/20 text-xs text-emerald-100/85">
              <Lock className="w-4 h-4 text-emerald-300 mt-0.5 flex-shrink-0" />
              <div>
                <span className="font-semibold text-emerald-200">24-Hour Ephemeral Privacy:</span>{' '}
                Wishes and uploaded media auto-delete after 24 hours, or anytime via your Master ID.
              </div>
            </div>
          </div>

          <FileUpload
            label="Memory Carousel (Optional)"
            hint="Add up to 5 photos showing your journey together"
            accept="image/jpeg,image/jpg,image/png,image/webp"
            maxSize={5}
            maxFiles={5}
            multiple
            files={journeyImages}
            onFilesChange={setJourneyImages}
          />

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-white/90">
              Soundtrack Clip (Optional)
            </label>
            <MusicSelector
              onSongSelect={setSelectedSong}
              selectedSong={selectedSong}
              context="birthday"
            />
          </div>

          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-mono uppercase tracking-wider text-white/45">
                Quick Inspiration
              </span>
              <div className="flex flex-wrap gap-1.5">
                {MESSAGE_PRESETS.map(preset => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setValue('message', preset.text)}
                    className="text-xs px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-white/15 border border-white/10 text-white/75 hover:text-white transition-colors"
                  >
                    + {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <TextArea
              label="Birthday Message"
              placeholder="Write your heartfelt birthday message..."
              value={values.message}
              onChange={value => setValue('message', value)}
              error={errors.message}
              required
              rows={4}
              maxLength={500}
              hint="Share your wishes, inside jokes, or favorite memories"
            />
          </div>

          <motion.button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting || !isValid}
            className={`w-full py-4 px-6 rounded-2xl font-bold text-white transition-all duration-300 relative overflow-hidden group flex items-center justify-center gap-2.5 ${isSubmitting || !isValid
              ? 'bg-white/10 text-white/40 border border-white/10 cursor-not-allowed'
              : `bg-gradient-to-r ${vibe.accentGradient} shadow-xl hover:shadow-2xl`
              }`}
            whileHover={!isSubmitting && isValid ? { scale: 1.015, y: -1 } : {}}
            whileTap={!isSubmitting && isValid ? { scale: 0.985 } : {}}
          >
            {isSubmitting ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Packaging Your Surprise…</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                <span>Create & Generate Share Link</span>
              </>
            )}
          </motion.button>
        </div>
      </motion.div>

      {/* Live Interactive Wish Preview */}
      <motion.div
        className="lg:col-span-5 lg:sticky lg:top-24 space-y-4"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <div className="studio-glass rounded-3xl p-5 sm:p-6 border border-white/15">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-white/60">
              <Eye className="w-3.5 h-3.5 text-pink-300" />
              <span>Live Recipient Preview</span>
            </div>
            <div className="flex gap-1 bg-white/5 p-1 rounded-xl border border-white/10">
              {(['unfolded', 'sealed'] as const).map(mode => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setPreviewMode(mode)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium capitalize transition-all ${previewMode === mode ? 'bg-white/15 text-white' : 'text-white/50 hover:text-white'
                    }`}
                >
                  {mode === 'unfolded' ? 'Card View' : 'Gift Reveal'}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden border border-white/15 bg-gradient-to-br from-[#140a2b] via-[#1c0f38] to-[#0f172a] p-6 min-h-[380px] flex flex-col justify-center relative">
            <div className="absolute -top-16 -right-16 w-40 h-40 rounded-full bg-pink-500/20 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-16 -left-16 w-40 h-40 rounded-full bg-violet-500/20 blur-3xl pointer-events-none" />

            <AnimatePresence exitBeforeEnter>
              {previewMode === 'sealed' ? (
                <motion.div
                  key="sealed"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="relative z-10 text-center space-y-4 py-6"
                >
                  <motion.div
                    className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-tr from-pink-500 via-fuchsia-500 to-violet-500 flex items-center justify-center shadow-2xl shadow-pink-500/30"
                    animate={{ y: [0, -6, 0], rotate: [0, 3, -3, 0] }}
                    transition={{ duration: 3, repeat: Infinity }}
                  >
                    <Gift className="w-9 h-9 text-white" />
                  </motion.div>
                  <div>
                    <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-pink-200/70">
                      Surprise Delivery
                    </p>
                    <h3 className="font-display text-2xl font-bold text-white mt-1">
                      For {values.toName.trim() || 'Your Favorite Person'}
                    </h3>
                    <p className="text-xs text-white/60 mt-1">
                      From {values.fromName.trim() || 'Someone Special'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPreviewMode('unfolded')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-slate-950 font-semibold text-xs shadow-lg hover:scale-105 transition-transform"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-pink-600" />
                    Tap to Unfold Wish
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key="unfolded"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="relative z-10 text-center space-y-4"
                >
                  {profileImage ? (
                    <div className="relative w-24 h-24 mx-auto">
                      <div className="absolute -inset-1.5 rounded-full bg-gradient-to-tr from-pink-500 to-violet-500 blur-md opacity-70" />
                      <img
                        src={profileImage}
                        alt="Portrait preview"
                        className="relative w-24 h-24 rounded-full object-cover border-2 border-white/60 shadow-xl"
                      />
                    </div>
                  ) : (
                    <div className="w-20 h-20 mx-auto rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-white/40">
                      <Cake className="w-8 h-8" />
                    </div>
                  )}

                  <div>
                    <div className="text-xs font-mono uppercase tracking-[0.22em] text-pink-300/80">
                      Happy Birthday
                    </div>
                    <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-0.5 break-words">
                      {values.toName.trim() || 'Birthday Star'}!
                    </h3>
                  </div>

                  {journeyPreviewUrls.length > 0 && (
                    <div className="flex justify-center gap-1.5 pt-1">
                      {journeyPreviewUrls.map((url, idx) => (
                        <img
                          key={idx}
                          src={url}
                          alt={`Memory ${idx + 1}`}
                          className="w-11 h-11 rounded-xl object-cover border border-white/25 shadow-md"
                        />
                      ))}
                    </div>
                  )}

                  <div className="p-4 rounded-2xl bg-white/[0.06] border border-white/10 text-left">
                    <p className="text-sm text-white/85 italic leading-relaxed break-words">
                      "{values.message.trim() || 'Your heartfelt birthday message will appear right here with shimmering confetti...'}"
                    </p>
                    <p className="text-xs font-semibold text-amber-300 mt-3 flex items-center gap-1">
                      <Heart className="w-3 h-3 fill-amber-300" />
                      From {values.fromName.trim() || 'You'}
                    </p>
                  </div>

                  {selectedSong && (
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs text-white/85 max-w-full">
                      <Music className="w-3.5 h-3.5 text-pink-300 flex-shrink-0 animate-pulse" />
                      <span className="truncate">
                        {selectedSong.title} — {selectedSong.artist}
                      </span>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <motion.button
            type="button"
            onClick={() => setShow3DPreview(true)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="mt-4 w-full py-3 px-4 rounded-2xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <Maximize2 className="w-4 h-4 text-pink-300" />
            <span>Launch Full 3D World Preview</span>
          </motion.button>
        </div>
      </motion.div>

      {show3DPreview &&
        typeof document !== 'undefined' &&
        createPortal(
          <Suspense
            fallback={
              <div className="fixed inset-0 z-[90] bg-[#05030e] flex items-center justify-center text-white/80 text-sm">
                Loading 3D birthday world…
              </div>
            }
          >
            <CelebrationScreen
              isPreview
              onClosePreview={() => setShow3DPreview(false)}
              wish={{
                id: 'preview',
                from: values.fromName.trim() || 'Someone Special',
                to: values.toName.trim() || 'Birthday Star',
                message:
                  values.message.trim() ||
                  'Wishing you an unforgettable birthday filled with laughter, wonder, and everything you dream of!',
                imageUrl: profileImage || undefined,
                journeyImages: journeyPreviewUrls,
                song: selectedSong,
                date: new Date().toLocaleString(),
                timestamp: Date.now(),
              }}
            />
          </Suspense>,
          document.body
        )}
    </div>
  );
};

export default WishForm;
