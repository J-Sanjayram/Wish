import React, { useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useIsMobile } from '../../utils/useIsMobile';

interface Tilt3DCardProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  maxTilt?: number;
  perspective?: number;
  glareColor?: string;
  scaleOnHover?: number;
  onClick?: () => void;
}

export const Tilt3DCard: React.FC<Tilt3DCardProps> = ({
  children,
  className = '',
  style,
  maxTilt = 14,
  perspective = 1200,
  glareColor = 'rgba(255, 255, 255, 0.22)',
  scaleOnHover = 1.02,
  onClick,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const hovering = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 220, damping: 24, mass: 0.6 });
  const smoothY = useSpring(mouseY, { stiffness: 220, damping: 24, mass: 0.6 });
  const smoothHover = useSpring(hovering, { stiffness: 240, damping: 26 });

  const rotateY = useTransform(smoothX, [0, 1], [-maxTilt, maxTilt]);
  const rotateX = useTransform(smoothY, [0, 1], [maxTilt, -maxTilt]);
  const scale = useTransform(smoothHover, [0, 1], [1, scaleOnHover]);
  const glareX = useTransform(smoothX, [0, 1], ['0%', '100%']);
  const glareY = useTransform(smoothY, [0, 1], ['0%', '100%']);
  const glareOpacity = useTransform(smoothHover, [0, 1], [0, 0.7]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const py = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    mouseX.set(px);
    mouseY.set(py);
    hovering.set(1);
  };

  const handleMouseLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
    hovering.set(0);
  };

  if (isMobile) {
    return (
      <div className="w-full">
        <div onClick={onClick} style={style} className={`relative ${className}`}>
          {children}
        </div>
      </div>
    );
  }

  return (
    <div style={{ perspective }} className="w-full">
      <motion.div
        ref={cardRef}
        onClick={onClick}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          ...style,
          rotateX,
          rotateY,
          scale,
          transformStyle: 'preserve-3d',
        }}
        className={`relative will-change-transform ${className}`}
      >
        {children}

        {/* Dynamic Specular Foil Glare */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] overflow-hidden"
          style={{ opacity: glareOpacity }}
        >
          <motion.div
            className="absolute -inset-full"
            style={{
              left: glareX,
              top: glareY,
              background: `radial-gradient(circle 280px at center, ${glareColor}, transparent 70%)`,
              transform: 'translate(-50%, -50%)',
            }}
          />
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Tilt3DCard;

