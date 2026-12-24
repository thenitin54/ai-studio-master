import React, { useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

export interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  maxTilt?: number;
  glowColor?: string;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className = '',
  maxTilt = 6,
  glowColor = 'rgba(56, 189, 248, 0.28)',
  style,
  onPointerMove,
  onPointerLeave,
  ...rest
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 50, active: false });

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    onPointerMove?.(event);
    const el = cardRef.current;
    if (!el || event.pointerType === 'touch') return;

    const rect = el.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    setTilt({
      rotateX: prefersReducedMotion ? 0 : (0.5 - y) * maxTilt * 2,
      rotateY: prefersReducedMotion ? 0 : (x - 0.5) * maxTilt * 2,
      glowX: x * 100,
      glowY: y * 100,
      active: true,
    });
  };

  const handlePointerLeave = (event: React.PointerEvent<HTMLDivElement>) => {
    onPointerLeave?.(event);
    setTilt((prev) => ({ ...prev, rotateX: 0, rotateY: 0, active: false }));
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-[#0d121a]/65 backdrop-blur-xl transition-shadow duration-300 ${className}`}
      style={{
        transform: prefersReducedMotion
          ? undefined
          : `perspective(1000px) rotateX(${tilt.rotateX.toFixed(2)}deg) rotateY(${tilt.rotateY.toFixed(2)}deg)`,
        transition: tilt.active
          ? 'transform 90ms ease-out, box-shadow 220ms ease, border-color 220ms ease'
          : 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 280ms ease, border-color 280ms ease',
        boxShadow: tilt.active
          ? '0 22px 54px rgba(0, 0, 0, 0.52), inset 0 1px 0 rgba(255, 255, 255, 0.14)'
          : '0 14px 36px rgba(0, 0, 0, 0.38), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
        willChange: prefersReducedMotion ? undefined : 'transform',
        ...style,
      }}
      {...rest}
    >
      {/* Subtle pointer-tracked ambient surface & border glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-300"
        style={{
          opacity: tilt.active ? 1 : 0,
          background: `radial-gradient(320px circle at ${tilt.glowX}% ${tilt.glowY}%, ${glowColor}, transparent 68%)`,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          border: '1px solid rgba(56, 189, 248, 0.28)',
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
};
