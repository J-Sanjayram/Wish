import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Upload, Download, Trash2, Scissors, Sparkles, Lock, Layers, RotateCcw } from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import { useToast } from '../context/ToastContext';

type BackdropOption = {
  id: string;
  label: string;
  type: 'transparent' | 'solid' | 'gradient';
  value: string;
  gradientColors?: [string, string];
  previewClass: string;
};

const BACKDROPS: BackdropOption[] = [
  { id: 'transparent', label: 'Transparent', type: 'transparent', value: 'transparent', previewClass: 'checkerboard-bg' },
  { id: 'white', label: 'Studio White', type: 'solid', value: '#ffffff', previewClass: 'bg-white' },
  { id: 'obsidian', label: 'Obsidian', type: 'solid', value: '#09090b', previewClass: 'bg-zinc-950' },
  {
    id: 'violet',
    label: 'Aurora Dusk',
    type: 'gradient',
    value: 'linear-gradient(135deg, #6366f1, #ec4899)',
    gradientColors: ['#6366f1', '#ec4899'],
    previewClass: 'bg-gradient-to-br from-indigo-500 to-pink-500',
  },
  {
    id: 'emerald',
    label: 'Mint Glow',
    type: 'gradient',
    value: 'linear-gradient(135deg, #10b981, #06b6d4)',
    gradientColors: ['#10b981', '#06b6d4'],
    previewClass: 'bg-gradient-to-br from-emerald-500 to-cyan-500',
  },
  {
    id: 'sunset',
    label: 'Warm Peach',
    type: 'gradient',
    value: 'linear-gradient(135deg, #f97316, #fb7185)',
    gradientColors: ['#f97316', '#fb7185'],
    previewClass: 'bg-gradient-to-br from-orange-500 to-rose-400',
  },
];

