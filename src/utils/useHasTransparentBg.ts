import { useState, useEffect } from 'react';

export interface TransparentCutoutInfo {
  isTransparent: boolean;
  trimmedSrc: string | null;
}

const cutoutInfoCache = new Map<string, TransparentCutoutInfo>();
const inFlightCutoutCache = new Map<string, Promise<TransparentCutoutInfo>>();

export function loadCutoutInfo(src: string): Promise<TransparentCutoutInfo> {
  const cached = cutoutInfoCache.get(src);
  if (cached !== undefined) {
    return Promise.resolve(cached);
  }
  const existing = inFlightCutoutCache.get(src);
  if (existing) {
    return existing;
  }

  const promise = new Promise<TransparentCutoutInfo>(resolve => {
    const probe = new Image();
    if (!src.startsWith('data:') && !src.startsWith('blob:')) {
      probe.crossOrigin = 'anonymous';
    }

    probe.onload = async () => {
      try {
        await probe.decode?.().catch(() => undefined);
        const { info: detected, blobPromise } = probeAndTrimCutout(probe);
        if (!blobPromise) {
          cutoutInfoCache.set(src, detected);
          resolve(detected);
          return;
        }
        const trimmedUrl = await blobPromise;
        const resolved: TransparentCutoutInfo = {
          isTransparent: detected.isTransparent,
          trimmedSrc: trimmedUrl,
        };
        cutoutInfoCache.set(src, resolved);
        resolve(resolved);
      } catch {
        const fallback: TransparentCutoutInfo = { isTransparent: false, trimmedSrc: null };
        cutoutInfoCache.set(src, fallback);
        resolve(fallback);
      } finally {
        inFlightCutoutCache.delete(src);
      }
    };

    probe.onerror = () => {
      const fallback: TransparentCutoutInfo = { isTransparent: false, trimmedSrc: null };
      inFlightCutoutCache.delete(src);
      resolve(fallback);
    };

    probe.src = src;
  });

  inFlightCutoutCache.set(src, promise);
  return promise;
}

export async function preloadInvitationMedia(urls: Array<string | null | undefined>): Promise<void> {
  const unique = Array.from(new Set(urls.filter((u): u is string => Boolean(u && u.trim()))));
  await Promise.all(unique.map(u => loadCutoutInfo(u)));
}

