'use client';

import React, { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type HTMLMotionProps,
} from 'motion/react';

/**
 * Shared Hotel Amas Motion Tokens
 * Mirrors CSS custom properties in src/app/globals.css.
 * Strictly animates composite-only properties (transform, opacity, clip-path).
 */
export const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];
export const EASE_LUXURY: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const EASE_DRAWER: [number, number, number, number] = [0.32, 0.72, 0, 1];

export const SPRING_SNAPPY = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 34,
  mass: 0.7,
};

export const SPRING_SOFT = {
  type: 'spring' as const,
  stiffness: 300,
  damping: 30,
  mass: 0.85,
};

interface MotionRevealProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  duration?: number;
  once?: boolean;
}

/** Smooth viewport reveal using opacity + transformY only */
export function MotionReveal({
  children,
  delay = 0,
  y = 16,
  duration = 0.55,
  once = true,
  className = '',
  ...rest
}: MotionRevealProps) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0.01, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, amount: 0.12 }}
      transition={{ duration, delay, ease: EASE_OUT }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

interface MotionLineRevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}

/** Editorial masked line reveal for hero and section display typography */
export function MotionLineReveal({
  children,
  delay = 0,
  className = '',
}: MotionLineRevealProps) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <span className={`block ${className}`}>{children}</span>;
  }

  return (
    <span className="block overflow-hidden pb-[0.06em]">
      <motion.span
        initial={{ y: '104%', opacity: 0.01 }}
        animate={{ y: '0%', opacity: 1 }}
        transition={{ duration: 0.72, delay, ease: EASE_LUXURY }}
        className={`block ${className}`}
      >
        {children}
      </motion.span>
    </span>
  );
}

interface MotionStaggerProps {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
  delayChildren?: number;
}

/** Tight stagger container tuned for crisp mobile + desktop rhythm */
export function MotionStagger({
  children,
  className = '',
  stagger = 0.055,
  delayChildren = 0.04,
}: MotionStaggerProps) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.08 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
            delayChildren,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function MotionStaggerItem({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0.01, y: 14 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.48, ease: EASE_OUT },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Architectural hairline divider that draws smoothly via scaleX (composite-only) */
export function HorizontalRuleReveal({
  className = 'bg-[#111110]/14',
  delay = 0,
}: {
  className?: string;
  delay?: number;
}) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <div className={`h-px w-full ${className}`} aria-hidden="true" />;
  }

  return (
    <motion.div
      aria-hidden="true"
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.7, delay, ease: EASE_LUXURY }}
      className={`h-px w-full origin-left ${className}`}
    />
  );
}

interface ParallaxPhotoProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  offset?: number;
  priority?: boolean;
}

/** Subtle GPU-composited vertical scroll parallax with clean overflow framing */
export function ParallaxPhoto({
  src,
  alt,
  className = '',
  imgClassName = '',
  offset = 18,
  priority = false,
}: ParallaxPhotoProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);

  return (
    <div ref={ref} className={`group relative overflow-hidden ${className}`}>
      <motion.img
        src={src}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        style={reduceMotion ? undefined : { y, scale: 1.07 }}
        className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.09] ${imgClassName}`}
      />
    </div>
  );
}
