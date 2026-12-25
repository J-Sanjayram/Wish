import React, { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Upload,
  Image as ImageIcon,
  X,
  ChevronRight,
  ChevronLeft,
  Lock,
  FileText,
  Download,
  RotateCcw,
  RotateCw,
  FlipHorizontal,
  FlipVertical,
  Sliders,
  Sparkles,
  Zap,
  Check,
} from 'lucide-react';
import Navigation from './Navigation';
import AnimatedBackground from './AnimatedBackground';
import Footer from './Footer';
import { useStudio } from '../context/StudioContext';
import { useToast } from '../context/ToastContext';

type Unit = 'px' | 'cm' | 'mm' | 'inch';
type OutputFormat = 'jpg' | 'png' | 'webp' | 'pdf';
const DPI = 96;

const toPx = (val: number, unit: Unit) => {
  if (unit === 'px') return Math.max(1, Math.round(val));
  if (unit === 'cm') return Math.max(1, Math.round((val * DPI) / 2.54));
  if (unit === 'mm') return Math.max(1, Math.round((val * DPI) / 25.4));
  return Math.max(1, Math.round(val * DPI));
};

const fromPx = (px: number, unit: Unit): number => {
  if (unit === 'px') return px;
  if (unit === 'cm') return +((px * 2.54) / DPI).toFixed(2);
  if (unit === 'mm') return +((px * 25.4) / DPI).toFixed(1);
  return +(px / DPI).toFixed(2);
};

const PRESETS = [
  { label: 'Passport', w: 413, h: 531 },
  { label: '35×45mm', w: 132, h: 170 },
  { label: 'Signature', w: 300, h: 80 },
  { label: 'Square', w: 1080, h: 1080 },
  { label: 'HD', w: 1280, h: 720 },
  { label: 'Full HD', w: 1920, h: 1080 },
  { label: 'A4', w: 794, h: 1123 },
];

type ToolMode = 'compress' | 'resize' | 'both';

export interface ImageFile {
  id: string;
  file: File;
  preview: string;
  width: number;
  height: number;
  name: string;
  size: number;
}

type Step = 1 | 2 | 3 | 4;

const STEPS = [
  { n: 1 as Step, label: 'Files' },
  { n: 2 as Step, label: 'Specs' },
  { n: 3 as Step, label: 'Darkroom' },
  { n: 4 as Step, label: 'Export' },
];

