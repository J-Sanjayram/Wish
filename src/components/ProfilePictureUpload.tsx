import React, { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Scissors, Check, Crop, Maximize2 } from 'lucide-react';
import Cropper from 'react-easy-crop';
import { useToast } from '../context/ToastContext';

interface ProfilePictureUploadProps {
  userType: 'groom' | 'bride' | 'birthday';
  onImageProcessed: (processedImage: string) => void;
  className?: string;
}

const getCroppedImg = (imageSrc: string, crop: any, asPng: boolean = true): Promise<string> => {
  return new Promise(resolve => {
    const image = new Image();
    image.src = imageSrc;
    image.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(crop.width));
      canvas.height = Math.max(1, Math.round(crop.height));
      const ctx = canvas.getContext('2d');

      ctx?.drawImage(
        image,
        crop.x,
        crop.y,
        crop.width,
        crop.height,
        0,
        0,
        canvas.width,
        canvas.height
      );

      resolve(canvas.toDataURL(asPng ? 'image/png' : 'image/jpeg', 0.94));
    };
  });
};

type AspectMode = 'original' | '3:4' | '1:1' | '16:9';

export const ProfilePictureUpload: React.FC<ProfilePictureUploadProps> = ({
  userType,
  onImageProcessed,
  className = '',
}) => {
  const isWedding = userType === 'groom' || userType === 'bride';

  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [naturalDims, setNaturalDims] = useState<{ w: number; h: number } | null>(null);
  const [croppedImage, setCroppedImage] = useState<string | null>(null);
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [isProcessingBg, setIsProcessingBg] = useState(false);
  const [bgProgress, setBgProgress] = useState(0);
  const [showCropper, setShowCropper] = useState(false);
  const [aspectMode, setAspectMode] = useState<AspectMode>(isWedding ? 'original' : '1:1');

  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(isWedding ? 1 : 1.2);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<any>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const { showToast } = useToast();

  const handleImageUpload = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;
      if (file.size <= 5 * 1024 * 1024) {
        const reader = new FileReader();
        reader.onload = e => {
          const dataUrl = e.target?.result as string;
          const probe = new Image();
          probe.onload = () => {
            setNaturalDims({ w: probe.naturalWidth || 1, h: probe.naturalHeight || 1 });
          };
          probe.src = dataUrl;
          setOriginalImage(dataUrl);
          setShowCropper(true);
          setCroppedImage(null);
          setProcessedImage(null);
          setZoom(isWedding ? 1 : 1.2);
          setCrop({ x: 0, y: 0 });
        };
        reader.readAsDataURL(file);
      } else {
        showToast('File is too large', { description: 'Please choose an image under 5MB.', variant: 'error' });
      }
    },
    [showToast, isWedding]
  );

  const onCropComplete = useCallback((_: any, croppedPixels: any) => {
    setCroppedAreaPixels(croppedPixels);
  }, []);

  const currentAspect = (() => {
    if (aspectMode === 'original' && naturalDims) return naturalDims.w / naturalDims.h;
    if (aspectMode === '3:4') return 3 / 4;
    if (aspectMode === '16:9') return 16 / 9;
    return 1;
  })();

  const handleCropDone = useCallback(async () => {
    if (!originalImage || !croppedAreaPixels) return;
    const croppedImg = await getCroppedImg(originalImage, croppedAreaPixels, true);
    setCroppedImage(croppedImg);
    setShowCropper(false);
    onImageProcessed(croppedImg);
  }, [originalImage, croppedAreaPixels, onImageProcessed]);

  const handleUseFullOriginal = useCallback(() => {
    if (!originalImage) return;
    setCroppedImage(originalImage);
    setShowCropper(false);
    onImageProcessed(originalImage);
    showToast('Using full original canvas dimensions', { variant: 'info' });
  }, [originalImage, onImageProcessed, showToast]);

  const removeBackground = useCallback(async () => {
    if (!croppedImage) return;
    setIsProcessingBg(true);
    setBgProgress(0);

    const totalTime = 60000;
    const interval = 100;
    let elapsed = 0;

    const progressInterval = setInterval(() => {
      elapsed += interval;
      const progress = Math.min((elapsed / totalTime) * 100, 90);
      setBgProgress(Math.floor(progress));
    }, interval);

    try {
      const { removeBackground } = await import('@imgly/background-removal');
      const blob = await removeBackground(croppedImage);
      setBgProgress(100);
      const processedImg = URL.createObjectURL(blob);
      setProcessedImage(processedImg);
      onImageProcessed(processedImg);
    } catch {
      setBgProgress(100);
      setProcessedImage(croppedImage);
      onImageProcessed(croppedImage);
    } finally {
      clearInterval(progressInterval);
      setTimeout(() => {
        setIsProcessingBg(false);
        setBgProgress(0);
      }, 500);
    }
  }, [croppedImage, onImageProcessed]);

  const reset = useCallback(() => {
    setOriginalImage(null);
    setNaturalDims(null);
    setCroppedImage(null);
    setProcessedImage(null);
    setShowCropper(false);
    setCrop({ x: 0, y: 0 });
    setZoom(isWedding ? 1 : 1.2);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, [isWedding]);

  const getUserTypeLabel = () => {
    switch (userType) {
      case 'groom':
        return 'Groom (Hero)';
      case 'bride':
        return 'Bride (Heroine)';
      case 'birthday':
        return 'Birthday Person';
      default:
        return 'Profile';
    }
  };

  return (
    <div className={`space-y-4 ${className}`}>
      <div className="text-center">
        <h3 className="text-base font-semibold text-white mb-1">{getUserTypeLabel()} Photo</h3>
        <p className="text-white/60 text-xs">
          {isWedding ? 'Supports original size or custom framing' : 'Upload and crop your photo'}
        </p>
      </div>

      {!originalImage ? (
        <motion.div
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-white/30 rounded-2xl p-7 text-center cursor-pointer hover:border-white/55 transition-all duration-300 bg-white/[0.04] hover:bg-white/[0.08]"
          whileHover={{ scale: 1.015 }}
          whileTap={{ scale: 0.985 }}
        >
          <Upload className="w-10 h-10 text-white/70 mx-auto mb-3" />
          <p className="text-white/90 text-sm mb-1 font-medium">Upload {getUserTypeLabel()}</p>
          <p className="text-white/55 text-xs">JPG, PNG, WebP up to 5MB</p>
        </motion.div>
      ) : (
        <div className="space-y-4">
          <AnimatePresence>
            {showCropper && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-white/[0.08] rounded-2xl p-4 sm:p-5 backdrop-blur-md border border-white/20 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-white font-semibold text-sm">Frame {getUserTypeLabel()}</h4>
                  {naturalDims && (
                    <span className="text-[11px] font-mono text-white/60">
                      Original: {naturalDims.w}×{naturalDims.h}px
                    </span>
                  )}
                </div>

                {isWedding && (
                  <div className="flex flex-wrap gap-1.5">
                    {([
                      { id: 'original', label: 'Original Ratio' },
                      { id: '3:4', label: 'Portrait 3:4' },
                      { id: '1:1', label: 'Square 1:1' },
                      { id: '16:9', label: 'Wide 16:9' },
                    ] as { id: AspectMode; label: string }[]).map(opt => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setAspectMode(opt.id)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
                          aspectMode === opt.id
                            ? 'bg-amber-400 text-slate-950 border-amber-300 font-semibold'
                            : 'bg-white/5 text-white/75 border-white/15 hover:bg-white/10'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}

                <div className="relative h-72 bg-black/40 rounded-xl overflow-hidden border border-white/10">
                  <Cropper
                    image={originalImage}
                    crop={crop}
                    zoom={zoom}
                    aspect={currentAspect}
                    onCropChange={setCrop}
                    onZoomChange={setZoom}
                    onCropComplete={onCropComplete}
                    cropShape={!isWedding && aspectMode === '1:1' ? 'round' : 'rect'}
                    showGrid={isWedding}
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  {isWedding && (
                    <button
                      type="button"
                      onClick={handleUseFullOriginal}
                      className="flex-1 min-w-[140px] bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-lg hover:scale-[1.02] transition-transform"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                      Keep Full Original
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleCropDone}
                    className="flex-1 min-w-[120px] bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 shadow-lg hover:scale-[1.02] transition-transform"
                  >
                    <Crop className="w-3.5 h-3.5" />
                    Apply Frame
                  </button>
                  <button
                    type="button"
                    onClick={reset}
                    className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-medium transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {croppedImage && (
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white/[0.08] border border-white/15 rounded-2xl p-4"
            >
              <div className="flex flex-col sm:flex-row gap-4 items-center">
                <div className="relative flex-shrink-0">
                  {isWedding ? (
                    <img
                      src={processedImage || croppedImage}
                      alt="Preview"
                      className={`max-h-36 w-auto max-w-[160px] object-contain rounded-xl border border-amber-300/40 ${
                        processedImage ? 'bg-transparent drop-shadow-[0_12px_16px_rgba(0,0,0,0.45)]' : 'bg-transparent shadow-xl'
                      }`}
                    />
                  ) : (
                    <img
                      src={processedImage || croppedImage}
                      alt="Cropped"
                      className="w-28 h-28 object-cover rounded-full border-2 border-white/50 shadow-2xl"
                    />
                  )}
                  {processedImage && (
                    <div className="absolute -top-2 -right-2 bg-emerald-500 text-white rounded-full p-1.5 shadow-lg border border-white/40">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>

                <div className="flex-1 w-full space-y-2">
                  <button
                    type="button"
                    onClick={removeBackground}
                    disabled={isProcessingBg}
                    className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 disabled:opacity-50 text-white py-2 px-3 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-2"
                  >
                    {isProcessingBg ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Removing BG… {bgProgress}%
                      </>
                    ) : (
                      <>
                        <Scissors className="w-3.5 h-3.5" />
                        Remove Background (AI)
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={reset}
                    className="w-full bg-white/10 hover:bg-white/20 text-white/85 py-2 px-3 rounded-xl text-xs font-medium transition-colors"
                  >
                    Replace Photo
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageUpload}
        className="hidden"
      />
    </div>
  );
};