function probeAndTrimCutout(
  img: HTMLImageElement
): { info: TransparentCutoutInfo; blobPromise?: Promise<string | null> } {
  const nw = img.naturalWidth || 1;
  const nh = img.naturalHeight || 1;
  const probeSize = 96;

  const probeCanvas = document.createElement('canvas');
  probeCanvas.width = probeSize;
  probeCanvas.height = probeSize;
  const pCtx = probeCanvas.getContext('2d');
  if (!pCtx) {
    return { info: { isTransparent: false, trimmedSrc: null } };
  }

  pCtx.clearRect(0, 0, probeSize, probeSize);
  pCtx.drawImage(img, 0, 0, probeSize, probeSize);
  const { data } = pCtx.getImageData(0, 0, probeSize, probeSize);

  let transparentCount = 0;
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] < 240) {
      transparentCount++;
      if (transparentCount >= 24) break;
    }
  }

  const isTransparent = transparentCount >= 24;
  if (!isTransparent) {
    return { info: { isTransparent: false, trimmedSrc: null } };
  }

  // Locate opaque silhouette bounding box on a working canvas (consistent across desktop & mobile)
  const maxDim = 960;
  const workScale = Math.min(1, maxDim / Math.max(nw, nh));
  const ww = Math.max(1, Math.round(nw * workScale));
  const wh = Math.max(1, Math.round(nh * workScale));

  const workCanvas = document.createElement('canvas');
  workCanvas.width = ww;
  workCanvas.height = wh;
  const wCtx = workCanvas.getContext('2d');
  if (!wCtx) {
    return { info: { isTransparent: true, trimmedSrc: null } };
  }

  wCtx.clearRect(0, 0, ww, wh);
  wCtx.drawImage(img, 0, 0, ww, wh);
  const fullData = wCtx.getImageData(0, 0, ww, wh).data;

  let minX = ww;
  let minY = wh;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < wh; y++) {
    const rowOffset = y * ww * 4;
    for (let x = 0; x < ww; x++) {
      if (fullData[rowOffset + x * 4 + 3] > 10) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  // Guard against empty/near-full images; only re-encode when meaningful empty margin exists
  if (maxX <= minX || maxY <= minY) {
    return { info: { isTransparent: true, trimmedSrc: null } };
  }

  const bottomMarginRatio = (wh - 1 - maxY) / wh;
  const topMarginRatio = minY / wh;
  const horizMarginRatio = (minX + (ww - 1 - maxX)) / ww;

  if (bottomMarginRatio < 0.015 && topMarginRatio < 0.04 && horizMarginRatio < 0.08) {
    return { info: { isTransparent: true, trimmedSrc: null } };
  }

  const pad = 2;
  const sx = Math.max(0, minX - pad);
  const sy = Math.max(0, minY - pad);
  // Keep bottom tight (1px feather buffer max) so subjects sit flush on floors/arches
  const ex = Math.min(ww - 1, maxX + pad);
  const ey = Math.min(wh - 1, maxY + 1);
  const cw = Math.max(1, ex - sx + 1);
  const ch = Math.max(1, ey - sy + 1);

  const cropCanvas = document.createElement('canvas');
  cropCanvas.width = cw;
  cropCanvas.height = ch;
  const cCtx = cropCanvas.getContext('2d');
  if (!cCtx) {
    return { info: { isTransparent: true, trimmedSrc: null } };
  }

  cCtx.drawImage(workCanvas, sx, sy, cw, ch, 0, 0, cw, ch);

  const blobPromise = new Promise<string | null>(resolve => {
    let settled = false;
    const finish = (val: string | null) => {
      if (settled) return;
      settled = true;
      resolve(val);
    };
    // Guard against browsers where canvas.toBlob stalls so images never block loading
    const timer = window.setTimeout(() => finish(null), 2500);
    try {
      cropCanvas.toBlob(
        blob => {
          window.clearTimeout(timer);
          finish(blob ? URL.createObjectURL(blob) : null);
        },
        'image/png'
      );
    } catch {
      window.clearTimeout(timer);
      finish(null);
    }
  });

  return {
    info: { isTransparent: true, trimmedSrc: null },
    blobPromise,
  };
}

/**
 * Probes an image asset offscreen to detect real alpha-transparent cutouts
 * and trims empty transparent borders (especially bottom whitespace beneath cutouts)
 * so transparent portraits sit flush inside 3D arches with zero wasted gap.
 */
export function useTransparentCutoutInfo(src?: string | null): TransparentCutoutInfo {
  const [info, setInfo] = useState<TransparentCutoutInfo>(() => {
    if (!src) return { isTransparent: false, trimmedSrc: null };
    return cutoutInfoCache.get(src) ?? { isTransparent: false, trimmedSrc: null };
  });

  useEffect(() => {
    if (!src) {
      setInfo({ isTransparent: false, trimmedSrc: null });
      return;
    }

    const cached = cutoutInfoCache.get(src);
    if (cached !== undefined) {
      setInfo(cached);
      return;
    }

    let cancelled = false;
    loadCutoutInfo(src).then(resolved => {
      if (!cancelled) setInfo(resolved);
    });

    return () => {
      cancelled = true;
    };
  }, [src]);

  return info;
}

/**
 * Convenience boolean wrapper returning true when the image has real alpha transparency.
 */
export function useHasTransparentBg(src?: string | null): boolean {
  return useTransparentCutoutInfo(src).isTransparent;
}

