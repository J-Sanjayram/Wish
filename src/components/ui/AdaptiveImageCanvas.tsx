import React, { useState, useEffect } from 'react';

interface AdaptiveImageCanvasProps {
  src: string;
  alt: string;
  mode?: 'natural' | 'cinema-stage';
  className?: string;
  imgClassName?: string;
  maxHeight?: string;
  allowShadowOverflow?: boolean;
  style?: React.CSSProperties;
  imgStyle?: React.CSSProperties;
  onDimensionsKnown?: (dims: { width: number; height: number; ratio: number }) => void;
}

export const AdaptiveImageCanvas: React.FC<AdaptiveImageCanvasProps> = ({
  src,
  alt,
  mode = 'natural',
  className = '',
  imgClassName = '',
  maxHeight = '520px',
  allowShadowOverflow = false,
  style,
  imgStyle,
  onDimensionsKnown,
}) => {
  const [dims, setDims] = useState<{ width: number; height: number } | null>(null);

  useEffect(() => {
    let active = true;
    const probe = new Image();
    probe.onload = () => {
      if (!active) return;
      const width = probe.naturalWidth || 1;
      const height = probe.naturalHeight || 1;
      setDims({ width, height });
      onDimensionsKnown?.({ width, height, ratio: width / height });
    };
    probe.src = src;
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src]);

  const handleLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const el = e.currentTarget;
    if (el.naturalWidth && el.naturalHeight) {
      setDims({ width: el.naturalWidth, height: el.naturalHeight });
      onDimensionsKnown?.({
        width: el.naturalWidth,
        height: el.naturalHeight,
        ratio: el.naturalWidth / el.naturalHeight,
      });
    }
  };

  if (mode === 'cinema-stage') {
    return (
      <div
        className={`relative w-full h-full flex items-center justify-center overflow-hidden ${className}`}
        style={style}
      >
        {/* Ambient blurred canvas backdrop derived from original image */}
        <img
          src={src}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="absolute inset-0 w-full h-full object-cover scale-125 blur-2xl opacity-55 brightness-50 pointer-events-none select-none"
        />
        <div className="relative z-10 w-full h-full flex items-center justify-center p-2 sm:p-4">
          <img
            src={src}
            alt={alt}
            onLoad={handleLoad}
            draggable={false}
            onContextMenu={e => e.preventDefault()}
            onDragStart={e => e.preventDefault()}
            style={
              dims
                ? { aspectRatio: `${dims.width} / ${dims.height}` }
                : undefined
            }
            className={`max-w-full max-h-full w-auto h-auto object-contain rounded-xl shadow-[0_24px_60px_rgba(0,0,0,0.65)] select-none ${imgClassName}`}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full ${
        allowShadowOverflow ? 'overflow-visible items-end' : 'overflow-hidden items-center'
      } flex justify-center bg-transparent ${className}`}
      style={{
        aspectRatio: dims ? `${dims.width} / ${dims.height}` : undefined,
        maxHeight,
        ...style,
      }}
    >
      <img
        src={src}
        alt={alt}
        onLoad={handleLoad}
        draggable={false}
        onContextMenu={e => e.preventDefault()}
        onDragStart={e => e.preventDefault()}
        style={imgStyle}
        className={`w-full h-full object-contain ${allowShadowOverflow ? 'object-bottom' : ''} select-none ${imgClassName}`}
      />
    </div>
  );
};

export default AdaptiveImageCanvas;

