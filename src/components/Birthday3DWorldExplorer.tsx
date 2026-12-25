import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  PartyPopper,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Share2,
  X,
} from 'lucide-react';
import AdaptiveImageCanvas from './ui/AdaptiveImageCanvas';
import Tilt3DCard from './ui/Tilt3DCard';
import { Birthday3DCakeArtifact } from './BirthdayParallaxStage';
import {
  BirthdayWorldRenderState,
  WorldPortalRing,
  WorldWaypoint,
} from './BirthdayParallaxCanvas';

export type ExplorerStationType =
  | 'overture'
  | 'star'
  | 'memory'
  | 'cake'
  | 'letter'
  | 'finale';

interface ExplorerStation {
  key: string;
  type: ExplorerStationType;
  label: string;
  x: number;
  y: number;
  z: number;
  rotY: number;
  dwellMs: number;
  accent: string;
  photoUrl?: string;
  photoIndex?: number;
}

interface Birthday3DWorldExplorerProps {
  recipientName: string;
  senderName: string;
  message: string;
  displayPortrait?: string;
  isPortraitTransparent: boolean;
  photos: string[];
  isMobile: boolean;
  reducedMotion: boolean;
  worldRenderRef: React.MutableRefObject<BirthdayWorldRenderState | null>;
  activeLyric?: string;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  isPreview?: boolean;
  onClosePreview?: () => void;
  onSwitchToScrollWorld: () => void;
  onBurstConfetti: (count?: number, originX?: number, originY?: number) => void;
  onFireworks: (waves?: number) => void;
  onShare: () => void;
  onWishGrantedToast: () => void;
}

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
const smoothstep = (t: number) => {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
};

// Interpolate continuous world position along the smooth S-curved station spline
function sampleSpline(stations: ExplorerStation[], u: number): { x: number; y: number; z: number; rotY: number } {
  if (stations.length === 0) return { x: 0, y: 0, z: 0, rotY: 0 };
  if (u <= 0) {
    const s0 = stations[0];
    return { x: s0.x, y: s0.y, z: s0.z - u * 1350, rotY: s0.rotY };
  }
  const last = stations.length - 1;
  if (u >= last) {
    const sl = stations[last];
    return { x: sl.x, y: sl.y, z: sl.z, rotY: sl.rotY };
  }
  const idx = Math.floor(u);
  const t = u - idx;
  const e = smoothstep(t);
  const a = stations[idx];
  const b = stations[idx + 1];
  return {
    x: a.x + (b.x - a.x) * e,
    y: a.y + (b.y - a.y) * e,
    z: a.z + (b.z - a.z) * t,
    rotY: a.rotY + (b.rotY - a.rotY) * e,
  };
}

