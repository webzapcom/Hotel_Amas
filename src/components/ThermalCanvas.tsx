'use client';

import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

/**
 * Interactive ambient thermal water caustics & warm candlelight mist canvas.
 * Runs at low GPU overhead, reacts organically to pointer movement like touching warm water,
 * and stops completely under prefers-reduced-motion.
 */
export function ThermalCanvas({ className = '' }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let mouseX = 0.5;
    let mouseY = 0.5;
    let targetX = 0.5;
    let targetY = 0.5;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX / Math.max(1, window.innerWidth);
      targetY = e.clientY / Math.max(1, window.innerHeight);
    };
    window.addEventListener('mousemove', onMove, { passive: true });

    const orbs = [
      { bx: 0.25, by: 0.72, r: 0.48, speed: 0.00032, phase: 0, color: '42, 125, 107', alpha: 0.22 },
      { bx: 0.78, by: 0.35, r: 0.42, speed: 0.00024, phase: 2.1, color: '212, 168, 106', alpha: 0.16 },
      { bx: 0.52, by: 0.85, r: 0.52, speed: 0.00028, phase: 4.2, color: '235, 210, 168', alpha: 0.12 },
    ];

    const render = (t: number) => {
      mouseX += (targetX - mouseX) * 0.04;
      mouseY += (targetY - mouseY) * 0.04;

      ctx.clearRect(0, 0, width, height);

      for (const orb of orbs) {
        const cx =
          width * (orb.bx + Math.sin(t * orb.speed + orb.phase) * 0.09 + (mouseX - 0.5) * 0.14);
        const cy =
          height * (orb.by + Math.cos(t * orb.speed * 0.85 + orb.phase) * 0.07 + (mouseY - 0.5) * 0.12);
        const radius = Math.max(width, height) * orb.r;

        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
        g.addColorStop(0, `rgba(${orb.color}, ${orb.alpha})`);
        g.addColorStop(0.55, `rgba(${orb.color}, ${(orb.alpha * 0.32).toFixed(3)})`);
        g.addColorStop(1, `rgba(${orb.color}, 0)`);

        ctx.fillStyle = g;
        ctx.fillRect(0, 0, width, height);
      }

      // Interactive pointer warm ripple shimmer
      const px = width * mouseX;
      const py = height * mouseY;
      const pr = Math.min(width, height) * 0.26;
      const pg = ctx.createRadialGradient(px, py, 0, px, py, pr);
      pg.addColorStop(0, 'rgba(235, 210, 168, 0.14)');
      pg.addColorStop(1, 'rgba(235, 210, 168, 0)');
      ctx.fillStyle = pg;
      ctx.fillRect(0, 0, width, height);

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
    };
  }, [reduceMotion]);

  if (reduceMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full mix-blend-screen ${className}`}
    />
  );
}
