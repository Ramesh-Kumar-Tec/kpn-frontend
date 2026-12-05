'use client';

import { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';

interface TypingPillBadgeProps {
  text: string;
  className?: string;
  charDelayMs?: number;
}

export default function TypingPillBadge({
  text,
  className = '',
  charDelayMs = 75,
}: TypingPillBadgeProps) {
  const cleanText = text.trim();
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true, amount: 0.4 });
  const [charIndex, setCharIndex] = useState<number>(0);

  useEffect(() => {
    if (!isInView || charIndex >= cleanText.length) return;

    const timeoutId = setTimeout(() => {
      setCharIndex((prev) => prev + 1);
    }, charDelayMs);

    return () => clearTimeout(timeoutId);
  }, [isInView, charIndex, cleanText.length, charDelayMs]);

  const isTyping = isInView && charIndex < cleanText.length;
  const displayedText = cleanText.slice(0, charIndex);

  return (
    <div
      ref={containerRef}
      className={`inline-flex items-center gap-3.5 sm:gap-4 ${className}`}
    >
      <span className="h-[2.5px] w-8 sm:w-12 rounded-full bg-[#f12131] shrink-0" />
      <span className="relative text-base sm:text-lg lg:text-xl font-black uppercase tracking-[0.22em] text-[#f12131] whitespace-nowrap">
        {/* Invisible full-width placeholder to prevent layout shift while typing */}
        <span className="invisible" aria-hidden="true">
          {cleanText}
        </span>
        <span className="absolute inset-0 flex items-center">
          {displayedText}
          {isTyping && (
            <span className="ml-0.5 inline-block w-[2.5px] h-5 align-middle bg-[#29247c] animate-pulse" />
          )}
        </span>
      </span>
      <span className="h-[2.5px] w-8 sm:w-12 rounded-full bg-[#f12131] shrink-0" />
    </div>
  );
}
