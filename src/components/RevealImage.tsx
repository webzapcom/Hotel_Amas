'use client';

import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface RevealImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  cursorLabel?: string;
  priority?: boolean;
  darkOutline?: boolean;
}

export function RevealImage({
  src,
  alt,
  className = '',
  imgClassName = '',
  cursorLabel,
  priority = false,
  darkOutline = false,
}: RevealImageProps) {
  const reduceMotion = useReducedMotion();

  if (!src) return null;

  return (
    <motion.div
      data-cursor={cursorLabel}
      initial={
        reduceMotion
          ? false
          : { clipPath: 'inset(8% 0% 0% 0%)', opacity: 0.92 }
      }
      whileInView={
        reduceMotion
          ? undefined
          : { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }
      }
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
      className={`group relative overflow-hidden ${
        darkOutline ? 'photo-outline-dark' : 'photo-outline-light'
      } ${className}`}
    >
      <motion.img
        src={src}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        initial={reduceMotion ? false : { scale: 1.07 }}
        whileInView={reduceMotion ? undefined : { scale: 1 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
        className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] ${imgClassName}`}
      />
    </motion.div>
  );
}
