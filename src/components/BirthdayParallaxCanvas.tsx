import React, { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';

export interface BirthdayCameraState {
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  roll?: number;
}

export interface WorldWaypoint {
  x: number;
  y: number;
  z: number;
  color?: string;
}

export interface WorldPortalRing {
  x: number;
  y: number;
  z: number;
  radius: number;
  color: string;
  tiltX?: number;
  tiltY?: number;
}

export interface BirthdayWorldRenderState {
  camX: number;
  camY: number;
  camZ: number;
  camYaw: number;
  camPitch: number;
  camRoll: number;
  focal: number;
  waypoints: WorldWaypoint[];
  portals: WorldPortalRing[];
  activeU: number;
  worldLengthZ: number;
}

export interface BirthdayParallaxCanvasHandle {
  burstConfetti: (count?: number, originXRatio?: number, originYRatio?: number) => void;
  launchFireworks: (waves?: number) => void;
}

interface WorldStar {
  x: number;
  y: number;
  z: number;
  size: number;
  alpha: number;
  tint: string;
  kind: 'star' | 'orb' | 'spark';
  phase: number;
}

interface Confetti3D {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  color: string;
  backColor: string;
  rotZ: number;
  vRotZ: number;
  tilt: number;
  vTilt: number;
  swayPhase: number;
  swaySpeed: number;
  opacity: number;
  gravity: number;
  drag: number;
  isStreamer: boolean;
}

interface BurstSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

const CONFETTI_PALETTE: Array<[string, string]> = [
  ['#f472b6', '#be185d'],
  ['#c084fc', '#7e22ce'],
  ['#fde68a', '#d97706'],
  ['#7dd3fc', '#0284c7'],
  ['#6ee7b7', '#059669'],
  ['#fda4af', '#e11d48'],
  ['#fff7d6', '#d4af37'],
];

const DEPTH_COLORS = ['#fff6d6', '#f9a8d4', '#d8b4fe', '#fde68a', '#93c5fd', '#ffffff'];

interface BirthdayParallaxCanvasProps {
  isMobile: boolean;
  reducedMotion: boolean;
  scrollContainerRef?: React.RefObject<HTMLElement>;
  cameraStateRef?: React.MutableRefObject<BirthdayCameraState>;
  worldRenderRef?: React.MutableRefObject<BirthdayWorldRenderState | null>;
}

/**
 * Unified DPR-capped 60fps Canvas 2D 3D-World Engine:
 *  - When `worldRenderRef.current` is active (Blender 2.5D Exploration mode):
 *      * Real pinhole-projected perspective floor grid that glides beneath the camera
 *      * Luminous curved spline flight path & guide beacons linking every 3D station
 *      * Physical 3D portal arches you fly right through between stations
 *      * World-anchored 3D stars, dust motes & volumetric bokeh orbs
 *  - Always renders:
 *      * Dual-sided 3D-tumbling metallic confetti ribbons & firework bursts
 */
const BirthdayParallaxCanvas = forwardRef<BirthdayParallaxCanvasHandle, BirthdayParallaxCanvasProps>(
  ({ isMobile, reducedMotion, scrollContainerRef, cameraStateRef, worldRenderRef }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const confettiRef = useRef<Confetti3D[]>([]);
    const sparksRef = useRef<BurstSpark[]>([]);
    const timersRef = useRef<number[]>([]);
    const wakeRafRef = useRef<(() => void) | null>(null);

    useImperativeHandle(ref, () => ({
      burstConfetti: (count = 110, originXRatio, originYRatio) => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        const capped = isMobile ? Math.min(count, 65) : Math.min(count, 170);
        const list = confettiRef.current;

        for (let i = 0; i < capped; i++) {
          const fromCustom = originXRatio !== undefined && originYRatio !== undefined;
          const fromLeft = i % 2 === 0;
          const ox = fromCustom ? w * originXRatio : fromLeft ? w * 0.14 : w * 0.86;
          const oy = fromCustom ? h * originYRatio : h * 0.68;
          const angle = fromCustom
            ? Math.random() * Math.PI * 2
            : fromLeft
              ? -Math.PI * (0.18 + Math.random() * 0.34)
              : -Math.PI * (0.48 + Math.random() * 0.34);
          const speed = fromCustom ? 3.5 + Math.random() * 10 : 7 + Math.random() * 11;
          const [color, backColor] = CONFETTI_PALETTE[i % CONFETTI_PALETTE.length];
          const isStreamer = i % 7 === 0;

          list.push({
            x: ox + (Math.random() - 0.5) * 32,
            y: oy + (Math.random() - 0.5) * 20,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - (fromCustom ? 3.5 : 2),
            w: isStreamer ? 4.5 : 7 + Math.random() * 6,
            h: isStreamer ? 16 + Math.random() * 10 : 4 + Math.random() * 4,
            color,
            backColor,
            rotZ: Math.random() * Math.PI * 2,
            vRotZ: (Math.random() - 0.5) * 0.2,
            tilt: Math.random() * Math.PI * 2,
            vTilt: 0.08 + Math.random() * 0.16,
            swayPhase: Math.random() * Math.PI * 2,
            swaySpeed: 0.04 + Math.random() * 0.05,
            opacity: 1,
            gravity: isStreamer ? 0.17 : 0.22 + Math.random() * 0.05,
            drag: isStreamer ? 0.985 : 0.988,
            isStreamer,
          });
        }

        if (list.length > (isMobile ? 220 : 520)) {
          confettiRef.current = list.slice(list.length - (isMobile ? 220 : 520));
        }
        wakeRafRef.current?.();
      },

      launchFireworks: (waves = 3) => {
        const spawnBurst = () => {
          const w = window.innerWidth;
          const h = window.innerHeight;
          const cx = w * (0.18 + Math.random() * 0.64);
          const cy = h * (0.16 + Math.random() * 0.36);
          const colorPair = CONFETTI_PALETTE[Math.floor(Math.random() * CONFETTI_PALETTE.length)];
          const sparkCount = isMobile ? 26 : 48;

          for (let i = 0; i < sparkCount; i++) {
            const ang = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.15;
            const spd = 2.2 + Math.random() * 7;
            sparksRef.current.push({
              x: cx,
              y: cy,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              life: 0,
              maxLife: 48 + Math.random() * 28,
              size: 1.8 + Math.random() * 2.4,
              color: i % 2 === 0 ? colorPair[0] : '#fff7d6',
            });
          }
          wakeRafRef.current?.();
        };

        for (let i = 0; i < waves; i++) {
          const id = window.setTimeout(spawnBurst, i * 310);
          timersRef.current.push(id);
        }
      },
    }));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d', { alpha: true });
      if (!ctx) return;

      let width = window.innerWidth;
      let height = window.innerHeight;
      let dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1 : 2);

      const resize = () => {
        width = window.innerWidth;
        height = window.innerHeight;
        dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1 : 2);
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      resize();
      window.addEventListener('resize', resize, { passive: true });

      // World-space stars distributed through a giant 3D corridor box that wraps seamlessly
      const STAR_COUNT = reducedMotion ? 20 : isMobile ? 34 : 145;
      const SPREAD_X = isMobile ? 1700 : 3200;
      const SPREAD_Y = isMobile ? 1400 : 1900;
      const STAR_DEPTH = 3400;

      const worldStars: WorldStar[] = Array.from({ length: STAR_COUNT }, (_, i) => {
        const isOrb = !isMobile && i % 11 === 0;
        const isStar = i % 4 === 0 && !isOrb;
        return {
          x: (Math.random() - 0.5) * SPREAD_X,
          y: (Math.random() - 0.5) * SPREAD_Y - 120,
          z: -Math.random() * STAR_DEPTH,
          size: isOrb ? 26 + Math.random() * 44 : isStar ? 2.6 + Math.random() * 2.2 : 1.4 + Math.random() * 1.9,
          alpha: isOrb ? 0.06 + Math.random() * 0.07 : 0.28 + Math.random() * 0.62,
          tint: DEPTH_COLORS[i % DEPTH_COLORS.length],
          kind: isOrb ? 'orb' : isStar ? 'star' : 'spark',
          phase: Math.random() * Math.PI * 2,
        };
      });

      let targetMX = 0;
      let targetMY = 0;
      let smoothMX = 0;
      let smoothMY = 0;

      const onPointerMove = (e: PointerEvent) => {
        if (e.pointerType !== 'mouse') return;
        targetMX = (e.clientX / width - 0.5) * 65;
        targetMY = (e.clientY / height - 0.5) * 45;
      };
      if (!isMobile && !reducedMotion) {
        window.addEventListener('pointermove', onPointerMove, { passive: true });
      }

      const getScrollY = () => {
        const scroller = scrollContainerRef?.current;
        return scroller ? scroller.scrollTop : window.scrollY;
      };

      let lastScroll = getScrollY();
      let scrollVel = 0;
      let lastFrame = 0;
      let rafId = 0;
      let paused = document.hidden;

      // Helper: project world point (wx, wy, wz) to 2D canvas screen coordinates
      const project3D = (
        wx: number,
        wy: number,
        wz: number,
        camX: number,
        camY: number,
        camZ: number,
        yawRad: number,
        pitchRad: number,
        focal: number,
        halfW: number,
        halfH: number
      ): { sx: number; sy: number; scale: number; depth: number } | null => {
        let rx = wx - camX;
        let ry = wy - camY;
        let rz = camZ - wz; // positive = ahead of camera

        // Rotate world opposite camera yaw (around Y)
        const cosY = Math.cos(-yawRad);
        const sinY = Math.sin(-yawRad);
        const x1 = rx * cosY - rz * sinY;
        const z1 = rx * sinY + rz * cosY;

        // Rotate opposite camera pitch (around X)
        const cosP = Math.cos(-pitchRad);
        const sinP = Math.sin(-pitchRad);
        const y2 = ry * cosP - z1 * sinP;
        const z2 = ry * sinP + z1 * cosP;

        if (z2 < 65 || z2 > 4200) return null;
        const scale = focal / z2;
        return {
          sx: halfW + x1 * scale,
          sy: halfH + y2 * scale,
          scale,
          depth: z2,
        };
      };

      const drawFrame = (now: number) => {
        if (paused) {
          rafId = 0;
          return;
        }

        const hasActiveBursts = confettiRef.current.length > 0 || sparksRef.current.length > 0;
        if (reducedMotion && !hasActiveBursts && !worldRenderRef?.current) {
          rafId = 0;
          return;
        }

        rafId = requestAnimationFrame(drawFrame);

        if (isMobile && !hasActiveBursts && now - lastFrame < 33) return;
        const dt = Math.min(2, lastFrame ? (now - lastFrame) / 16.67 : 1);
        lastFrame = now;
        const timeSec = now * 0.001;

        ctx.clearRect(0, 0, width, height);

        const halfW = width * 0.5;
        const halfH = height * 0.5;
        const world = worldRenderRef?.current;

        if (world) {
          // =================================================================
          // BLENDER 2.5D CONTINUOUS WORLD RENDERER
          // =================================================================
          const { camX, camY, camZ, camYaw, camPitch, camRoll, focal, waypoints, portals } = world;
          const yawRad = (camYaw * Math.PI) / 180;
          const pitchRad = (camPitch * Math.PI) / 180;
          const rollRad = (camRoll * Math.PI) / 180;

          ctx.save();
          if (Math.abs(rollRad) > 0.0005) {
            ctx.translate(halfW, halfH);
            ctx.rotate(rollRad);
            ctx.translate(-halfW, -halfH);
          }

          // A. True 3D World-Anchored Floor Perspective Grid (glides beneath the camera!)
          const floorY = 390;
          const gridStep = isMobile ? 440 : 280;
          const minZ = Math.floor((camZ - 3600) / gridStep) * gridStep;
          const maxZ = Math.ceil((camZ - 140) / gridStep) * gridStep;
          const gridHalfX = isMobile ? 1500 : 2600;
          const baseX = Math.floor(camX / gridStep) * gridStep;

          ctx.lineWidth = 1;
          // Cross-aisle horizontal grid lines receding softly into fog
          for (let gz = minZ; gz <= maxZ; gz += gridStep) {
            const pL = project3D(baseX - gridHalfX, floorY, gz, camX, camY, camZ, yawRad, pitchRad, focal, halfW, halfH);
            const pR = project3D(baseX + gridHalfX, floorY, gz, camX, camY, camZ, yawRad, pitchRad, focal, halfW, halfH);
            if (!pL || !pR) continue;
            const fade = Math.max(0, Math.min(1, 1 - pL.depth / 3600)) * Math.max(0, Math.min(1, pL.depth / 520));
            ctx.strokeStyle = `rgba(255, 240, 210, ${fade * 0.085})`;
            ctx.beginPath();
            ctx.moveTo(pL.sx, pL.sy);
            ctx.lineTo(pR.sx, pR.sy);
            ctx.stroke();
          }

          // Longitudinal depth perspective lanes running toward the vanishing point
          for (let gx = baseX - gridHalfX; gx <= baseX + gridHalfX; gx += gridStep) {
            const pNear = project3D(gx, floorY, camZ - 160, camX, camY, camZ, yawRad, pitchRad, focal, halfW, halfH);
            const pFar = project3D(gx, floorY, camZ - 3500, camX, camY, camZ, yawRad, pitchRad, focal, halfW, halfH);
            if (!pNear || !pFar) continue;
            const distFromCenter = Math.abs(gx - camX) / gridHalfX;
            const laneAlpha = Math.max(0, 1 - distFromCenter) * 0.095;
            if (isMobile) {
              // Zero per-frame gradient allocation on mobile (saves heavy GC stalls!)
              ctx.strokeStyle = `rgba(232, 204, 216, ${laneAlpha * 0.78})`;
            } else {
              const grad = ctx.createLinearGradient(pNear.sx, pNear.sy, pFar.sx, pFar.sy);
              grad.addColorStop(0, `rgba(246, 223, 154, 0)`);
              grad.addColorStop(0.3, `rgba(246, 223, 154, ${laneAlpha})`);
              grad.addColorStop(0.75, `rgba(216, 180, 254, ${laneAlpha * 0.55})`);
              grad.addColorStop(1, `rgba(56, 189, 248, 0)`);
              ctx.strokeStyle = grad;
            }
            ctx.beginPath();
            ctx.moveTo(pNear.sx, pNear.sy);
            ctx.lineTo(pFar.sx, pFar.sy);
            ctx.stroke();
          }

          // B. Whisper-Refined Luminous Spline Flight Path Connecting Every Station
          if (waypoints.length > 1) {
            const samplesPerSeg = isMobile ? 7 : 18;
            ctx.save();
            ctx.lineWidth = isMobile ? 1.2 : 1.5;
            ctx.lineCap = 'round';

            let prevPt: { sx: number; sy: number; depth: number } | null = null;
            for (let i = 0; i < waypoints.length - 1; i++) {
              const a = waypoints[i];
              const b = waypoints[i + 1];
              for (let s = 0; s <= samplesPerSeg; s++) {
                const t = s / samplesPerSeg;
                // Smooth S-curve X blend to match camera spline flight
                const ease = t * t * (3 - 2 * t);
                const wx = a.x + (b.x - a.x) * ease;
                const wy = floorY - 8 + (a.y + (b.y - a.y) * ease) * 0.25;
                const wz = a.z + (b.z - a.z) * t;
                const pr = project3D(wx, wy, wz, camX, camY, camZ, yawRad, pitchRad, focal, halfW, halfH);

                if (pr && prevPt && Math.abs(pr.depth - prevPt.depth) < 900) {
                  const alpha = Math.max(0, Math.min(1, 1 - pr.depth / 3400)) * 0.38;
                  ctx.strokeStyle = `rgba(246, 223, 154, ${alpha})`;
                  ctx.beginPath();
                  ctx.moveTo(prevPt.sx, prevPt.sy);
                  ctx.lineTo(pr.sx, pr.sy);
                  ctx.stroke();

                  // Soft pulsing guide beacon dot
                  if (s % 6 === 0 && pr.depth > 220) {
                    const pulse = 0.55 + 0.45 * Math.sin(timeSec * 3.0 - i * 1.4 - t * 6);
                    const dotR = Math.max(1, 3.2 * pr.scale);
                    ctx.fillStyle = `rgba(255, 248, 220, ${alpha * (0.65 + pulse * 0.35)})`;
                    ctx.beginPath();
                    ctx.arc(pr.sx, pr.sy, dotR, 0, Math.PI * 2);
                    ctx.fill();
                  }
                }
                prevPt = pr;
              }
            }
            ctx.restore();
          }

          // C. Physical 3D Portal Rings with DoF Softening (soften & widen off-focus!)
          const ringSteps = isMobile ? 20 : 44;
          for (let r = 0; r < portals.length; r++) {
            const portal = portals[r];
            const dz = camZ - portal.z;
            if (dz < 90 || dz > 3800) continue;

            const depthAlpha = Math.max(0, Math.min(1, 1 - dz / 3800)) * Math.max(0, Math.min(1, dz / 380));
            const ringCoc = Math.min(1, Math.abs(dz - focal) / 1400);
            const rotY = (portal.tiltY ?? 0) + Math.sin(timeSec * 0.4 + r) * 0.08;
            const cosRY = Math.cos(rotY);
            const sinRY = Math.sin(rotY);

            ctx.save();
            ctx.strokeStyle = portal.color;
            ctx.globalAlpha = depthAlpha * (0.34 - ringCoc * 0.14);
            ctx.lineWidth = Math.max(0.8, Math.min(7, (focal / dz) * (1.8 + ringCoc * 4.5)));
            ctx.beginPath();

            let started = false;
            for (let k = 0; k <= ringSteps; k++) {
              const ang = (Math.PI * 2 * k) / ringSteps;
              const lx = Math.cos(ang) * portal.radius;
              const ly = Math.sin(ang) * portal.radius;
              const wx = portal.x + lx * cosRY;
              const wy = portal.y + ly;
              const wz = portal.z + lx * sinRY;
              const p = project3D(wx, wy, wz, camX, camY, camZ, yawRad, pitchRad, focal, halfW, halfH);
              if (!p) continue;
              if (!started) {
                ctx.moveTo(p.sx, p.sy);
                started = true;
              } else {
                ctx.lineTo(p.sx, p.sy);
              }
            }
            if (started) ctx.stroke();

            // Subtle orbiting glint node on each portal ring
            const nodeAng = timeSec * (0.4 + (r % 3) * 0.12) + r * 1.7;
            const nlx = Math.cos(nodeAng) * portal.radius;
            const nly = Math.sin(nodeAng) * portal.radius;
            const np = project3D(
              portal.x + nlx * cosRY,
              portal.y + nly,
              portal.z + nlx * sinRY,
              camX,
              camY,
              camZ,
              yawRad,
              pitchRad,
              focal,
              halfW,
              halfH
            );
            if (np) {
              ctx.globalAlpha = depthAlpha * 0.65;
              ctx.fillStyle = '#fff7d6';
              ctx.beginPath();
              ctx.arc(np.sx, np.sy, Math.max(1.2, (3.2 + ringCoc * 3.5) * np.scale), 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
          }

          // D. World-Anchored 3D Stars & True Optical Circle-of-Confusion DoF Bokeh!
          for (let i = 0; i < worldStars.length; i++) {
            const st = worldStars[i];
            if (!reducedMotion) {
              st.y -= 0.16 * dt;
              if (st.y < -SPREAD_Y * 0.55) st.y = SPREAD_Y * 0.45;
            }
            // Wrap Z relative to camera so corridor never runs out of stars
            let relZ = st.z - (camZ - STAR_DEPTH);
            relZ = ((relZ % STAR_DEPTH) + STAR_DEPTH) % STAR_DEPTH;
            const wz = camZ - relZ - 70;

            let relX = st.x - camX;
            relX = ((relX + SPREAD_X * 0.5) % SPREAD_X + SPREAD_X) % SPREAD_X - SPREAD_X * 0.5;
            const wx = camX + relX;

            const p = project3D(wx, st.y, wz, camX, camY, camZ, yawRad, pitchRad, focal, halfW, halfH);
            if (!p || p.sx < -90 || p.sx > width + 90 || p.sy < -90 || p.sy > height + 90) continue;

            const depthFade = Math.max(0.05, Math.min(1, 1 - p.depth / STAR_DEPTH));
            const twinkle = 0.72 + 0.28 * Math.sin(timeSec * 2.0 + st.phase);
            // Circle of Confusion (0 = razor-sharp on focal plane, 1 = wide lens bokeh!)
            const coc = Math.max(0, Math.min(1, (Math.abs(p.depth - focal) - 220) / 1350));
            const baseR = st.size * p.scale;

            if (st.kind === 'orb' || coc > 0.34) {
              // Soft optical lens bokeh disc (larger + softer translucent falloff + delicate rim)
              const bokehR = Math.max(
                st.kind === 'orb' ? 8 : 2.6,
                st.kind === 'orb' ? baseR * (1.2 + coc * 0.75) : baseR * (1.1 + coc * 3.1)
              );
              const bAlpha = st.alpha * depthFade * twinkle * (st.kind === 'orb' ? 0.85 : 0.42 - coc * 0.18);
              if (bAlpha > 0.01) {
                ctx.globalAlpha = bAlpha;
                ctx.fillStyle = st.tint;
                ctx.beginPath();
                ctx.arc(p.sx, p.sy, bokehR, 0, Math.PI * 2);
                ctx.fill();

                if (!isMobile && bokehR > 5.5) {
                  ctx.globalAlpha = bAlpha * 0.55;
                  ctx.strokeStyle = st.tint;
                  ctx.lineWidth = 0.8;
                  ctx.beginPath();
                  ctx.arc(p.sx, p.sy, bokehR * 0.94, 0, Math.PI * 2);
                  ctx.stroke();
                }
              }
            } else if (st.kind === 'star' && baseR > 1.5 && !isMobile) {
              // Razor-sharp in-focus 4-point specular glint
              ctx.globalAlpha = st.alpha * depthFade * twinkle;
              ctx.fillStyle = st.tint;
              const arm = baseR * 2.6;
              const waist = baseR * 0.32;
              ctx.beginPath();
              ctx.moveTo(p.sx, p.sy - arm);
              ctx.quadraticCurveTo(p.sx + waist, p.sy - waist, p.sx + arm, p.sy);
              ctx.quadraticCurveTo(p.sx + waist, p.sy + waist, p.sx, p.sy + arm);
              ctx.quadraticCurveTo(p.sx - waist, p.sy + waist, p.sx - arm, p.sy);
              ctx.quadraticCurveTo(p.sx - waist, p.sy - waist, p.sx, p.sy - arm);
              ctx.closePath();
              ctx.fill();
            } else {
              ctx.globalAlpha = st.alpha * depthFade * twinkle;
              ctx.fillStyle = st.tint;
              ctx.beginPath();
              ctx.arc(p.sx, p.sy, Math.max(1.0, baseR * 1.1), 0, Math.PI * 2);
              ctx.fill();
            }
          }

          ctx.restore();
        } else {
          // Fallback classic scroll-mode 3D starfield
          const currentScroll = getScrollY();
          const delta = currentScroll - lastScroll;
          lastScroll = currentScroll;
          scrollVel = isMobile ? 0 : scrollVel * 0.86 + Math.max(-45, Math.min(45, delta)) * 0.24;

          smoothMX += (targetMX - smoothMX) * 0.06;
          smoothMY += (targetMY - smoothMY) * 0.06;

          const cam = cameraStateRef?.current;
          const cx = halfW - smoothMX - (cam ? cam.yaw * 4 : 0);
          const cy = halfH - smoothMY + (cam ? cam.pitch * 3 : 0);

          for (let i = 0; i < worldStars.length; i++) {
            const st = worldStars[i];
            if (!reducedMotion) {
              st.y -= (0.28 + scrollVel * 0.12) * dt;
              st.z += (0.55 + Math.abs(scrollVel) * 0.35) * dt;
              if (st.z > 0) st.z = -STAR_DEPTH * 0.55;
              if (st.y < -SPREAD_Y * 0.55) st.y = SPREAD_Y * 0.45;
              if (st.y > SPREAD_Y * 0.55) st.y = -SPREAD_Y * 0.45;
            }
            const dist = Math.max(140, -st.z * 0.45 + 160);
            const scale = 460 / dist;
            const sx = cx + st.x * 0.48 * scale;
            const sy = cy + st.y * 0.55 * scale;
            if (sx < -60 || sx > width + 60 || sy < -60 || sy > height + 60) continue;

            const depthFade = Math.max(0.08, Math.min(1, 1 - dist / 1700));
            const twinkle = 0.72 + 0.28 * Math.sin(timeSec * 2 + st.phase);
            ctx.globalAlpha = st.alpha * depthFade * twinkle;
            ctx.fillStyle = st.tint;
            ctx.beginPath();
            ctx.arc(sx, sy, Math.max(1.1, (st.kind === 'orb' ? 12 : st.size) * scale), 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // 2. Firework Sparks (Screen Overlay Space)
        if (sparksRef.current.length > 0) {
          const nextSparks: BurstSpark[] = [];
          for (let i = 0; i < sparksRef.current.length; i++) {
            const s = sparksRef.current[i];
            s.life += dt;
            if (s.life >= s.maxLife) continue;
            s.x += s.vx * dt;
            s.y += s.vy * dt;
            s.vx *= Math.pow(0.96, dt);
            s.vy = s.vy * Math.pow(0.96, dt) + 0.08 * dt;
            const fade = 1 - s.life / s.maxLife;
            ctx.globalAlpha = Math.max(0, fade);
            ctx.fillStyle = s.color;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.size * (0.5 + fade * 0.5), 0, Math.PI * 2);
            ctx.fill();
            nextSparks.push(s);
          }
          sparksRef.current = nextSparks;
        }

        // 3. 3D-Tumbling Metallic Confetti Ribbons
        if (confettiRef.current.length > 0) {
          const nextConfetti: Confetti3D[] = [];
          for (let i = 0; i < confettiRef.current.length; i++) {
            const c = confettiRef.current[i];
            c.swayPhase += c.swaySpeed * dt;
            c.x += (c.vx + Math.sin(c.swayPhase) * 1.35) * dt;
            c.y += c.vy * dt;
            c.vy += c.gravity * dt;
            const dragPow = Math.pow(c.drag, dt);
            c.vx *= dragPow;
            c.rotZ += c.vRotZ * dt;
            c.tilt += c.vTilt * dt;

            if (c.y > height * 0.82) {
              c.opacity -= 0.022 * dt;
            }
            if (c.opacity <= 0.02 || c.y > height + 60) continue;

            const flipCos = Math.cos(c.tilt);
            const scaleY = Math.max(0.14, Math.abs(flipCos));
            ctx.save();
            ctx.globalAlpha = Math.min(1, Math.max(0, c.opacity));
            ctx.translate(c.x, c.y);
            ctx.rotate(c.rotZ);
            ctx.scale(1, scaleY);
            ctx.fillStyle = flipCos >= 0 ? c.color : c.backColor;
            ctx.fillRect(-c.w * 0.5, -c.h * 0.5, c.w, c.h);
            ctx.restore();
            nextConfetti.push(c);
          }
          confettiRef.current = nextConfetti;
        }

        ctx.globalAlpha = 1;
      };

      const startLoop = () => {
        if (!rafId && !paused) {
          lastFrame = 0;
          rafId = requestAnimationFrame(drawFrame);
        }
      };
      wakeRafRef.current = startLoop;

      const onVisibility = () => {
        paused = document.hidden;
        if (!paused) startLoop();
      };
      document.addEventListener('visibilitychange', onVisibility);

      if (reducedMotion && !worldRenderRef?.current) {
        drawFrame(performance.now());
      } else {
        startLoop();
      }

      return () => {
        wakeRafRef.current = null;
        if (rafId) cancelAnimationFrame(rafId);
        timersRef.current.forEach(t => clearTimeout(t));
        timersRef.current = [];
        window.removeEventListener('resize', resize);
        if (!isMobile && !reducedMotion) {
          window.removeEventListener('pointermove', onPointerMove);
        }
        document.removeEventListener('visibilitychange', onVisibility);
      };
    }, [isMobile, reducedMotion, scrollContainerRef, cameraStateRef, worldRenderRef]);

    return (
      <canvas
        ref={canvasRef}
        className="fixed inset-0 pointer-events-none z-10"
        style={{ willChange: 'transform' }}
        aria-hidden="true"
      />
    );
  }
);

BirthdayParallaxCanvas.displayName = 'BirthdayParallaxCanvas';

export default BirthdayParallaxCanvas;