export const Birthday3DWorldExplorer: React.FC<Birthday3DWorldExplorerProps> = ({
  recipientName,
  senderName,
  message,
  displayPortrait,
  isPortraitTransparent,
  photos,
  isMobile,
  reducedMotion,
  worldRenderRef,
  activeLyric = '',
  isFullscreen = false,
  onToggleFullscreen,
  isPreview = false,
  onClosePreview,
  onBurstConfetti,
  onFireworks,
  onShare,
  onWishGrantedToast,
}) => {
  const SPACING = isMobile ? 1220 : 1680;
  const FOCAL = isMobile ? 620 : 880;
  const FLY_MS = reducedMotion ? 1100 : 1850;

  // Build physical 3D world stations positioned along a sweeping S-curve Z-corridor
  const stations = useMemo<ExplorerStation[]>(() => {
    const list: ExplorerStation[] = [];
    let idx = 0;

    list.push({
      key: 'overture',
      type: 'overture',
      label: 'Gate',
      x: 0,
      y: 0,
      z: -idx * SPACING,
      rotY: 0,
      dwellMs: 2800,
      accent: '#f472b6',
    });
    idx++;

    list.push({
      key: 'star',
      type: 'star',
      label: 'Star',
      x: isMobile ? -36 : -340,
      y: -22,
      z: -idx * SPACING,
      rotY: isMobile ? 3 : 11,
      dwellMs: 3600,
      accent: '#fde68a',
    });
    idx++;

    photos.forEach((url, pIdx) => {
      const even = pIdx % 2 === 0;
      list.push({
        key: `memory-${pIdx}`,
        type: 'memory',
        label: `Mem ${pIdx + 1}`,
        x: even ? (isMobile ? 42 : 420) : isMobile ? -42 : -420,
        y: even ? 16 : -18,
        z: -idx * SPACING,
        rotY: even ? (isMobile ? -4 : -13) : isMobile ? 4 : 13,
        dwellMs: 3000,
        accent: even ? '#38bdf8' : '#f472b6',
        photoUrl: url,
        photoIndex: pIdx,
      });
      idx++;
    });

    list.push({
      key: 'cake',
      type: 'cake',
      label: 'Wish',
      x: 0,
      y: isMobile ? 16 : 48,
      z: -idx * SPACING,
      rotY: 0,
      dwellMs: 4800,
      accent: '#fbbf24',
    });
    idx++;

    const letterDwell = Math.min(4000, Math.max(2400, 1500 + message.length * 10));
    list.push({
      key: 'letter',
      type: 'letter',
      label: 'Letter',
      x: isMobile ? -30 : -300,
      y: -14,
      z: -idx * SPACING,
      rotY: isMobile ? 3 : 9,
      dwellMs: letterDwell,
      accent: '#c084fc',
    });
    idx++;

    list.push({
      key: 'finale',
      type: 'finale',
      label: 'Finale',
      x: 0,
      y: -24,
      z: -idx * SPACING,
      rotY: 0,
      dwellMs: 0,
      accent: '#fde68a',
    });

    return list;
  }, [SPACING, isMobile, photos, message.length]);

  // Waypoints & physical 3D portal arches rendered by the Canvas 2D world engine
  const worldGeometry = useMemo(() => {
    const waypoints: WorldWaypoint[] = stations.map(s => ({
      x: s.x,
      y: s.y,
      z: s.z,
      color: s.accent,
    }));

    const portals: WorldPortalRing[] = [];
    // Entrance grand portal just ahead of station 0
    portals.push({
      x: 0,
      y: -20,
      z: 360,
      radius: isMobile ? 340 : 540,
      color: 'rgba(253, 230, 138, 0.85)',
      tiltY: 0,
    });
    // Midpoint portal arch between every pair of stations so camera flies THROUGH each ring!
    for (let i = 0; i < stations.length - 1; i++) {
      const a = stations[i];
      const b = stations[i + 1];
      portals.push({
        x: (a.x + b.x) * 0.5,
        y: (a.y + b.y) * 0.5 - 10,
        z: (a.z + b.z) * 0.5,
        radius: isMobile ? 320 : 500,
        color: i % 2 === 0 ? 'rgba(244, 114, 182, 0.78)' : 'rgba(125, 211, 252, 0.72)',
        tiltY: ((b.x - a.x) / SPACING) * 0.28,
      });
    }
    return { waypoints, portals };
  }, [stations, isMobile, SPACING]);

  const maxU = stations.length - 1;

  // Refs for ZERO React re-renders during the entire 3D camera flight!
  const worldStageRef = useRef<HTMLDivElement>(null);
  const stationRefs = useRef<Array<HTMLDivElement | null>>([]);
  const layerCacheRef = useRef<Array<Array<{ el: HTMLElement; lz: number }>>>([]);
  const lastFilterRef = useRef<string[]>([]);
  const lastHiddenRef = useRef<boolean[]>([]);
  const lastZIndexRef = useRef<number[]>([]);
  const travelerDotRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const starBurstDoneRef = useRef(false);
  const finaleBurstDoneRef = useRef(false);

  // Camera state refs (smoothly damped every frame)
  const targetURef = useRef(0);
  const currentURef = useRef(-0.42); // Start slightly outside the Entrance Gate for an epic fly-in!
  const autoPhaseRef = useRef<'flying' | 'dwelling'>('flying');
  const encorePhaseRef = useRef<
    'normal' | 'reversing' | 'hero-pullback' | 'hero-zoom' | 'forward-encore' | 'done'
  >('normal');
  const dwellElapsedRef = useRef(0);
  const flyFromURef = useRef(-0.42);
  const flyToURef = useRef(0);
  const flyElapsedRef = useRef(0);
  const pointerTargetRef = useRef({ x: 0, y: 0 });
  const pointerSmoothRef = useRef({ x: 0, y: 0 });
  const prevCamXRef = useRef(0);
  const prevActiveIdxRef = useRef(0);
  const touchYRef = useRef<number | null>(null);

  // Lightweight React state (only updates when station changes or user clicks controls)
  const [activeIdx, setActiveIdx] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [cakeGranted, setCakeGranted] = useState(false);
  const [cakeResetKey, setCakeResetKey] = useState(0);

  const isAutoPlayingRef = useRef(true);
  isAutoPlayingRef.current = isAutoPlaying;
  const cakeGrantedRef = useRef(false);
  const lightboxOpenRef = useRef(false);
  lightboxOpenRef.current = Boolean(lightboxUrl);

  // Deduplicated showcase of every uploaded image for the finale station
  const finalePhotos = useMemo(() => {
    const unique: string[] = [];
    if (displayPortrait) unique.push(displayPortrait);
    for (const url of photos) {
      if (url && !unique.includes(url)) unique.push(url);
    }
    return unique;
  }, [displayPortrait, photos]);

  // Helper: fly autopilot smoothly to a specific station index
  const flyToStation = useCallback(
    (idx: number, resumeAuto?: boolean) => {
      const clamped = clamp(idx, 0, maxU);
      flyFromURef.current = currentURef.current;
      flyToURef.current = clamped;
      flyElapsedRef.current = 0;
      dwellElapsedRef.current = 0;
      targetURef.current = clamped;
      autoPhaseRef.current = 'flying';
      if (resumeAuto === false) {
        encorePhaseRef.current = 'done';
      }
      if (resumeAuto !== undefined) {
        setIsAutoPlaying(resumeAuto);
        isAutoPlayingRef.current = resumeAuto;
      }
      if (clamped !== 0) starBurstDoneRef.current = false;
      if (clamped < maxU) finaleBurstDoneRef.current = false;
    },
    [maxU]
  );

  const handleReplay = useCallback(() => {
    currentURef.current = -0.45;
    starBurstDoneRef.current = false;
    finaleBurstDoneRef.current = false;
    cakeGrantedRef.current = false;
    encorePhaseRef.current = 'normal';
    setCakeGranted(false);
    setCakeResetKey(k => k + 1);
    flyToStation(0, true);
    onBurstConfetti(80, 0.5, 0.5);
  }, [flyToStation, onBurstConfetti]);

  // Pointer look-around parallax (desktop)
  useEffect(() => {
    if (isMobile || reducedMotion) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointerTargetRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerTargetRef.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [isMobile, reducedMotion]);

  // Smooth Wheel Exploration (physically fly forward & backward anywhere along the spline!)
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (lightboxOpenRef.current) return;
      // Seamless handoff from autopilot -> manual free-roam right at the current camera position
      if (isAutoPlayingRef.current) {
        setIsAutoPlaying(false);
        isAutoPlayingRef.current = false;
        targetURef.current = currentURef.current;
      }
      const step = e.deltaY * 0.00115;
      targetURef.current = clamp(targetURef.current + step, 0, maxU);
    };
    window.addEventListener('wheel', onWheel, { passive: true });
    return () => window.removeEventListener('wheel', onWheel);
  }, [maxU]);

  // Smooth Touch Vertical Swipe Exploration (mobile)
  useEffect(() => {
    const onTouchStart = (e: TouchEvent) => {
      if (lightboxOpenRef.current) return;
      touchYRef.current = e.touches[0]?.clientY ?? null;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (lightboxOpenRef.current || touchYRef.current === null) return;
      const y = e.touches[0]?.clientY ?? touchYRef.current;
      const dy = touchYRef.current - y;
      touchYRef.current = y;
      if (Math.abs(dy) < 1) return;
      if (isAutoPlayingRef.current) {
        setIsAutoPlaying(false);
        isAutoPlayingRef.current = false;
        targetURef.current = currentURef.current;
      }
      targetURef.current = clamp(targetURef.current + dy * 0.0028, 0, maxU);
    };
    const onTouchEnd = () => {
      touchYRef.current = null;
    };
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [maxU]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (lightboxOpenRef.current) {
        if (e.key === 'Escape') setLightboxUrl(null);
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        if (activeIdx >= maxU && !isAutoPlayingRef.current) {
          handleReplay();
        } else {
          setIsAutoPlaying(p => {
            const next = !p;
            isAutoPlayingRef.current = next;
            if (next) {
              // Resume autopilot smoothly from nearest upcoming station
              const snap = clamp(Math.round(currentURef.current), 0, maxU);
              flyToStation(snap, true);
            }
            return next;
          });
        }
      } else if (e.code === 'ArrowRight' || e.code === 'ArrowDown') {
        e.preventDefault();
        flyToStation(Math.min(maxU, Math.round(targetURef.current) + 1));
      } else if (e.code === 'ArrowLeft' || e.code === 'ArrowUp') {
        e.preventDefault();
        flyToStation(Math.max(0, Math.round(targetURef.current) - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIdx, maxU, handleReplay, flyToStation]);

  // Trigger celebratory SFX cleanly when arriving at Star or Finale
  useEffect(() => {
    const st = stations[activeIdx];
    if (!st) return;
    if (st.type === 'star' && !starBurstDoneRef.current) {
      starBurstDoneRef.current = true;
      const t = window.setTimeout(() => onBurstConfetti(90, 0.5, 0.42), 260);
      return () => clearTimeout(t);
    }
    if (st.type === 'finale' && !finaleBurstDoneRef.current) {
      finaleBurstDoneRef.current = true;
      onBurstConfetti(150);
      onFireworks(isMobile ? 2 : 4);
      const t = window.setTimeout(() => onBurstConfetti(95), 950);
      return () => clearTimeout(t);
    }
  }, [activeIdx, stations, isMobile, onBurstConfetti, onFireworks]);

  // Cache internal [data-z] sub-layers once per station layout (zero DOM queries per frame!)
  useEffect(() => {
    layerCacheRef.current = stations.map((_, idx) => {
      const root = stationRefs.current[idx];
      if (!root) return [];
      const nodes = root.querySelectorAll<HTMLElement>('[data-z]');
      return Array.from(nodes)
        .map(el => ({ el, lz: parseFloat(el.dataset.z || '0') }))
        .filter(item => item.lz !== 0);
    });
  }, [stations]);

  // =========================================================================
  // MAIN 60FPS BLENDER 2.5D CAMERA & PROJECTION RAF LOOP (ZERO REACT RENDERS!)
  // =========================================================================
  useEffect(() => {
    let rafId = 0;
    let lastNow = performance.now();

    const loop = (now: number) => {
      rafId = requestAnimationFrame(loop);
      if (document.hidden) {
        lastNow = now;
        return;
      }

      const dtMs = Math.min(64, Math.max(4, now - lastNow));
      const dt = dtMs / 16.67;
      lastNow = now;
      const timeSec = now * 0.001;

      // 1. Update spline coordinate `u` (normal -> reverse rewind -> slow hero zoom -> forward encore!)
      if (isAutoPlayingRef.current && !lightboxOpenRef.current) {
        const phase = encorePhaseRef.current;

        if (autoPhaseRef.current === 'flying') {
          flyElapsedRef.current += dtMs;
          let flyDuration = FLY_MS;
          if (phase === 'reversing') {
            flyDuration = reducedMotion ? 380 : 580; // slightly speeded one-by-one reverse scroll
          } else if (phase === 'hero-pullback') {
            flyDuration = reducedMotion ? 280 : 480;
          } else if (phase === 'hero-zoom') {
            flyDuration = reducedMotion ? 900 : 1650; // smooth slow hero zoom entry without dead stall!
          } else if (phase === 'forward-encore') {
            // Single uninterrupted continuous glide straight from station 0 to Finale!
            flyDuration = Math.max(1500, maxU * (reducedMotion ? 360 : 620));
          } else if (flyToURef.current === 0 && flyFromURef.current < 0) {
            flyDuration = 1950;
          }

          const rawT = clamp(flyElapsedRef.current / flyDuration, 0, 1);
          const eased =
            phase === 'hero-zoom'
              ? 1 - Math.pow(1 - rawT, 2.2) // smooth majestic zoom without lingering dead stop
              : phase === 'forward-encore'
                ? -1.1 * rawT * rawT * rawT + 1.2 * rawT * rawT + 0.9 * rawT // instant brisk launch -> silky stop!
                : smoothstep(rawT);
          currentURef.current =
            flyFromURef.current + (flyToURef.current - flyFromURef.current) * eased;
          targetURef.current = currentURef.current;

          if (rawT >= 1) {
            currentURef.current = flyToURef.current;
            dwellElapsedRef.current = 0;

            if (phase === 'hero-pullback') {
              // Immediately launch slow heroic zoom entry into the first station!
              encorePhaseRef.current = 'hero-zoom';
              flyFromURef.current = currentURef.current;
              flyToURef.current = 0;
              flyElapsedRef.current = 0;
              autoPhaseRef.current = 'flying';
              onBurstConfetti(70, 0.5, 0.45);
            } else if (phase === 'hero-zoom') {
              // Flow directly into a continuous zero-pause forward scroll to the last station!
              encorePhaseRef.current = 'forward-encore';
              flyFromURef.current = 0;
              flyToURef.current = maxU;
              flyElapsedRef.current = 0;
              autoPhaseRef.current = 'flying';
            } else if (phase === 'forward-encore') {
              encorePhaseRef.current = 'done';
              setIsAutoPlaying(false);
              isAutoPlayingRef.current = false;
            } else {
              autoPhaseRef.current = 'dwelling';
            }
          }
        } else {
          // Dwelling logic per encore phase
          const curIdx = clamp(Math.round(currentURef.current), 0, maxU);
          const st = stations[curIdx];

          if (!st || st.type === 'finale' || st.dwellMs <= 0) {
            encorePhaseRef.current = 'done';
            setIsAutoPlaying(false);
            isAutoPlayingRef.current = false;
          } else if (phase === 'reversing') {
            if (curIdx > 0) {
              // Brief rhythmic beat on each station as we rewind one by one back to station 0
              dwellElapsedRef.current += dtMs;
              const rewindBeatMs = reducedMotion ? 70 : 120;
              if (dwellElapsedRef.current >= rewindBeatMs) {
                flyFromURef.current = currentURef.current;
                flyToURef.current = curIdx - 1;
                flyElapsedRef.current = 0;
                autoPhaseRef.current = 'flying';
              }
            } else {
              // Reached station 0 -> immediately pull back into the hero zoom with zero delay!
              encorePhaseRef.current = 'hero-pullback';
              flyFromURef.current = 0;
              flyToURef.current = -0.58;
              flyElapsedRef.current = 0;
              autoPhaseRef.current = 'flying';
            }
          } else if (st.type === 'cake' && !cakeGrantedRef.current) {
            // Hold cleanly at the Cake Altar until the user blows out the candles!
            currentURef.current = curIdx;
            targetURef.current = curIdx;
          } else {
            // Normal forward storytelling dwell
            dwellElapsedRef.current += dtMs;
            const dwellRatio = clamp(dwellElapsedRef.current / st.dwellMs, 0, 1);
            if (curIdx < maxU) {
              currentURef.current = curIdx + dwellRatio * 0.085;
              targetURef.current = currentURef.current;
            }
            if (dwellElapsedRef.current >= st.dwellMs) {
              if (curIdx === maxU - 1 && phase === 'normal' && maxU >= 2) {
                // At the station right before Finale -> rewind one by one to station 0!
                encorePhaseRef.current = 'reversing';
                flyFromURef.current = currentURef.current;
                flyToURef.current = curIdx - 1;
                flyElapsedRef.current = 0;
                autoPhaseRef.current = 'flying';
              } else if (curIdx < maxU) {
                flyFromURef.current = currentURef.current;
                flyToURef.current = curIdx + 1;
                flyElapsedRef.current = 0;
                autoPhaseRef.current = 'flying';
              } else {
                encorePhaseRef.current = 'done';
                setIsAutoPlaying(false);
                isAutoPlayingRef.current = false;
              }
            }
          }
        }
      } else {
        // Manual exploration: smooth Blender Bezier spring chase toward targetURef
        const chaseFactor = 1 - Math.pow(0.87, dt);
        currentURef.current += (targetURef.current - currentURef.current) * chaseFactor;
      }

      const u = currentURef.current;

      // 2. Smooth pointer look-around + gentle handheld cinema breathing
      pointerSmoothRef.current.x += (pointerTargetRef.current.x - pointerSmoothRef.current.x) * 0.06;
      pointerSmoothRef.current.y += (pointerTargetRef.current.y - pointerSmoothRef.current.y) * 0.06;

      const breathX = reducedMotion ? 0 : Math.sin(timeSec * 0.45) * (isMobile ? 6 : 16);
      const breathY = reducedMotion ? 0 : Math.cos(timeSec * 0.36) * (isMobile ? 4 : 9);

      const camSample = sampleSpline(stations, u);
      const lookSample = sampleSpline(stations, clamp(u + 0.08, 0, maxU));

      const camX = camSample.x + pointerSmoothRef.current.x * (isMobile ? 0 : 95) + breathX;
      const camY = camSample.y + pointerSmoothRef.current.y * (isMobile ? 0 : 52) + breathY;
      // Camera sits exactly `FOCAL` units behind the focused station plane so focused scale === 1.000!
      const camZ = camSample.z + FOCAL;

      // Cinema drone yaw turns smoothly toward the curve ahead + subtle banking roll!
      const lateralVel = (camX - prevCamXRef.current) / Math.max(0.5, dt);
      prevCamXRef.current = camX;
      const camYaw = reducedMotion
        ? 0
        : clamp((lookSample.x - camSample.x) * 0.04 + pointerSmoothRef.current.x * -3.5, -13, 13);
      const camPitch = reducedMotion
        ? 0
        : clamp((lookSample.y - camSample.y) * 0.025 + pointerSmoothRef.current.y * 2.2, -6, 6);
      const camRoll = reducedMotion ? 0 : clamp(-lateralVel * 0.085, -3.6, 3.6);

      // 3. Publish live camera world state directly to the Canvas 2D engine!
      worldRenderRef.current = {
        camX,
        camY,
        camZ,
        camYaw,
        camPitch,
        camRoll,
        focal: FOCAL,
        waypoints: worldGeometry.waypoints,
        portals: worldGeometry.portals,
        activeU: u,
        worldLengthZ: maxU * SPACING,
      };

      // Lock stations stage roll identically to Canvas 2D horizon roll (rigid Blender camera!)
      if (worldStageRef.current) {
        worldStageRef.current.style.transform =
          Math.abs(camRoll) > 0.01 ? `rotateZ(${camRoll.toFixed(2)}deg)` : 'none';
      }

      // 4. Project EVERY physical station DOM node in real 3D pinhole coordinates!
      const yawRad = (camYaw * Math.PI) / 180;
      const pitchRad = (camPitch * Math.PI) / 180;
      const cosY = Math.cos(-yawRad);
      const sinY = Math.sin(-yawRad);
      const cosP = Math.cos(-pitchRad);
      const sinP = Math.sin(-pitchRad);

      for (let i = 0; i < stations.length; i++) {
        const el = stationRefs.current[i];
        if (!el) continue;
        const st = stations[i];

        const rx = st.x - camX;
        const ry = st.y - camY;
        const rz = camZ - st.z; // positive = ahead of camera

        const x1 = rx * cosY - rz * sinY;
        const z1 = rx * sinY + rz * cosY;
        const y2 = ry * cosP - z1 * sinP;
        const z2 = ry * sinP + z1 * cosP;

        // Cull cleanly behind lens or very far away (skip touching already-hidden nodes!)
        if (z2 < 105 || z2 > SPACING * 2.75) {
          if (!lastHiddenRef.current[i]) {
            lastHiddenRef.current[i] = true;
            el.style.visibility = 'hidden';
            el.style.pointerEvents = 'none';
            if (isMobile) el.style.willChange = 'auto';
          }
          continue;
        }

        const perspScale = FOCAL / z2;
        const screenX = x1 * perspScale;
        const screenY = y2 * perspScale;

        // Smooth optical focus opacity (full quantized DoF blur on desktop; zero blur thrash on mobile!)
        const distFromFocus = Math.abs(z2 - FOCAL);
        let opacity = 1;
        if (z2 > FOCAL) {
          opacity = clamp(1 - (z2 - FOCAL) / (SPACING * 1.9), 0, 1);
          opacity = Math.pow(opacity, 0.88);
        } else {
          opacity = clamp((z2 - 140) / (FOCAL * 0.62), 0, 1);
        }

        if (opacity <= 0.015) {
          if (!lastHiddenRef.current[i]) {
            lastHiddenRef.current[i] = true;
            el.style.visibility = 'hidden';
            el.style.pointerEvents = 'none';
            if (isMobile) el.style.willChange = 'auto';
          }
          continue;
        }

        if (lastHiddenRef.current[i]) {
          lastHiddenRef.current[i] = false;
          el.style.visibility = 'visible';
          if (isMobile) el.style.willChange = 'transform, opacity';
        }

        // Optical Depth of Field (razor-sharp sweet spot; skip mobile CSS blur to eliminate GPU stalls)
        if (!isMobile) {
          let filterValue = 'none';
          if (!reducedMotion) {
            const deadZone = 210;
            const maxBlur = 8;
            const blurRaw =
              distFromFocus <= deadZone
                ? 0
                : clamp(((distFromFocus - deadZone) / 1050) * maxBlur, 0, maxBlur);
            const blurStep = Math.round(blurRaw * 2) / 2;
            const dimRaw =
              z2 > FOCAL + 320
                ? clamp(1 - ((z2 - (FOCAL + 320)) / 2400) * 0.36, 0.62, 1)
                : 1;
            const dimStep = Math.round(dimRaw * 20) / 20;

            if (blurStep > 0 && dimStep < 1) {
              filterValue = `blur(${blurStep}px) brightness(${dimStep})`;
            } else if (blurStep > 0) {
              filterValue = `blur(${blurStep}px)`;
            } else if (dimStep < 1) {
              filterValue = `brightness(${dimStep})`;
            }
          }
          if (lastFilterRef.current[i] !== filterValue) {
            lastFilterRef.current[i] = filterValue;
            el.style.filter = filterValue;
          }
        }

        // Gentle inward angle toward the viewer (roll is applied rigidly to worldStageRef)
        const relRotY = (st.rotY - camYaw * 0.55) * clamp(1 - distFromFocus / 3200, 0.35, 1);

        const nextZ = Math.round(5000 - z2);
        if (lastZIndexRef.current[i] !== nextZ) {
          lastZIndexRef.current[i] = nextZ;
          el.style.zIndex = String(nextZ);
        }
        el.style.opacity = opacity.toFixed(3);
        el.style.transform =
          isMobile && Math.abs(relRotY) < 1.2
            ? `translate3d(-50%, -50%, 0) translate3d(${screenX.toFixed(1)}px, ${screenY.toFixed(1)}px, 0) scale(${perspScale.toFixed(3)})`
            : `translate3d(-50%, -50%, 0) translate3d(${screenX.toFixed(1)}px, ${screenY.toFixed(1)}px, 0) scale(${perspScale.toFixed(3)}) perspective(1200px) rotateY(${relRotY.toFixed(2)}deg)`;
        el.style.pointerEvents = z2 > FOCAL * 0.62 && z2 < FOCAL * 1.38 && opacity > 0.65 ? 'auto' : 'none';

        // True Blender 2.5D internal sub-layer Z-separation (using cached refs!)
        if (!isMobile && !reducedMotion && opacity > 0.08) {
          const layers = layerCacheRef.current[i];
          if (layers && layers.length > 0) {
            const normAngleX = clamp(x1 / Math.max(300, z2), -1, 1);
            const normAngleY = clamp(y2 / Math.max(300, z2), -1, 1);
            for (let l = 0; l < layers.length; l++) {
              const { el: layer, lz } = layers[l];
              const px = normAngleX * -lz * 0.48 + pointerSmoothRef.current.x * lz * 0.14;
              const py = normAngleY * -lz * 0.35 + pointerSmoothRef.current.y * lz * 0.1;
              const ls = clamp(z2 / Math.max(200, z2 - lz), 0.78, 1.32);
              layer.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) scale(${ls.toFixed(3)})`;
            }
          }
        }
      }

      // 5. Update whisper-minimal top route bar (zero React re-renders!)
      const ratio = maxU > 0 ? clamp(u / maxU, 0, 1) : 1;
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }
      if (travelerDotRef.current) {
        travelerDotRef.current.style.left = `${(ratio * 100).toFixed(2)}%`;
      }

      const nearest = clamp(Math.round(u), 0, maxU);
      if (nearest !== prevActiveIdxRef.current) {
        prevActiveIdxRef.current = nearest;
        setActiveIdx(nearest);
      }
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      worldRenderRef.current = null;
    };
  }, [stations, worldGeometry, maxU, SPACING, FOCAL, FLY_MS, isMobile, reducedMotion, worldRenderRef, onBurstConfetti]);

  const currentStation = stations[activeIdx] || stations[0];
  const isFinale = activeIdx === maxU;
  const letterFontClass =
    message.length > 260
      ? 'text-[1.02rem] sm:text-[1.45rem] leading-[1.6]'
      : message.length > 130
        ? 'text-[1.15rem] sm:text-[1.7rem] leading-[1.58]'
        : 'text-[1.35rem] sm:text-[2rem] leading-[1.5]';

  return (
    <div className="fixed inset-0 z-20 overflow-hidden select-none">
      {/* Soft Edge Vignette (directs optical attention straight to center focal plane) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30"
        style={{
          background:
            'radial-gradient(ellipse 74% 70% at 50% 50%, rgba(4,2,11,0) 46%, rgba(4,2,11,0.58) 100%)',
        }}
      />

      {/* WHISPER-MINIMAL TOP WAYPOINT RAIL (safe-area aware) */}
      <div className="fixed top-[max(0.9rem,env(safe-area-inset-top))] sm:top-6 left-1/2 -translate-x-1/2 z-40 w-[min(64vw,320px)]">
        <div className="relative h-5 flex items-center opacity-75 hover:opacity-100 transition-opacity">
          <div className="w-full h-[1px] rounded-full bg-white/15 overflow-hidden">
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left"
              style={{
                transform: 'scaleX(0)',
                background: 'linear-gradient(90deg, rgba(246,223,154,0.45), #f6df9a)',
              }}
            />
          </div>

          {stations.map((st, idx) => {
            const pct = maxU > 0 ? (idx / maxU) * 100 : 0;
            return (
              <button
                key={st.key}
                type="button"
                onClick={() => flyToStation(idx, false)}
                aria-label={`Go to ${st.label}`}
                style={{ left: `${pct}%` }}
                className="absolute -translate-x-1/2 w-5 h-5 flex items-center justify-center focus:outline-none"
              >
                <span
                  className={`block rounded-full transition-all duration-300 ${
                    idx === activeIdx
                      ? 'w-2 h-2 bg-[#FCEBA7] shadow-[0_0_10px_rgba(252,235,167,0.9)]'
                      : 'w-1.5 h-1.5 bg-white/25 hover:bg-white/65'
                  }`}
                />
              </button>
            );
          })}

          <div
            ref={travelerDotRef}
            aria-hidden="true"
            style={{ left: '0%' }}
            className="pointer-events-none absolute -translate-x-1/2 w-3.5 h-3.5 rounded-full border border-[#FCEBA7]/70"
          />
        </div>
      </div>

      {/* ALL 3D WORLD STATIONS MOUNTED SIMULTANEOUSLY IN TRUE PINHOLE 3D SPACE */}
      <div
        ref={worldStageRef}
        style={{ transformOrigin: '50% 50%', willChange: 'transform', touchAction: 'none' }}
        className="fixed inset-0 z-20 pointer-events-none overflow-hidden"
      >
        {stations.map((st, idx) => (
          <div
            key={st.key}
            ref={el => {
              stationRefs.current[idx] = el;
            }}
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transformOrigin: 'center center',
              visibility: 'hidden',
              willChange: 'transform, opacity',
            }}
            className="flex flex-col items-center justify-center text-center w-[90vw] max-w-[680px]"
          >
            {/* STATION: OVERTURE GATE (Luxury Editorial Title Card) */}
            {st.type === 'overture' && (
              <div className="relative px-3 sm:px-6 py-6 sm:py-10 flex flex-col items-center">
                <div
                  data-z="-140"
                  aria-hidden="true"
                  className="absolute -inset-24 rounded-full pointer-events-none"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(246,223,154,0.16) 0%, rgba(168,85,247,0.09) 42%, rgba(0,0,0,0) 70%)',
                  }}
                />
                <p className="relative text-[10px] sm:text-[11px] font-sans uppercase tracking-[0.38em] text-[#F6DF9A]/85 mb-4 sm:mb-5">
                  From {senderName}
                </p>
                <div className="relative w-12 h-px bg-[#F6DF9A]/45 mb-5 sm:mb-6" />
                <h1 className="relative font-serif font-medium text-[1.95rem] sm:text-[4.25rem] text-[#FFFDF7] leading-[1.1] tracking-[-0.01em] break-words max-w-[88vw]">
                  <span className="italic font-normal text-[#FFF6E5]/85 block text-[1.35rem] sm:text-[2.35rem] mb-2">
                    A birthday celebration for
                  </span>
                  <span className="font-royal tracking-[0.04em] text-[#FFFDF7]">
                    {recipientName}
                  </span>
                </h1>
                <div className="relative w-20 h-px bg-gradient-to-r from-transparent via-[#F6DF9A]/50 to-transparent mt-6 sm:mt-7" />
              </div>
            )}

            {/* STATION: THE BIRTHDAY STAR SHRINE (Unified Locked Focal Plane!) */}
            {st.type === 'star' && (
              <div className="relative px-3 sm:px-4 py-4 sm:py-6 flex flex-col items-center">
                <div
                  data-z="-160"
                  aria-hidden="true"
                  className="absolute -inset-28 rounded-full pointer-events-none"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(246,223,154,0.22) 0%, rgba(236,72,153,0.1) 42%, rgba(0,0,0,0) 72%)',
                  }}
                />

                {displayPortrait && (
                  <div className="relative mb-4 sm:mb-6 flex items-center justify-center">
                    {/* IMPRESSIVE CELESTIAL BACKDROP ANIMATION FOR TRANSPARENT PNG PORTRAITS (only runs near station!) */}
                    {isPortraitTransparent && activeIdx <= 2 && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 flex items-center justify-center"
                      >
                        {/* 1. Slowly rotating volumetric sunburst rays (GPU conic gradient + radial mask) */}
                        <motion.div
                          animate={reducedMotion ? undefined : { rotate: 360 }}
                          transition={{ duration: 38, repeat: Infinity, ease: 'linear' }}
                          className="absolute w-72 h-72 sm:w-[440px] sm:h-[440px] rounded-full opacity-55"
                          style={{
                            background:
                              'conic-gradient(from 0deg, rgba(246,223,154,0.28) 0deg, rgba(246,223,154,0) 22deg, rgba(244,114,182,0.16) 45deg, rgba(0,0,0,0) 68deg, rgba(246,223,154,0.24) 90deg, rgba(0,0,0,0) 118deg, rgba(192,132,252,0.16) 150deg, rgba(0,0,0,0) 180deg, rgba(246,223,154,0.28) 210deg, rgba(0,0,0,0) 242deg, rgba(244,114,182,0.16) 275deg, rgba(0,0,0,0) 308deg, rgba(246,223,154,0.24) 338deg, rgba(246,223,154,0.28) 360deg)',
                            WebkitMaskImage:
                              'radial-gradient(circle, rgba(0,0,0,0.95) 18%, rgba(0,0,0,0.4) 50%, rgba(0,0,0,0) 72%)',
                            maskImage:
                              'radial-gradient(circle, rgba(0,0,0,0.95) 18%, rgba(0,0,0,0.4) 50%, rgba(0,0,0,0) 72%)',
                            willChange: 'transform',
                          }}
                        />

                        {/* 2. Breathing luminous halo ring pulsing softly behind cutout */}
                        <motion.div
                          animate={
                            reducedMotion
                              ? undefined
                              : { scale: [0.92, 1.08, 0.92], opacity: [0.35, 0.72, 0.35] }
                          }
                          transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
                          className="absolute w-52 h-52 sm:w-80 sm:h-80 rounded-full"
                          style={{
                            background:
                              'radial-gradient(circle, rgba(252,235,167,0.3) 0%, rgba(244,114,182,0.16) 44%, rgba(0,0,0,0) 72%)',
                            willChange: 'transform, opacity',
                          }}
                        />

                        {/* 3. Outer & inner counter-rotating fine gold astrolabe rings */}
                        <motion.svg
                          viewBox="0 0 240 240"
                          animate={reducedMotion ? undefined : { rotate: 360 }}
                          transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
                          className="absolute w-64 h-64 sm:w-[370px] sm:h-[370px] opacity-65"
                          style={{ willChange: 'transform' }}
                        >
                          <circle
                            cx="120"
                            cy="120"
                            r="108"
                            fill="none"
                            stroke="#F6DF9A"
                            strokeOpacity="0.45"
                            strokeWidth="0.9"
                            strokeDasharray="3 8"
                          />
                          <circle
                            cx="120"
                            cy="120"
                            r="96"
                            fill="none"
                            stroke="#F9A8D4"
                            strokeOpacity="0.3"
                            strokeWidth="0.7"
                            strokeDasharray="18 14 4 14"
                          />
                          {[0, 90, 180, 270].map(deg => {
                            const rad = (deg * Math.PI) / 180;
                            return (
                              <circle
                                key={deg}
                                cx={120 + Math.cos(rad) * 108}
                                cy={120 + Math.sin(rad) * 108}
                                r="2.6"
                                fill="#FFF5C8"
                              />
                            );
                          })}
                        </motion.svg>

                        <motion.svg
                          viewBox="0 0 240 240"
                          animate={reducedMotion ? undefined : { rotate: -360 }}
                          transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
                          className="absolute w-52 h-52 sm:w-[295px] sm:h-[295px] opacity-55"
                          style={{ willChange: 'transform' }}
                        >
                          <circle
                            cx="120"
                            cy="120"
                            r="84"
                            fill="none"
                            stroke="#FCEBA7"
                            strokeOpacity="0.42"
                            strokeWidth="0.8"
                            strokeDasharray="24 12"
                          />
                          {[45, 135, 225, 315].map(deg => {
                            const rad = (deg * Math.PI) / 180;
                            return (
                              <circle
                                key={deg}
                                cx={120 + Math.cos(rad) * 84}
                                cy={120 + Math.sin(rad) * 84}
                                r="2"
                                fill="#F9A8D4"
                              />
                            );
                          })}
                        </motion.svg>

                        {/* 4. Tilted 3D equatorial stardust orbit ring */}
                        <div
                          className="absolute w-64 h-64 sm:w-[360px] sm:h-[360px] flex items-center justify-center"
                          style={{ transform: 'perspective(600px) rotateX(70deg) rotateZ(-10deg)' }}
                        >
                          <motion.div
                            animate={reducedMotion ? undefined : { rotate: 360 }}
                            transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
                            className="w-full h-full rounded-full border border-[#F6DF9A]/40 relative"
                            style={{ willChange: 'transform' }}
                          >
                            <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-[#FFF7D6] shadow-[0_0_14px_rgba(252,235,167,0.95)]" />
                            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-pink-300 shadow-[0_0_10px_rgba(249,168,212,0.85)]" />
                          </motion.div>
                        </div>
                      </div>
                    )}

                    {isPortraitTransparent ? (
                      <div className="relative z-10 flex flex-col items-center">
                        {/* Seamless bottom-masked PNG cutout so silhouette dissolves organically into the scene */}
                        <div
                          className="relative flex items-end justify-center"
                          style={{
                            WebkitMaskImage:
                              'linear-gradient(to bottom, #000000 0%, #000000 62%, rgba(0,0,0,0.72) 76%, rgba(0,0,0,0.28) 89%, rgba(0,0,0,0) 100%)',
                            maskImage:
                              'linear-gradient(to bottom, #000000 0%, #000000 62%, rgba(0,0,0,0.72) 76%, rgba(0,0,0,0.28) 89%, rgba(0,0,0,0) 100%)',
                          }}
                        >
                          <img
                            src={displayPortrait}
                            alt={recipientName}
                            className="max-h-[195px] sm:max-h-[325px] w-auto object-contain select-none"
                            style={{
                              filter: isMobile
                                ? undefined
                                : 'drop-shadow(0 28px 42px rgba(0,0,0,0.72)) drop-shadow(0 0 28px rgba(246,223,154,0.24))',
                            }}
                          />
                        </div>
                        {/* Soft atmospheric horizon mist cushion blending the lower fade into the cosmos */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -bottom-3 w-56 sm:w-80 h-14 sm:h-20"
                          style={{
                            background:
                              'radial-gradient(ellipse at 50% 65%, rgba(16,9,32,0.72) 0%, rgba(16,9,32,0.34) 48%, rgba(16,9,32,0) 78%)',
                          }}
                        />
                      </div>
                    ) : (
                      /* Sculpted 3D Beveled Heirloom Portrait Frame */
                      <div className="relative flex flex-col items-center justify-center">
                        {/* Subtle rotating halo ring behind 3D portrait */}
                        <motion.svg
                          viewBox="0 0 240 240"
                          aria-hidden="true"
                          animate={reducedMotion ? undefined : { rotate: 360 }}
                          transition={{ duration: 34, repeat: Infinity, ease: 'linear' }}
                          className="pointer-events-none absolute w-56 h-56 sm:w-[320px] sm:h-[320px] opacity-45"
                          style={{ willChange: 'transform' }}
                        >
                          <circle
                            cx="120"
                            cy="120"
                            r="112"
                            fill="none"
                            stroke="#F6DF9A"
                            strokeOpacity="0.48"
                            strokeWidth="0.9"
                            strokeDasharray="6 10"
                          />
                          {[0, 120, 240].map(deg => {
                            const rad = (deg * Math.PI) / 180;
                            return (
                              <circle
                                key={deg}
                                cx={120 + Math.cos(rad) * 112}
                                cy={120 + Math.sin(rad) * 112}
                                r="2.4"
                                fill="#FFF5C8"
                              />
                            );
                          })}
                        </motion.svg>

                        <Tilt3DCard
                          maxTilt={14}
                          glareColor="rgba(252,235,167,0.34)"
                          scaleOnHover={1.04}
                          className="relative z-10 w-[166px] h-[206px] sm:w-[238px] sm:h-[292px] p-[9px] sm:p-[12px] rounded-t-[999px] rounded-b-[1.55rem]"
                          style={{
                            background:
                              'linear-gradient(145deg, #FFF5C8 0%, #D4AF37 26%, #6F511A 54%, #F2D67B 82%, #8A6728 100%)',
                            boxShadow:
                              '0 34px 72px rgba(0,0,0,0.72), 0 12px 26px rgba(212,175,55,0.22), inset 0 2px 3px rgba(255,252,235,0.85), inset 0 -4px 8px rgba(58,38,24,0.65)',
                          }}
                        >
                          {/* Recessed bevelled velvet mat cavity */}
                          <div
                            className="relative w-full h-full p-[4px] rounded-t-[999px] rounded-b-[1.1rem] overflow-hidden"
                            style={{
                              background: 'linear-gradient(180deg, #1b1228 0%, #0d0816 100%)',
                              boxShadow:
                                'inset 0 6px 14px rgba(0,0,0,0.8), inset 0 -2px 6px rgba(252,235,167,0.16)',
                            }}
                          >
                            <div className="relative w-full h-full rounded-t-[999px] rounded-b-[0.9rem] overflow-hidden">
                              <img
                                src={displayPortrait}
                                alt={recipientName}
                                className="w-full h-full object-cover select-none"
                              />
                              {/* Soft travelling specular glass glint (GPU transform only — zero layout thrash!) */}
                              {!reducedMotion && activeIdx <= 2 && (
                                <motion.div
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-y-0 left-0 w-2/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent"
                                  animate={{ x: ['-160%', '280%'] }}
                                  transition={{
                                    duration: 3.6,
                                    repeat: Infinity,
                                    repeatDelay: 2.2,
                                    ease: 'easeInOut',
                                  }}
                                  style={{ willChange: 'transform' }}
                                />
                              )}
                              {/* Delicate inner gold vignette rim */}
                              <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 rounded-t-[999px] rounded-b-[0.9rem]"
                                style={{
                                  boxShadow: 'inset 0 0 18px rgba(0,0,0,0.35)',
                                }}
                              />
                            </div>
                          </div>

                          {/* Corner gold filigree diamond studs */}
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute bottom-2 left-2 w-2 h-2 rotate-45 bg-[#FFF6D6] border border-[#8A6728] shadow"
                          />
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute bottom-2 right-2 w-2 h-2 rotate-45 bg-[#FFF6D6] border border-[#8A6728] shadow"
                          />
                          {/* Top crest jewel */}
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-1.5 left-1/2 -translate-x-1/2 w-3.5 h-3.5 rotate-45 rounded-[2px] bg-gradient-to-br from-[#FFFBE5] via-[#F2D67B] to-[#8A6728] border border-[#FFFBE5]/80 shadow-[0_0_12px_rgba(252,235,167,0.8)]"
                          />
                        </Tilt3DCard>

                        {/* Grounded floating 3D pedestal shadow */}
                        <div
                          aria-hidden="true"
                          className="mt-3 w-32 sm:w-44 h-3 rounded-full pointer-events-none"
                          style={{
                            background:
                              'radial-gradient(ellipse at center, rgba(0,0,0,0.72) 0%, rgba(246,223,154,0.18) 55%, rgba(0,0,0,0) 78%)',
                          }}
                        />
                      </div>
                    )}
                  </div>
                )}

                <div
                  className={`relative z-20 flex flex-col items-center gap-1 ${
                    displayPortrait && isPortraitTransparent ? '-mt-5 sm:-mt-8' : ''
                  }`}
                >
                  <p
                    className="font-serif italic text-[1.45rem] sm:text-[2.15rem] text-[#F6DF9A]/90 tracking-[0.02em]"
                    style={
                      isPortraitTransparent
                        ? { textShadow: '0 4px 20px rgba(4,2,11,0.92)' }
                        : undefined
                    }
                  >
                    Happy Birthday
                  </p>
                  <h2
                    className="font-royal text-[2rem] sm:text-6xl font-semibold tracking-[0.05em] leading-[1.08] text-[#FFFDF7] break-words max-w-[86vw]"
                    style={
                      isPortraitTransparent
                        ? { textShadow: '0 6px 28px rgba(4,2,11,0.92)' }
                        : undefined
                    }
                  >
                    {recipientName}
                  </h2>
                </div>
              </div>
            )}

            {/* STATION: PURE FLOATING 3D MEMORY PRINT (No Extra Caption Clutter) */}
            {st.type === 'memory' && st.photoUrl && (
              <div className="relative w-full max-w-[295px] sm:max-w-[470px] flex flex-col items-center">
                <div
                  data-z="-110"
                  aria-hidden="true"
                  className="absolute -inset-5 sm:-inset-6 rounded-[2rem] border border-[#F6DF9A]/12 pointer-events-none"
                />
                <button
                  type="button"
                  onClick={() => setLightboxUrl(st.photoUrl!)}
                  className="relative w-full rounded-[1.4rem] sm:rounded-[1.5rem] p-2 sm:p-2.5 border border-white/15 bg-[#0e0a1a]/88 sm:bg-black/35 sm:backdrop-blur-md shadow-[0_32px_80px_rgba(0,0,0,0.72)] group focus:outline-none overflow-hidden"
                >
                  <div className="relative rounded-[1.05rem] sm:rounded-[1.15rem] overflow-hidden bg-black/50">
                    <AdaptiveImageCanvas
                      src={st.photoUrl}
                      alt={`Memory ${(st.photoIndex ?? 0) + 1}`}
                      mode="natural"
                      maxHeight={isMobile ? '250px' : '400px'}
                      imgClassName="group-hover:scale-[1.025] transition-transform duration-700"
                    />
                    <span className="absolute bottom-2 left-2.5 px-2 py-0.5 rounded-full bg-black/45 backdrop-blur-sm text-[10px] font-mono tracking-[0.2em] text-white/80">
                      {String((st.photoIndex ?? 0) + 1).padStart(2, '0')} /{' '}
                      {String(photos.length).padStart(2, '0')}
                    </span>
                    <span className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-black/45 border border-white/20 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Maximize2 className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>
              </div>
            )}

            {/* STATION: INTERACTIVE 3D CAKE ALTAR */}
            {st.type === 'cake' && (
              <div className="relative w-full max-w-[320px] sm:max-w-lg flex flex-col items-center">
                <div
                  data-z="-120"
                  aria-hidden="true"
                  className="absolute -inset-12 sm:-inset-16 rounded-full pointer-events-none"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(253,230,138,0.22) 0%, rgba(244,114,182,0.09) 48%, rgba(0,0,0,0) 74%)',
                  }}
                />
                <div className="relative w-full">
                  <Birthday3DCakeArtifact
                    key={cakeResetKey}
                    recipientName={recipientName}
                    onWishGranted={() => {
                      cakeGrantedRef.current = true;
                      setCakeGranted(true);
                      onBurstConfetti(150, 0.5, 0.44);
                      onFireworks(isMobile ? 2 : 4);
                      onWishGrantedToast();
                      // Resume automatically after a brief celebratory beat once the candle is blown out!
                      const cakeIdx = stations.findIndex(s => s.type === 'cake');
                      if (cakeIdx >= 0) {
                        currentURef.current = cakeIdx;
                        targetURef.current = cakeIdx;
                      }
                      autoPhaseRef.current = 'dwelling';
                      dwellElapsedRef.current = Math.max(0, st.dwellMs - 2200);
                      setIsAutoPlaying(true);
                      isAutoPlayingRef.current = true;
                    }}
                  />
                </div>
                {cakeGranted ? (
                  <p className="mt-2.5 text-[11px] font-sans tracking-[0.2em] uppercase text-[#FCEBA7]/85">
                    Wish sent to the stars
                  </p>
                ) : (
                  <p className="mt-2.5 text-[10px] font-sans tracking-[0.22em] uppercase text-white/50">
                    Blow out the candles to continue
                  </p>
                )}
              </div>
            )}

            {/* STATION: SERENE FROSTED MANUSCRIPT LETTER (Locked Inside Card — Zero Drift!) */}
            {st.type === 'letter' && (
              <div className="relative w-full max-w-[600px] px-1 sm:px-2">
                <div
                  data-z="-110"
                  aria-hidden="true"
                  className="absolute -inset-6 sm:-inset-8 rounded-[2.6rem] pointer-events-none"
                  style={{
                    background:
                      'radial-gradient(ellipse at 50% 50%, rgba(246,223,154,0.12) 0%, rgba(0,0,0,0) 70%)',
                  }}
                />
                <article
                  className="relative w-full rounded-[1.5rem] sm:rounded-[1.85rem] px-6 py-7 sm:px-14 sm:py-12 border border-[#F6DF9A]/22 shadow-[0_36px_90px_rgba(0,0,0,0.62)] text-center sm:backdrop-blur-xl max-h-[62svh] overflow-y-auto"
                  style={{
                    background: isMobile
                      ? 'linear-gradient(160deg, rgba(16,12,28,0.94) 0%, rgba(10,7,18,0.96) 100%)'
                      : 'linear-gradient(160deg, rgba(16,12,28,0.8) 0%, rgba(10,7,18,0.9) 100%)',
                  }}
                >
                  <span
                    aria-hidden="true"
                    className="block font-serif text-4xl sm:text-6xl leading-none text-[#F6DF9A]/45 -mb-2 select-none"
                  >
                    “
                  </span>

                  <blockquote
                    className={`font-serif font-normal italic text-[#FFF9EE]/95 break-words ${letterFontClass}`}
                  >
                    {message}
                  </blockquote>

                  <div className="mt-6 sm:mt-8 flex flex-col items-center gap-2">
                    <div className="w-10 h-px bg-[#F6DF9A]/40" />
                    <p className="font-sans text-[11px] uppercase tracking-[0.32em] text-[#F6DF9A]/85 pt-1">
                      {senderName}
                    </p>
                  </div>
                </article>
              </div>
            )}

            {/* STATION: GRAND FINALE (All Images Showcase + Clean Editorial Centerpiece) */}
            {st.type === 'finale' && (
              <div className="relative w-full max-w-2xl px-3 sm:px-4 py-4 sm:py-6 flex flex-col items-center space-y-4 sm:space-y-6">
                <div
                  data-z="-140"
                  aria-hidden="true"
                  className="absolute -inset-24 rounded-full pointer-events-none"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(246,223,154,0.22) 0%, rgba(192,132,252,0.12) 45%, rgba(0,0,0,0) 72%)',
                  }}
                />
                <div className="relative space-y-1.5 sm:space-y-2">
                  <div className="w-10 h-px bg-[#F6DF9A]/50 mx-auto mb-2.5 sm:mb-3" />
                  <p className="font-serif italic text-base sm:text-2xl text-[#F6DF9A]/85">
                    Keep shining brightly
                  </p>
                  <h2 className="font-royal text-[1.9rem] sm:text-5xl font-semibold tracking-[0.04em] text-[#FFFDF7] leading-[1.08] break-words max-w-[86vw]">
                    {recipientName}
                  </h2>
                  <p className="pt-1 text-[11px] sm:text-xs font-sans uppercase tracking-[0.28em] text-[#F6DF9A]/85">
                    With love from <span className="text-[#FFFDF7] font-semibold">{senderName}</span>
                  </p>
                </div>

                {/* All Uploaded Photos Collage */}
                {finalePhotos.length > 0 && (
                  <div className="relative w-full flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5 py-1 max-h-[36svh] overflow-y-auto px-1">
                    {finalePhotos.map((url, pIdx) => {
                      const tilts = [-4, 3, -2, 4, -3, 2];
                      const deg = tilts[pIdx % tilts.length];
                      const isPortrait = pIdx === 0 && Boolean(displayPortrait) && url === displayPortrait;
                      return (
                        <button
                          key={`${pIdx}-${url}`}
                          type="button"
                          onClick={() => setLightboxUrl(url)}
                          aria-label={`View photo ${pIdx + 1}`}
                          style={{ transform: `rotate(${deg}deg)` }}
                          className="group relative rounded-xl p-1 sm:p-1.5 bg-[#0e0a1a]/70 border border-[#F6DF9A]/35 shadow-[0_14px_30px_rgba(0,0,0,0.55)] hover:scale-105 hover:!rotate-0 hover:z-10 transition-all duration-300 focus:outline-none"
                        >
                          <div className="w-16 h-16 sm:w-24 sm:h-24 rounded-lg overflow-hidden bg-black/50">
                            <img
                              src={url}
                              alt={`Memory ${pIdx + 1}`}
                              className={`w-full h-full ${
                                isPortrait && isPortraitTransparent ? 'object-contain' : 'object-cover'
                              } group-hover:scale-105 transition-transform duration-500`}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="relative flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handleReplay}
                    className="px-5 py-2.5 rounded-full bg-[#F6DF9A] hover:bg-[#FCEBA7] text-[#140F22] font-semibold text-xs sm:text-sm flex items-center gap-2 shadow-lg transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Replay</span>
                  </button>

                  {isPreview && onClosePreview ? (
                    <button
                      type="button"
                      onClick={onClosePreview}
                      className="px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs sm:text-sm font-medium flex items-center gap-2 transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Back</span>
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={onShare}
                        className="px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs sm:text-sm font-medium flex items-center gap-2 transition-colors"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Share</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          window.location.href = `${window.location.origin}/tools/birthday-wishes`;
                        }}
                        className="px-4 py-2.5 rounded-full bg-white/[0.06] hover:bg-white/15 border border-white/15 text-white/85 text-xs sm:text-sm font-medium flex items-center gap-2 transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Send Wish</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Synced Cinema Lyric Subtitle (floats silently above bottom dock when lyrics match) */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-[calc(4.6rem+env(safe-area-inset-bottom))] sm:bottom-[5rem] z-30 flex justify-center min-h-[2rem]"
      >
        <AnimatePresence exitBeforeEnter>
          {activeLyric && (
            <motion.p
              key={activeLyric}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="font-serif italic text-base sm:text-xl text-[#FFF9EE]/92 text-center max-w-[92vw] sm:max-w-2xl leading-snug tracking-[0.015em]"
              style={{
                textShadow: '0 2px 14px rgba(4,2,11,0.92), 0 0 24px rgba(246,223,154,0.28)',
              }}
            >
              {activeLyric}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* Whisper-Minimal Bottom Transport Pill (shifted right on mobile so AudioPlayer never overlaps!) */}
      <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-3 sm:right-auto sm:left-1/2 sm:-translate-x-1/2 z-40 flex items-center gap-0.5 sm:gap-1 px-1.5 sm:px-2 py-1.5 rounded-full bg-[#0a0614]/60 backdrop-blur-xl border border-white/15 shadow-2xl">
        <button
          type="button"
          onClick={() => flyToStation(Math.max(0, activeIdx - 1), false)}
          disabled={activeIdx === 0}
          aria-label="Previous"
          className="p-2 rounded-full text-white/75 hover:text-white hover:bg-white/10 disabled:opacity-25 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {isFinale && !isAutoPlaying ? (
          <button
            type="button"
            onClick={handleReplay}
            aria-label="Replay"
            className="w-9 h-9 rounded-full bg-[#F6DF9A] text-[#140F22] flex items-center justify-center hover:bg-[#FCEBA7] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setIsAutoPlaying(p => {
                const next = !p;
                isAutoPlayingRef.current = next;
                if (next) {
                  const snap = clamp(Math.round(currentURef.current), 0, maxU);
                  flyToStation(snap, true);
                }
                return next;
              });
            }}
            aria-label={isAutoPlaying ? 'Pause' : 'Play'}
            className="w-9 h-9 rounded-full bg-[#F6DF9A] text-[#140F22] flex items-center justify-center hover:bg-[#FCEBA7] transition-colors"
          >
            {isAutoPlaying ? (
              <Pause className="w-3.5 h-3.5" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
            )}
          </button>
        )}

        <button
          type="button"
          onClick={() => flyToStation(Math.min(maxU, activeIdx + 1), false)}
          disabled={isFinale}
          aria-label="Next"
          className="p-2 rounded-full text-white/75 hover:text-white hover:bg-white/10 disabled:opacity-25 transition-colors"
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        <span className="w-px h-4 bg-white/15 mx-0.5" aria-hidden="true" />

        <button
          type="button"
          onClick={() => {
            onBurstConfetti(120);
            onFireworks(isMobile ? 1 : 2);
          }}
          aria-label="Confetti"
          className="p-2 rounded-full text-[#F6DF9A]/90 hover:text-[#FCEBA7] hover:bg-white/10 transition-colors"
        >
          <PartyPopper className="w-4 h-4" />
        </button>

        {onToggleFullscreen && (
          <button
            type="button"
            onClick={onToggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            className="p-2 rounded-full text-white/75 hover:text-white hover:bg-white/10 transition-colors"
          >
            {isFullscreen ? (
              <Minimize2 className="w-3.5 h-3.5" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5" />
            )}
          </button>
        )}
      </div>

      {/* Fullscreen Memory Lightbox */}
      <AnimatePresence>
        {lightboxUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxUrl(null)}
            className="fixed inset-0 z-[90] bg-black/92 backdrop-blur-xl flex items-center justify-center p-4"
          >
            <button
              type="button"
              onClick={() => setLightboxUrl(null)}
              aria-label="Close photo"
              className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
            <motion.img
              src={lightboxUrl}
              alt="Memory detail"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={e => e.stopPropagation()}
              className="max-w-[92vw] max-h-[84vh] object-contain rounded-2xl border border-white/20 shadow-2xl"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Birthday3DWorldExplorer;