const formatBytes = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const PhotoResizerPage: React.FC = () => {
  const navigate = useNavigate();
  const { vibe } = useStudio();
  const { showToast } = useToast();

  const [step, setStep] = useState<Step>(1);
  const [images, setImages] = useState<ImageFile[]>([]);
  const [activeImageId, setActiveImageId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [unit, setUnit] = useState<Unit>('px');
  const [resizeWidth, setResizeWidth] = useState('');
  const [resizeHeight, setResizeHeight] = useState('');
  const [lockAspect, setLockAspect] = useState(true);
  const [outputFormat, setOutputFormat] = useState<OutputFormat>('jpg');
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [activeFilter, setActiveFilter] = useState(0);
  const [toolMode, setToolMode] = useState<ToolMode | null>('both');
  const [compressTarget, setCompressTarget] = useState('');
  const [compressUnit, setCompressUnit] = useState<'kb' | 'mb'>('kb');

  const [compareMode, setCompareMode] = useState<'live' | 'split'>('live');
  const [splitPos, setSplitPos] = useState(50);
  const [estimatedBytes, setEstimatedBytes] = useState<number | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const selected = images.find(i => i.id === activeImageId) || images[0] || null;

  const FILTERS = [
    { name: 'Original', style: '' },
    { name: 'Monochrome', style: 'grayscale(100%)' },
    { name: 'Sepia', style: 'sepia(80%)' },
    { name: 'Film', style: 'sepia(35%) contrast(112%) brightness(95%)' },
    { name: 'Cool', style: 'hue-rotate(180deg) saturate(115%)' },
    { name: 'Warm', style: 'hue-rotate(-18deg) saturate(128%)' },
    { name: 'Matte', style: 'brightness(108%) contrast(90%) saturate(75%)' },
    { name: 'Vivid', style: 'saturate(175%) contrast(110%)' },
  ];

  const filterStyle = `brightness(${brightness}%) contrast(${contrast}%)${
    FILTERS[activeFilter].style ? ' ' + FILTERS[activeFilter].style : ''
  }`;

  const handleNavigate = (page: string) => {
    const map: Record<string, string> = {
      home: '/',
      'birthday-wishes': '/tools/birthday-wishes',
      'marriage-invitation': '/tools/marriage-invitation',
      'remove-background': '/tools/remove-background',
      'photo-resizer': '/tools/photo-resizer',
      manage: '/manage',
      about: '/about',
      contact: '/contact',
      privacy: '/privacy',
      terms: '/terms',
    };
    navigate(map[page] || '/');
  };

  const handleWidthChange = (val: string) => {
    setResizeWidth(val);
    if (lockAspect && selected && val && Number(val) > 0) {
      const pxW = toPx(Number(val), unit);
      setResizeHeight(fromPx(Math.round((pxW * selected.height) / selected.width), unit).toString());
    }
  };

  const handleHeightChange = (val: string) => {
    setResizeHeight(val);
    if (lockAspect && selected && val && Number(val) > 0) {
      const pxH = toPx(Number(val), unit);
      setResizeWidth(fromPx(Math.round((pxH * selected.width) / selected.height), unit).toString());
    }
  };

  const handleUnitChange = (u: Unit) => {
    if (selected) {
      const wPx = resizeWidth ? toPx(Number(resizeWidth), unit) : selected.width;
      const hPx = resizeHeight ? toPx(Number(resizeHeight), unit) : selected.height;
      setResizeWidth(fromPx(wPx, u).toString());
      setResizeHeight(fromPx(hPx, u).toString());
    }
    setUnit(u);
  };

  const loadImage = (file: File): Promise<ImageFile> =>
    new Promise(resolve => {
      const reader = new FileReader();
      reader.onload = e => {
        const img = new window.Image();
        img.onload = () =>
          resolve({
            id: Math.random().toString(36).slice(2),
            file,
            preview: e.target?.result as string,
            width: img.naturalWidth,
            height: img.naturalHeight,
            name: file.name,
            size: file.size,
          });
        img.src = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    });

  const handleFiles = useCallback(
    async (files: FileList | File[]) => {
      const arr = Array.from(files).filter(f => f.type.startsWith('image/') && f.size <= 25 * 1024 * 1024);
      if (arr.length === 0) {
        showToast('No supported images selected', { description: 'Max 25MB · JPG, PNG, WebP', variant: 'error' });
        return;
      }
      const loaded = await Promise.all(arr.map(loadImage));
      setImages(prev => {
        const next = [...prev, ...loaded];
        return next;
      });
      setActiveImageId(prev => prev || loaded[0].id);
      showToast(`Added ${loaded.length} image${loaded.length > 1 ? 's' : ''}`);
    },
    [showToast]
  );

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      const pasted: File[] = [];
      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/')) {
          const f = item.getAsFile();
          if (f) pasted.push(f);
        }
      }
      if (pasted.length > 0) handleFiles(pasted);
    };
    document.addEventListener('paste', onPaste);
    return () => document.removeEventListener('paste', onPaste);
  }, [handleFiles]);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  const removeImage = (id: string) => {
    setImages(prev => prev.filter(img => img.id !== id));
    if (activeImageId === id) setActiveImageId(null);
  };

  const canNext = step === 1 ? images.length > 0 : step === 2 ? toolMode !== null : step < 4;

  const getMimeType = (fmt: OutputFormat) => {
    if (fmt === 'png') return 'image/png';
    if (fmt === 'webp') return 'image/webp';
    return 'image/jpeg';
  };

  const processOne = useCallback(
    (img: ImageFile): Promise<string> =>
      new Promise(resolve => {
        const canvas = document.createElement('canvas');
        const targetW =
          (toolMode === 'resize' || toolMode === 'both') && resizeWidth ? toPx(Number(resizeWidth), unit) : img.width;
        const targetH =
          (toolMode === 'resize' || toolMode === 'both') && resizeHeight
            ? toPx(Number(resizeHeight), unit)
            : img.height;

        const isRotated90 = rotation === 90 || rotation === 270;
        canvas.width = isRotated90 ? targetH : targetW;
        canvas.height = isRotated90 ? targetW : targetH;

        const ctx = canvas.getContext('2d')!;
        if (outputFormat === 'jpg' || outputFormat === 'pdf') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.filter = filterStyle;

        const el = new window.Image();
        el.onload = () => {
          ctx.save();
          ctx.translate(canvas.width / 2, canvas.height / 2);
          ctx.rotate((rotation * Math.PI) / 180);
          ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
          ctx.drawImage(el, -targetW / 2, -targetH / 2, targetW, targetH);
          ctx.restore();

          const mime = getMimeType(outputFormat);
          if (mime === 'image/png') {
            resolve(canvas.toDataURL('image/png'));
            return;
          }

          let quality = 0.92;
          if ((toolMode === 'compress' || toolMode === 'both') && compressTarget && Number(compressTarget) > 0) {
            const targetBytes = Number(compressTarget) * (compressUnit === 'mb' ? 1024 * 1024 : 1024);
            let lo = 0.02;
            let hi = 1.0;
            for (let i = 0; i < 14; i++) {
              const mid = (lo + hi) / 2;
              const d = canvas.toDataURL(mime, mid);
              const bytes = Math.round(((d.length - d.indexOf(',') - 1) * 3) / 4);
              bytes > targetBytes ? (hi = mid) : (lo = mid);
            }
            quality = lo;
          }
          resolve(canvas.toDataURL(mime, quality));
        };
        el.src = img.preview;
      }),
    [toolMode, resizeWidth, resizeHeight, unit, rotation, flipH, flipV, filterStyle, outputFormat, compressTarget, compressUnit]
  );

  // Estimate output byte size cleanly on Step 3 & Step 4
  useEffect(() => {
    if (!selected || (step !== 3 && step !== 4)) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      const dataUrl = await processOne(selected);
      if (cancelled) return;
      const base64Len = dataUrl.length - dataUrl.indexOf(',') - 1;
      setEstimatedBytes(Math.round((base64Len * 3) / 4));
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [selected, step, processOne]);

  const ext = outputFormat === 'pdf' ? 'jpg' : outputFormat;

  const handleDownloadSingle = async () => {
    if (!selected) return;
    setIsExporting(true);
    try {
      const dataUrl = await processOne(selected);
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `${selected.name.replace(/\.[^.]+$/, '')}_unfoldly.${ext}`;
      a.click();
      showToast('Image exported!', { description: `Saved as ${ext.toUpperCase()}.` });
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadAll = async () => {
    if (images.length === 0) return;
    setIsExporting(true);
    try {
      const { default: JSZip } = await import('jszip');
      const zip = new JSZip();
      for (const img of images) {
        const dataUrl = await processOne(img);
        zip.file(`${img.name.replace(/\.[^.]+$/, '')}_unfoldly.${ext}`, dataUrl.split(',')[1], { base64: true });
      }
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'unfoldly_resized_images.zip';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast('Batch ZIP downloaded!', { description: `${images.length} images packed.` });
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (images.length === 0) return;
    setIsExporting(true);
    try {
      const { jsPDF } = await import('jspdf');
      const doc = new jsPDF();
      for (let i = 0; i < images.length; i++) {
        const dataUrl = await processOne(images[i]);
        if (i > 0) doc.addPage();
        doc.addImage(dataUrl, 'JPEG', 10, 10, 190, 0);
      }
      doc.save('unfoldly_images.pdf');
      showToast('PDF document exported!');
    } finally {
      setIsExporting(false);
    }
  };

  const canJumpTo = (target: Step) => {
    if (target === 1) return true;
    if (images.length === 0) return false;
    if (target === 2) return true;
    return toolMode !== null;
  };

  return (
    <div className="min-h-screen relative">
      <AnimatedBackground />
      <Navigation onNavigate={handleNavigate} currentPage="photo-resizer" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-12">
        {/* Header */}
        <motion.div
          className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div>
            <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.22em] text-emerald-300/85 mb-2">
              <Sliders className="w-3.5 h-3.5" /> Local Darkroom Engine
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
              Photo Resizer &amp; Darkroom
            </h1>
            <p className="text-white/60 text-sm sm:text-base mt-1">
              Exact px/cm/mm/inch sizing, binary-search KB compression, filters, and batch ZIP/PDF export.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-500/10 border border-emerald-400/25 text-emerald-200 text-xs self-start md:self-auto">
            <Lock className="w-3.5 h-3.5" />
            <span>100% Private · Zero uploads</span>
          </div>
        </motion.div>

        {/* Interactive Clickable Stepper */}
        <div className="studio-glass rounded-2xl p-2 border border-white/15 mb-8 grid grid-cols-4 gap-2">
          {STEPS.map(s => {
            const active = step === s.n;
            const done = step > s.n;
            const allowed = canJumpTo(s.n);
            return (
              <button
                key={s.n}
                type="button"
                disabled={!allowed}
                onClick={() => allowed && setStep(s.n)}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  active
                    ? `bg-gradient-to-r ${vibe.accentGradient} text-white shadow-lg`
                    : done
                    ? 'bg-emerald-500/15 text-emerald-200 border border-emerald-400/25 hover:bg-emerald-500/25'
                    : allowed
                    ? 'bg-white/[0.04] text-white/75 hover:bg-white/10'
                    : 'text-white/30 cursor-not-allowed'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-black/25 flex items-center justify-center text-[11px] font-mono">
                  {done ? <Check className="w-3 h-3" /> : s.n}
                </span>
                <span className="hidden sm:inline">{s.label}</span>
              </button>
            );
          })}
        </div>

        {/* Step Content */}
        <AnimatePresence exitBeforeEnter>
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22 }}
          >
            {step === 1 && (
              <div className="space-y-5">
                <div
                  className={`studio-glass border-2 border-dashed rounded-3xl p-12 sm:p-16 text-center cursor-pointer transition-all duration-300 ${
                    isDragging
                      ? 'border-emerald-400 bg-emerald-500/15 scale-[1.01]'
                      : 'border-white/20 hover:border-white/40 hover:bg-white/[0.06]'
                  }`}
                  onDragOver={e => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={e => e.target.files && handleFiles(e.target.files)}
                  />
                  <div className="w-16 h-16 bg-gradient-to-tr from-emerald-400 to-cyan-500 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-xl">
                    <Upload className="w-8 h-8 text-white" />
                  </div>
                  <h2 className="font-display text-2xl font-bold text-white mb-1.5">
                    Drop images, browse, or paste (⌘V)
                  </h2>
                  <p className="text-white/50 text-sm mb-6">JPG, PNG, WEBP · up to 25MB per file · Batch ready</p>
                  <div
                    className={`inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r ${vibe.accentGradient} text-white rounded-2xl font-semibold text-sm shadow-lg`}
                  >
                    <ImageIcon className="w-4 h-4" /> Browse Files
                  </div>
                </div>

                {images.length > 0 && (
                  <div className="studio-glass border border-white/15 rounded-3xl p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-white/75 text-xs font-mono uppercase tracking-wider">
                        {images.length} file{images.length > 1 ? 's' : ''} queued
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={e => {
                            e.stopPropagation();
                            fileInputRef.current?.click();
                          }}
                          className="text-xs px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-colors"
                        >
                          + Add More
                        </button>
                        <button
                          type="button"
                          onClick={() => setImages([])}
                          className="text-xs px-3 py-1.5 bg-rose-500/15 hover:bg-rose-500/25 text-rose-200 rounded-xl transition-colors"
                        >
                          Clear All
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {images.map(img => (
                        <div
                          key={img.id}
                          onClick={() => setActiveImageId(img.id)}
                          className={`flex items-center gap-3 p-2.5 rounded-2xl border cursor-pointer transition-all ${
                            selected?.id === img.id
                              ? 'bg-white/10 border-white/30'
                              : 'bg-white/[0.04] border-white/10 hover:bg-white/[0.08]'
                          }`}
                        >
                          <img src={img.preview} alt={img.name} className="w-12 h-12 object-cover rounded-xl flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-white text-sm font-medium truncate">{img.name}</p>
                            <p className="text-white/50 text-xs font-mono">
                              {img.width}×{img.height}px · {formatBytes(img.size)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={e => {
                              e.stopPropagation();
                              removeImage(img.id);
                            }}
                            className="p-1.5 text-white/40 hover:text-rose-400 transition-colors"
                            aria-label="Remove image"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    {
                      mode: 'compress' as ToolMode,
                      icon: <Zap className="w-6 h-6 text-amber-300" />,
                      title: 'Compress Only',
                      desc: 'Hit an exact KB or MB file limit while keeping original dimensions.',
                    },
                    {
                      mode: 'resize' as ToolMode,
                      icon: <Sliders className="w-6 h-6 text-sky-300" />,
                      title: 'Resize Only',
                      desc: 'Scale in px, cm, mm or inch using passport, exam & print presets.',
                    },
                    {
                      mode: 'both' as ToolMode,
                      icon: <Sparkles className="w-6 h-6 text-emerald-300" />,
                      title: 'Resize + Compress',
                      desc: 'Dial exact dimensions AND target file size in one pass.',
                    },
                  ].map(t => (
                    <motion.button
                      key={t.mode}
                      type="button"
                      onClick={() => setToolMode(t.mode)}
                      whileHover={{ y: -3 }}
                      whileTap={{ scale: 0.98 }}
                      className={`text-left rounded-3xl p-6 border-2 transition-all ${
                        toolMode === t.mode
                          ? 'border-emerald-400/70 bg-emerald-500/15 shadow-xl'
                          : 'border-white/10 bg-white/[0.04] hover:border-white/25 hover:bg-white/[0.08]'
                      }`}
                    >
                      <div className="w-11 h-11 rounded-2xl bg-white/10 border border-white/10 flex items-center justify-center mb-4">
                        {t.icon}
                      </div>
                      <h3 className="font-display text-lg font-bold text-white mb-1.5">{t.title}</h3>
                      <p className="text-white/60 text-xs leading-relaxed">{t.desc}</p>
                    </motion.button>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  {(toolMode === 'resize' || toolMode === 'both') && (
                    <div className="studio-glass border border-white/15 rounded-3xl p-6 space-y-4">
                      <div className="flex items-center justify-between">
                        <p className="text-white font-semibold text-sm">Dimensions</p>
                        <div className="flex gap-1 bg-white/10 rounded-xl p-1">
                          {(['px', 'cm', 'mm', 'inch'] as Unit[]).map(u => (
                            <button
                              key={u}
                              type="button"
                              onClick={() => handleUnitChange(u)}
                              className={`px-3 py-1 text-xs font-mono rounded-lg transition-all ${
                                unit === u ? 'bg-white text-slate-950 font-bold' : 'text-white/60 hover:text-white'
                              }`}
                            >
                              {u}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                        {PRESETS.map(p => (
                          <button
                            key={p.label}
                            type="button"
                            onClick={() => {
                              setResizeWidth(fromPx(p.w, unit).toString());
                              setResizeHeight(fromPx(p.h, unit).toString());
                            }}
                            className="py-2 px-2 bg-white/[0.05] hover:bg-white/15 border border-white/10 text-white/80 hover:text-white text-xs rounded-xl transition-all text-center"
                          >
                            <div className="font-semibold">{p.label}</div>
                            <div className="text-white/40 font-mono text-[10px]">
                              {p.w}×{p.h}
                            </div>
                          </button>
                        ))}
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-white/55 text-xs mb-1 block">Width ({unit})</label>
                          <input
                            type="number"
                            value={resizeWidth}
                            onChange={e => handleWidthChange(e.target.value)}
                            placeholder={selected ? fromPx(selected.width, unit).toString() : '0'}
                            className="w-full bg-white/[0.06] border border-white/15 rounded-xl px-4 py-2.5 text-white placeholder-white/30 focus:outline-none focus:border-emerald-400"
                          />
                        </div>
                        <div>
                          <label className="text-white/55 text-xs mb-1 block">Height ({unit})</label>
                          <input
                            type="number"
                            value={resizeHeight}
                            onChange={e => handleHeightChange(e.target.value)}
                            placeholder={selected ? fromPx(selected.height, unit).toString() : '0'}
                            className="w-full bg-white/[0.06] border border-white/15 rounded-xl px-4 py-2.5 text-white placeholder-white/30 focus:outline-none focus:border-emerald-400"
                          />
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setLockAspect(l => !l)}
                        className="flex items-center gap-3 pt-1"
                      >
                        <div
                          className={`w-10 h-6 rounded-full flex items-center px-1 transition-colors ${
                            lockAspect ? 'bg-emerald-500' : 'bg-white/20'
                          }`}
                        >
                          <div
                            className={`w-4 h-4 bg-white rounded-full transition-transform ${
                              lockAspect ? 'translate-x-4' : 'translate-x-0'
                            }`}
                          />
                        </div>
                        <span className="text-white/75 text-xs font-medium">Lock aspect ratio</span>
                      </button>
                    </div>
                  )}

                  <div className="space-y-5">
                    {(toolMode === 'compress' || toolMode === 'both') && (
                      <div className="studio-glass border border-white/15 rounded-3xl p-6 space-y-4">
                        <p className="text-white font-semibold text-sm">Target File Size</p>
                        <div className="flex gap-3 items-end">
                          <div className="flex-1">
                            <label className="text-white/55 text-xs mb-1 block">Maximum Output Size</label>
                            <input
                              type="number"
                              value={compressTarget}
                              onChange={e => setCompressTarget(e.target.value)}
                              placeholder="e.g. 100"
                              className="w-full bg-white/[0.06] border border-white/15 rounded-xl px-4 py-2.5 text-white placeholder-white/30 focus:outline-none focus:border-emerald-400"
                            />
                          </div>
                          <div className="flex gap-1 bg-white/10 rounded-xl p-1">
                            {(['kb', 'mb'] as const).map(u => (
                              <button
                                key={u}
                                type="button"
                                onClick={() => setCompressUnit(u)}
                                className={`px-4 py-2 text-xs font-mono font-bold rounded-lg transition-all uppercase ${
                                  compressUnit === u ? 'bg-white text-slate-950' : 'text-white/60 hover:text-white'
                                }`}
                              >
                                {u}
                              </button>
                            ))}
                          </div>
                        </div>
                        <p className="text-white/45 text-xs">
                          Binary-search compression preserves maximum crispness right under your size limit (JPG / WEBP).
                        </p>
                      </div>
                    )}

                    <div className="studio-glass border border-white/15 rounded-3xl p-6 space-y-3">
                      <p className="text-white font-semibold text-sm">Output Format</p>
                      <div className="grid grid-cols-4 gap-2">
                        {(['jpg', 'png', 'webp', 'pdf'] as OutputFormat[]).map(f => (
                          <button
                            key={f}
                            type="button"
                            onClick={() => setOutputFormat(f)}
                            className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl border text-xs font-mono font-semibold uppercase transition-all ${
                              outputFormat === f
                                ? 'bg-white text-slate-950 border-white shadow-md'
                                : 'bg-white/[0.05] border-white/10 text-white/70 hover:text-white hover:bg-white/10'
                            }`}
                          >
                            <FileText className="w-3.5 h-3.5" /> {f}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Darkroom Preview */}
                <div className="lg:col-span-7 studio-glass border border-white/15 rounded-3xl p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex gap-1 bg-white/5 p-1 rounded-xl border border-white/10">
                      <button
                        type="button"
                        onClick={() => setCompareMode('live')}
                        className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                          compareMode === 'live' ? 'bg-white/15 text-white' : 'text-white/50 hover:text-white'
                        }`}
                      >
                        Live Preview
                      </button>
                      <button
                        type="button"
                        onClick={() => setCompareMode('split')}
                        className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                          compareMode === 'split' ? 'bg-white/15 text-white' : 'text-white/50 hover:text-white'
                        }`}
                      >
                        Original / Edited Split
                      </button>
                    </div>

                    {selected && (
                      <div className="text-xs font-mono text-white/65">
                        {formatBytes(selected.size)} →{' '}
                        <span className="text-emerald-300 font-semibold">
                          {estimatedBytes ? `~${formatBytes(estimatedBytes)}` : 'calculating…'}
                        </span>
                      </div>
                    )}
                  </div>

                  {selected && (
                    <div className="relative h-72 sm:h-96 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-center overflow-hidden select-none">
                      <img
                        src={selected.preview}
                        alt="Edited preview"
                        className="max-h-full max-w-full object-contain"
                        style={{
                          filter: filterStyle,
                          transform: `rotate(${rotation}deg) scaleX(${flipH ? -1 : 1}) scaleY(${flipV ? -1 : 1})`,
                        }}
                      />

                      {compareMode === 'split' && (
                        <>
                          <div
                            className="absolute inset-0 flex items-center justify-center overflow-hidden bg-black/40"
                            style={{ clipPath: `inset(0 ${100 - splitPos}% 0 0)` }}
                          >
                            <img
                              src={selected.preview}
                              alt="Original"
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>
                          <div
                            className="absolute inset-y-0 w-0.5 bg-white shadow-[0_0_10px_rgba(255,255,255,0.9)]"
                            style={{ left: `${splitPos}%` }}
                          />
                        </>
                      )}
                    </div>
                  )}

                  {compareMode === 'split' && (
                    <input
                      type="range"
                      min={5}
                      max={95}
                      value={splitPos}
                      onChange={e => setSplitPos(Number(e.target.value))}
                      className="w-full accent-emerald-400 cursor-pointer"
                    />
                  )}

                  {images.length > 1 && (
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {images.map(img => (
                        <button
                          key={img.id}
                          type="button"
                          onClick={() => setActiveImageId(img.id)}
                          className={`rounded-xl overflow-hidden border-2 flex-shrink-0 transition-all ${
                            selected?.id === img.id ? 'border-emerald-400 scale-105' : 'border-transparent opacity-60 hover:opacity-100'
                          }`}
                        >
                          <img src={img.preview} alt={img.name} className="w-12 h-12 object-cover" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Controls */}
                <div className="lg:col-span-5 space-y-4">
                  <div className="studio-glass border border-white/15 rounded-3xl p-5 space-y-3">
                    <p className="text-white/75 text-xs font-mono uppercase tracking-wider">Transform</p>
                    <div className="grid grid-cols-4 gap-2">
                      <button
                        type="button"
                        onClick={() => setRotation(r => (r - 90 + 360) % 360)}
                        className="py-2.5 text-xs bg-white/[0.06] hover:bg-white/15 text-white rounded-xl flex items-center justify-center gap-1"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> 90°
                      </button>
                      <button
                        type="button"
                        onClick={() => setRotation(r => (r + 90) % 360)}
                        className="py-2.5 text-xs bg-white/[0.06] hover:bg-white/15 text-white rounded-xl flex items-center justify-center gap-1"
                      >
                        <RotateCw className="w-3.5 h-3.5" /> 90°
                      </button>
                      <button
                        type="button"
                        onClick={() => setFlipH(f => !f)}
                        className={`py-2.5 text-xs rounded-xl border flex items-center justify-center gap-1 ${
                          flipH ? 'bg-emerald-500/20 border-emerald-400 text-white' : 'bg-white/[0.06] border-white/10 text-white/75'
                        }`}
                      >
                        <FlipHorizontal className="w-3.5 h-3.5" /> H
                      </button>
                      <button
                        type="button"
                        onClick={() => setFlipV(f => !f)}
                        className={`py-2.5 text-xs rounded-xl border flex items-center justify-center gap-1 ${
                          flipV ? 'bg-emerald-500/20 border-emerald-400 text-white' : 'bg-white/[0.06] border-white/10 text-white/75'
                        }`}
                      >
                        <FlipVertical className="w-3.5 h-3.5" /> V
                      </button>
                    </div>
                  </div>

                  <div className="studio-glass border border-white/15 rounded-3xl p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <p className="text-white/75 text-xs font-mono uppercase tracking-wider">Tone</p>
                      <button
                        type="button"
                        onClick={() => {
                          setBrightness(100);
                          setContrast(100);
                          setActiveFilter(0);
                          setRotation(0);
                          setFlipH(false);
                          setFlipV(false);
                        }}
                        className="text-xs text-white/45 hover:text-white transition-colors"
                      >
                        Reset All
                      </button>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs mb-1.5">
                        <span className="text-white/70">Brightness</span>
                        <span className="font-mono text-white/75">{brightness}%</span>
                      </div>
                      <input
                        type="range"
                        min={20}
                        max={180}
                        value={brightness}
                        onChange={e => setBrightness(Number(e.target.value))}
                        className="w-full accent-emerald-400 cursor-pointer"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-xs mb-1.5">
                        <span className="text-white/70">Contrast</span>
                        <span className="font-mono text-white/75">{contrast}%</span>
                      </div>
                      <input
                        type="range"
                        min={20}
                        max={180}
                        value={contrast}
                        onChange={e => setContrast(Number(e.target.value))}
                        className="w-full accent-emerald-400 cursor-pointer"
                      />
                    </div>
                  </div>

                  <div className="studio-glass border border-white/15 rounded-3xl p-5">
                    <p className="text-white/75 text-xs font-mono uppercase tracking-wider mb-3">Filters</p>
                    <div className="grid grid-cols-4 gap-2">
                      {FILTERS.map((f, i) => (
                        <button
                          key={f.name}
                          type="button"
                          onClick={() => setActiveFilter(i)}
                          className={`rounded-xl overflow-hidden border-2 transition-all ${
                            activeFilter === i ? 'border-emerald-400 scale-105' : 'border-transparent opacity-80 hover:opacity-100'
                          }`}
                        >
                          {selected && (
                            <img
                              src={selected.preview}
                              alt={f.name}
                              className="w-full h-11 object-cover"
                              style={{ filter: f.style || undefined }}
                            />
                          )}
                          <div className="text-center text-white text-[10px] py-0.5 bg-black/70 truncate px-1">
                            {f.name}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="studio-glass border border-white/15 rounded-3xl p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-white">Ready to Export</h2>
                    <p className="text-white/55 text-xs mt-1">
                      Rendered locally on HTML5 Canvas — your images never leave your device.
                    </p>
                  </div>
                  {selected && estimatedBytes && (
                    <div className="px-4 py-2 rounded-2xl bg-emerald-500/15 border border-emerald-400/25 text-xs font-mono text-emerald-200">
                      Est. size ({selected.name}): {formatBytes(estimatedBytes)}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {images.map(img => (
                    <div key={img.id} className="flex items-center gap-3 p-3.5 bg-white/[0.04] rounded-2xl border border-white/10">
                      <img
                        src={img.preview}
                        alt={img.name}
                        className="w-14 h-14 object-cover rounded-xl flex-shrink-0"
                        style={{
                          filter: filterStyle,
                          transform: `rotate(${rotation}deg) scaleX(${flipH ? -1 : 1}) scaleY(${flipV ? -1 : 1})`,
                        }}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-sm font-medium truncate">{img.name}</p>
                        <p className="text-white/50 text-xs font-mono">
                          {resizeWidth && resizeHeight ? `${resizeWidth}×${resizeHeight} ${unit}` : `${img.width}×${img.height}px`}
                        </p>
                        <p className="text-emerald-300 text-xs font-mono uppercase">{outputFormat}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  {outputFormat !== 'pdf' && (
                    <motion.button
                      type="button"
                      disabled={isExporting}
                      onClick={images.length === 1 ? handleDownloadSingle : handleDownloadAll}
                      className={`flex-1 py-4 bg-gradient-to-r ${vibe.accentGradient} text-white rounded-2xl font-bold flex items-center justify-center gap-2 shadow-xl disabled:opacity-50`}
                      whileHover={{ scale: 1.015 }}
                      whileTap={{ scale: 0.985 }}
                    >
                      <Download className="w-5 h-5" />
                      {isExporting
                        ? 'Rendering…'
                        : images.length === 1
                        ? `Download ${outputFormat.toUpperCase()}`
                        : `Download ${images.length} Files as ZIP`}
                    </motion.button>
                  )}

                  {outputFormat === 'pdf' && (
                    <motion.button
                      type="button"
                      disabled={isExporting}
                      onClick={handleDownloadPDF}
                      className="flex-1 py-4 bg-gradient-to-r from-rose-500 to-pink-500 text-white rounded-2xl font-bold flex items-center justify-center gap-2 shadow-xl disabled:opacity-50"
                      whileHover={{ scale: 1.015 }}
                      whileTap={{ scale: 0.985 }}
                    >
                      <FileText className="w-5 h-5" />
                      {isExporting ? 'Generating PDF…' : 'Download PDF'}
                    </motion.button>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Bottom Step Nav */}
        <div className="flex items-center justify-between mt-7">
          <button
            type="button"
            onClick={() => setStep(s => Math.max(1, s - 1) as Step)}
            disabled={step === 1}
            className="flex items-center gap-2 px-5 py-2.5 bg-white/10 hover:bg-white/15 border border-white/10 text-white rounded-xl font-medium text-sm transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" /> Previous
          </button>
          <span className="text-white/40 text-xs font-mono">Step {step} / 4</span>
          <button
            type="button"
            onClick={() => canNext && setStep(s => Math.min(4, s + 1) as Step)}
            disabled={!canNext || step === 4}
            className={`flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r ${vibe.accentGradient} text-white rounded-xl font-semibold text-sm transition-all shadow-lg disabled:opacity-30 disabled:cursor-not-allowed`}
          >
            Next <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <Footer onNavigate={handleNavigate} />
    </div>
  );
};

export default PhotoResizerPage;
