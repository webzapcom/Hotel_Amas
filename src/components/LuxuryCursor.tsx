'use client';

import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring, useReducedMotion } from 'motion/react';

export function LuxuryCursor() {
  const reduceMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [label, setLabel] = useState<string>('');
  const [isInteractive, setIsInteractive] = useState(false);
  const [pressed, setPressed] = useState(false);

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);

  const x = useSpring(rawX, { stiffness: 360, damping: 30, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 360, damping: 30, mass: 0.4 });

  useEffect(() => {
    if (reduceMotion) return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!finePointer.matches) return;
    setEnabled(true);

    const onMove = (e: MouseEvent) => {
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      setVisible(true);
    };

    const onLeave = () => setVisible(false);
    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);

    const onOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const cursorEl = target.closest('[data-cursor]') as HTMLElement | null;
      const customLabel = cursorEl?.getAttribute('data-cursor') || '';
      setLabel(customLabel);

      const interactive = Boolean(
        customLabel || target.closest('a, button, input, select, textarea, [role="button"]')
      );
      setIsInteractive(interactive);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);
    document.addEventListener('mouseover', onOver, { passive: true });

    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
      document.removeEventListener('mouseover', onOver);
    };
  }, [rawX, rawY, reduceMotion]);

  if (!enabled) return null;

  const hasLabel = Boolean(label);
  const size = hasLabel ? 78 : isInteractive ? 34 : 12;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[9999] flex items-center justify-center rounded-full"
      style={{
        x,
        y,
        translateX: '-50%',
        translateY: '-50%',
      }}
      animate={{
        width: size,
        height: size,
        opacity: visible ? 1 : 0,
        scale: pressed ? 0.86 : 1,
        backgroundColor: hasLabel
          ? 'rgba(10, 17, 13, 0.86)'
          : isInteractive
          ? 'rgba(184, 149, 90, 0.16)'
          : 'rgba(184, 149, 90, 0.72)',
        borderColor: hasLabel
          ? 'rgba(184, 149, 90, 0.75)'
          : isInteractive
          ? 'rgba(184, 149, 90, 0.85)'
          : 'rgba(250, 248, 244, 0.4)',
        borderWidth: hasLabel || isInteractive ? 1 : 0,
      }}
      transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
    >
      {hasLabel && (
        <motion.span
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          className="px-2 text-center text-[10px] font-medium tracking-[0.06em] text-[#F5F1E8]"
        >
          {label}
        </motion.span>
      )}
    </motion.div>
  );
}
