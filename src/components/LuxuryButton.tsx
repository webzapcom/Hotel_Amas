'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import { motion, useMotionValue, useSpring, useReducedMotion } from 'motion/react';

type Variant = 'primary' | 'gold' | 'outline-light' | 'outline-dark';
type Size = 'sm' | 'md' | 'lg';

interface BaseProps {
  variant?: Variant;
  size?: Size;
  children: React.ReactNode;
  className?: string;
  cursorLabel?: string;
  magnetic?: boolean;
}

type ButtonProps = BaseProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
    href?: undefined;
  };

type AnchorProps = BaseProps &
  Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'children'> & {
    href: string;
  };

export type LuxuryButtonProps = ButtonProps | AnchorProps;

const VARIANT_CLASSES: Record<
  Variant,
  { container: string; fill: string; hoverText: string }
> = {
  primary: {
    container:
      'bg-[#0C0C0B] text-[#F6F2EA] border border-[#0C0C0B] hover:border-[#D4A86A]',
    fill: 'bg-[#D4A86A]',
    hoverText: 'text-[#0C0C0B]',
  },
  gold: {
    container:
      'bg-[#D4A86A] text-[#0C0C0B] border border-[#D4A86A] hover:border-[#F6F2EA]',
    fill: 'bg-[#F6F2EA]',
    hoverText: 'text-[#0C0C0B]',
  },
  'outline-light': {
    container:
      'bg-transparent text-[#F6F2EA] border border-[#F6F2EA]/35 hover:border-[#D4A86A]',
    fill: 'bg-[#D4A86A]',
    hoverText: 'text-[#0C0C0B]',
  },
  'outline-dark': {
    container:
      'bg-transparent text-[#111110] border border-[#111110]/30 hover:border-[#0C0C0B]',
    fill: 'bg-[#0C0C0B]',
    hoverText: 'text-[#F6F2EA]',
  },
};

const SIZE_CLASSES: Record<Size, string> = {
  sm: 'px-4 py-2.5 text-[12px]',
  md: 'px-6 py-3.5 text-[13px]',
  lg: 'px-8 py-4 text-[13.5px]',
};

export function LuxuryButton(props: LuxuryButtonProps) {
  const {
    variant = 'primary',
    size = 'md',
    children,
    className = '',
    cursorLabel,
    magnetic = true,
    ...rest
  } = props;

  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const springX = useSpring(rawX, { stiffness: 220, damping: 18, mass: 0.4 });
  const springY = useSpring(rawY, { stiffness: 220, damping: 18, mass: 0.4 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!magnetic || reduceMotion || !ref.current) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.14;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
    rawX.set(Math.max(-8, Math.min(8, dx)));
    rawY.set(Math.max(-6, Math.min(6, dy)));
  };

  const handleLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  const v = VARIANT_CLASSES[variant];
  const isFullWidth = className.includes('w-full');
  const wrapperClass = isFullWidth ? 'block w-full' : 'inline-block';
  const fullClass = `lux-btn ${v.container} ${SIZE_CLASSES[size]} ${className}`;

  const innerContent = (
    <>
      <span className={`lux-btn-fill ${v.fill}`} aria-hidden="true" />
      <span className="lux-btn-label-wrap">
        <span className="lux-btn-label-top whitespace-nowrap">{children}</span>
        <span className={`lux-btn-label-bottom whitespace-nowrap ${v.hoverText}`} aria-hidden="true">
          {children}
        </span>
      </span>
    </>
  );

  if ('href' in props && props.href) {
    const { href, target, rel, onClick, ...anchorRest } = rest as AnchorProps;
    const isInternal = href.startsWith('/') && !target;
    return (
      <motion.div
        ref={ref}
        style={magnetic && !reduceMotion ? { x: springX, y: springY } : undefined}
        whileTap={reduceMotion ? undefined : { scale: 0.975 }}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        className={wrapperClass}
      >
        {isInternal ? (
          <Link href={href} onClick={onClick} data-cursor={cursorLabel} className={fullClass}>
            {innerContent}
          </Link>
        ) : (
          <a
            href={href}
            target={target}
            rel={rel}
            onClick={onClick}
            data-cursor={cursorLabel}
            className={fullClass}
            {...anchorRest}
          >
            {innerContent}
          </a>
        )}
      </motion.div>
    );
  }

  const buttonRest = rest as React.ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <motion.div
      ref={ref}
      style={magnetic && !reduceMotion ? { x: springX, y: springY } : undefined}
      whileTap={reduceMotion ? undefined : { scale: 0.975 }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={wrapperClass}
    >
      <button
        type={buttonRest.type || 'button'}
        data-cursor={cursorLabel}
        className={fullClass}
        {...buttonRest}
      >
        {innerContent}
      </button>
    </motion.div>
  );
}
