'use client';

import React, { useRef } from 'react';
import { motion, useMotionValue, useSpring, useReducedMotion } from 'motion/react';
import { ArrowDownRight } from 'lucide-react';

interface MagneticSealProps {
  label: string;
  centerLabel: string;
  onClick?: () => void;
  href?: string;
}

export function MagneticSeal({ label, centerLabel, onClick, href }: MagneticSealProps) {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);

  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const sx = useSpring(rx, { stiffness: 200, damping: 18, mass: 0.4 });
  const sy = useSpring(ry, { stiffness: 200, damping: 18, mass: 0.4 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduceMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    rx.set(Math.max(-12, Math.min(12, (e.clientX - (rect.left + rect.width / 2)) * 0.22)));
    ry.set(Math.max(-12, Math.min(12, (e.clientY - (rect.top + rect.height / 2)) * 0.22)));
  };

  const handleLeave = () => {
    rx.set(0);
    ry.set(0);
  };

  const content = (
    <div className="group relative flex h-[126px] w-[126px] items-center justify-center rounded-full border border-[#D4A86A]/45 bg-[#0C0C0B]/45 backdrop-blur-md transition-colors duration-300 hover:border-[#EBD2A8] hover:bg-[#D4A86A]/18">
      <svg
        viewBox="0 0 120 120"
        className="orbit-spin absolute inset-0 h-full w-full p-1.5 text-[#EBD2A8]"
        aria-hidden="true"
      >
        <defs>
          <path
            id="amasSealCircle"
            d="M 60, 60 m -44, 0 a 44,44 0 1,1 88,0 a 44,44 0 1,1 -88,0"
          />
        </defs>
        <text
          fill="currentColor"
          fontSize="8.6"
          letterSpacing="2.4"
          className="uppercase font-medium"
        >
          <textPath href="#amasSealCircle">{label}</textPath>
        </text>
      </svg>

      <div className="flex flex-col items-center justify-center text-[#F6F2EA] transition-transform duration-300 group-hover:scale-105">
        <span className="text-[11px] font-medium tracking-[0.06em]">{centerLabel}</span>
        <ArrowDownRight className="mt-0.5 h-3.5 w-3.5 text-[#D4A86A]" strokeWidth={1.6} />
      </div>
    </div>
  );

  return (
    <motion.div
      ref={ref}
      style={reduceMotion ? undefined : { x: sx, y: sy }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className="inline-block"
    >
      {href ? (
        <a href={href} className="inline-block cursor-pointer" aria-label={centerLabel}>
          {content}
        </a>
      ) : (
        <button
          type="button"
          onClick={onClick}
          className="inline-block cursor-pointer"
          aria-label={centerLabel}
        >
          {content}
        </button>
      )}
    </motion.div>
  );
}