const RemoveBackground: React.FC = () => {
  const { vibe } = useStudio();
  const { showToast } = useToast();

  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [splitPos, setSplitPos] = useState(50);
  const [viewMode, setViewMode] = useState<'split' | 'cutout'>('split');
  const [selectedBackdrop, setSelectedBackdrop] = useState<string>('transparent');
  const [customColor, setCustomColor] = useState('#3b82f6');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const processedUrlRef = useRef<string | null>(null);

  const loadFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith('image/')) {
        showToast('Unsupported file', { description: 'Please upload a JPG, PNG, or WebP image.', variant: 'error' });
        return;
      }
      if (processedUrlRef.current) {
        URL.revokeObjectURL(processedUrlRef.current);
        processedUrlRef.current = null;
      }
      const reader = new FileReader();
      reader.onload = e => {
        setOriginalImage(e.target?.result as string);
        setProcessedImage(null);
        setSplitPos(50);
      };
      reader.readAsDataURL(file);
    },
    [showToast]
  );

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            loadFile(file);
            showToast('Image pasted from clipboard');
            break;
          }
        }
      }
    };
    document.addEventListener('paste', onPaste);
    return () => document.removeEventListener('paste', onPaste);
  }, [loadFile, showToast]);

  useEffect(() => {
    return () => {
      if (processedUrlRef.current) {
        URL.revokeObjectURL(processedUrlRef.current);
      }
    };
  }, []);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) loadFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) loadFile(file);
  };

  const processImage = async () => {
    if (!originalImage) return;

    setIsProcessing(true);
    setProgress(8);

    const progressInterval = setInterval(() => {
      setProgress(prev => (prev < 90 ? prev + 3 : prev));
    }, 350);

    try {
      const { removeBackground } = await import('@imgly/background-removal');
      const response = await fetch(originalImage);
      const blob = await response.blob();
      const resultBlob = await removeBackground(blob);

      if (processedUrlRef.current) {
        URL.revokeObjectURL(processedUrlRef.current);
      }
      const url = URL.createObjectURL(resultBlob);
      processedUrlRef.current = url;
      setProcessedImage(url);
      setProgress(100);
      showToast('Background removed!', { description: 'Drag the comparison slider or pick a backdrop.' });
    } catch (error) {
      console.error('Error:', error);
      showToast('Background removal failed', {
        description: 'Could not process this image in browser. Please try another photo.',
        variant: 'error',
      });
    } finally {
      clearInterval(progressInterval);
      setTimeout(() => {
        setIsProcessing(false);
        setProgress(0);
      }, 400);
    }
  };

  const downloadImage = async () => {
    if (!processedImage) return;

    if (selectedBackdrop === 'transparent') {
      const link = document.createElement('a');
      link.download = 'unfoldly-cutout.png';
      link.href = processedImage;
      link.click();
      showToast('Downloaded transparent PNG');
      return;
    }

    // Composite onto chosen backdrop via Canvas
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d')!;

      if (selectedBackdrop === 'custom') {
        ctx.fillStyle = customColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      } else {
        const preset = BACKDROPS.find(b => b.id === selectedBackdrop);
        if (preset?.type === 'solid') {
          ctx.fillStyle = preset.value;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        } else if (preset?.type === 'gradient' && preset.gradientColors) {
          const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
          grad.addColorStop(0, preset.gradientColors[0]);
          grad.addColorStop(1, preset.gradientColors[1]);
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
      }

      ctx.drawImage(img, 0, 0);
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `unfoldly-studio-${selectedBackdrop}.png`;
      link.href = dataUrl;
      link.click();
      showToast('Downloaded studio composite PNG');
    };
    img.src = processedImage;
  };

  const resetImages = () => {
    if (processedUrlRef.current) {
      URL.revokeObjectURL(processedUrlRef.current);
      processedUrlRef.current = null;
    }
    setOriginalImage(null);
    setProcessedImage(null);
    setSelectedBackdrop('transparent');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const activeBackdropStyle = (): React.CSSProperties => {
    if (selectedBackdrop === 'custom') return { backgroundColor: customColor };
    const preset = BACKDROPS.find(b => b.id === selectedBackdrop);
    if (!preset || preset.type === 'transparent') return {};
    if (preset.type === 'solid') return { backgroundColor: preset.value };
    return { backgroundImage: preset.value };
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-12">
      {/* Studio Header */}
      <motion.div
        className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8"
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div>
          <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.22em] text-sky-300/85 mb-2">
            <Scissors className="w-3.5 h-3.5" /> On-Device Neural AI
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
            AI Background Studio
          </h1>
          <p className="text-white/60 text-sm sm:text-base mt-1">
            Cut out subjects, compare before &amp; after, and swap backdrops — 100% inside your browser.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-500/10 border border-emerald-400/25 text-emerald-200 text-xs self-start md:self-auto">
          <Lock className="w-3.5 h-3.5" />
          <span>Zero server upload · Paste Ctrl+V supported</span>
        </div>
      </motion.div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageUpload}
        className="hidden"
      />

      {!originalImage ? (
        <motion.div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={e => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className={`studio-glass rounded-3xl p-12 sm:p-20 text-center cursor-pointer border-2 border-dashed transition-all duration-300 ${isDragging
            ? 'border-sky-400 bg-sky-500/15 scale-[1.01]'
            : 'border-white/20 hover:border-white/40 hover:bg-white/[0.06]'
            }`}
        >
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-sky-400 to-indigo-500 flex items-center justify-center mx-auto mb-5 shadow-xl">
            <Upload className="w-8 h-8 text-white" />
          </div>
          <h2 className="font-display text-2xl font-bold text-white mb-2">
            Drop an image, click to browse, or paste (⌘V)
          </h2>
          <p className="text-white/55 text-sm mb-6">
            Supports JPG, PNG, WebP · Processed locally via WebAssembly / ONNX
          </p>
          <span className={`inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r ${vibe.accentGradient} text-white text-sm font-semibold shadow-lg`}>
            <Sparkles className="w-4 h-4" /> Select Image
          </span>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Main Interactive Canvas */}
          <div className="lg:col-span-8 studio-glass rounded-3xl p-5 sm:p-6 border border-white/15 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {processedImage ? (
                  <div className="flex gap-1 bg-white/5 p-1 rounded-xl border border-white/10">
                    <button
                      type="button"
                      onClick={() => setViewMode('split')}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${viewMode === 'split' ? 'bg-white/15 text-white' : 'text-white/50 hover:text-white'
                        }`}
                    >
                      Before / After Split
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('cutout')}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${viewMode === 'cutout' ? 'bg-white/15 text-white' : 'text-white/50 hover:text-white'
                        }`}
                    >
                      Cutout Result
                    </button>
                  </div>
                ) : (
                  <span className="text-xs font-mono uppercase tracking-wider text-white/60">
                    Source Preview
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={resetImages}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-rose-500/20 border border-white/10 hover:border-rose-400/40 text-xs text-white/75 hover:text-rose-200 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" /> New Image
              </button>
            </div>

            {/* Canvas Stage */}
            <div
              className={`relative rounded-2xl overflow-hidden border border-white/15 min-h-[340px] sm:min-h-[440px] flex items-center justify-center ${processedImage && selectedBackdrop === 'transparent' ? 'checkerboard-bg' : 'bg-black/30'
                }`}
              style={processedImage && selectedBackdrop !== 'transparent' ? activeBackdropStyle() : undefined}
            >
              {!processedImage ? (
                <img
                  src={originalImage}
                  alt="Original"
                  className="max-h-[460px] w-auto object-contain select-none"
                />
              ) : viewMode === 'cutout' ? (
                <img
                  src={processedImage}
                  alt="Processed cutout"
                  className="max-h-[460px] w-auto object-contain select-none"
                />
              ) : (
                <div className="relative w-full h-[380px] sm:h-[460px] flex items-center justify-center select-none">
                  {/* Processed Cutout Base */}
                  <img
                    src={processedImage}
                    alt="Cutout"
                    className="max-h-full max-w-full object-contain pointer-events-none"
                  />
                  {/* Original Overlaid & Clipped */}
                  <div
                    className="absolute inset-0 flex items-center justify-center overflow-hidden bg-slate-950/90"
                    style={{ clipPath: `inset(0 ${100 - splitPos}% 0 0)` }}
                  >
                    <img
                      src={originalImage}
                      alt="Original"
                      className="max-h-full max-w-full object-contain pointer-events-none"
                    />
                  </div>
                  {/* Divider Handle */}
                  <div
                    className="absolute inset-y-0 w-0.5 bg-white shadow-[0_0_12px_rgba(255,255,255,0.9)] pointer-events-none"
                    style={{ left: `${splitPos}%` }}
                  >
                    <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white text-slate-900 flex items-center justify-center text-xs font-bold shadow-xl">
                      ↔
                    </div>
                  </div>
                  <span className="absolute top-3 left-3 text-[10px] font-mono px-2 py-0.5 rounded-md bg-black/70 text-white/85">
                    Original
                  </span>
                  <span className="absolute top-3 right-3 text-[10px] font-mono px-2 py-0.5 rounded-md bg-black/70 text-emerald-300">
                    Cutout
                  </span>
                </div>
              )}

              {/* Scanning Beam Overlay during Inference */}
              {isProcessing && (
                <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm flex flex-col items-center justify-center gap-4 z-20">
                  <motion.div
                    className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-sky-400 to-transparent shadow-[0_0_24px_rgba(56,189,248,0.9)]"
                    animate={{ top: ['5%', '95%', '5%'] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                  />
                  <div className="w-12 h-12 rounded-2xl bg-sky-500/20 border border-sky-400/40 flex items-center justify-center">
                    <div className="w-6 h-6 border-2 border-sky-300/30 border-t-sky-300 rounded-full animate-spin" />
                  </div>
                  <div className="text-center">
                    <p className="text-white font-semibold text-sm">Isolating Subject… {progress}%</p>
                    <p className="text-white/55 text-xs mt-1">First run loads the AI model into browser cache</p>
                  </div>
                </div>
              )}
            </div>

            {processedImage && viewMode === 'split' && (
              <div className="flex items-center gap-3 pt-1">
                <span className="text-[11px] font-mono text-white/50">Original</span>
                <input
                  type="range"
                  min={5}
                  max={95}
                  value={splitPos}
                  onChange={e => setSplitPos(Number(e.target.value))}
                  className="flex-1 accent-sky-400 cursor-pointer"
                  aria-label="Compare original and cutout"
                />
                <span className="text-[11px] font-mono text-emerald-300">Cutout</span>
              </div>
            )}
          </div>

          {/* Right Controls Panel */}
          <div className="lg:col-span-4 space-y-5">
            {!processedImage ? (
              <div className="studio-glass rounded-3xl p-6 border border-white/15 space-y-5">
                <h2 className="font-display text-xl font-bold text-white">Ready to Cut Out</h2>
                <p className="text-sm text-white/65 leading-relaxed">
                  Our local AI neural network runs directly in your browser tab — nothing ever touches a remote server.
                </p>

                <motion.button
                  type="button"
                  onClick={processImage}
                  disabled={isProcessing}
                  whileHover={!isProcessing ? { scale: 1.02 } : {}}
                  whileTap={!isProcessing ? { scale: 0.98 } : {}}
                  className={`w-full py-4 rounded-2xl bg-gradient-to-r ${vibe.accentGradient} text-white font-bold text-base shadow-xl flex items-center justify-center gap-2.5 disabled:opacity-50`}
                >
                  <Scissors className="w-5 h-5" />
                  <span>{isProcessing ? `Processing ${progress}%…` : 'Remove Background'}</span>
                </motion.button>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="studio-glass rounded-3xl p-6 border border-white/15 space-y-6"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-white/60 mb-3">
                    <Layers className="w-3.5 h-3.5 text-sky-300" />
                    <span>Studio Backdrop</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2.5">
                    {BACKDROPS.map(b => {
                      const active = selectedBackdrop === b.id;
                      return (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => setSelectedBackdrop(b.id)}
                          className={`p-2 rounded-xl border text-center transition-all ${active
                            ? 'border-sky-400 bg-white/15 ring-1 ring-sky-400/40'
                            : 'border-white/10 bg-white/[0.04] hover:border-white/25'
                            }`}
                        >
                          <div className={`w-full h-8 rounded-lg mb-1.5 border border-white/15 ${b.previewClass}`} />
                          <span className="text-[11px] text-white/80 font-medium block truncate">{b.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Custom color option */}
                  <div className="mt-3 flex items-center gap-3 p-2.5 rounded-xl bg-white/[0.04] border border-white/10">
                    <input
                      type="color"
                      value={customColor}
                      onChange={e => {
                        setCustomColor(e.target.value);
                        setSelectedBackdrop('custom');
                      }}
                      className="w-8 h-8 rounded-lg bg-transparent border border-white/20 cursor-pointer"
                    />
                    <button
                      type="button"
                      onClick={() => setSelectedBackdrop('custom')}
                      className="text-left flex-1"
                    >
                      <div className="text-xs font-semibold text-white">Custom Solid Color</div>
                      <div className="text-[11px] font-mono text-white/50">{customColor}</div>
                    </button>
                  </div>
                </div>

                <div className="space-y-2.5 pt-2 border-t border-white/10">
                  <motion.button
                    type="button"
                    onClick={downloadImage}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold text-sm shadow-xl flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    <span>
                      {selectedBackdrop === 'transparent' ? 'Download Transparent PNG' : 'Download Composite PNG'}
                    </span>
                  </motion.button>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/75 hover:text-white text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Try Another Photo
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default RemoveBackground;
