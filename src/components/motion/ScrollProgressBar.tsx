'use client';

import { useSyncExternalStore } from 'react';
import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react';

const emptySubscribe = () => () => {};

export function ScrollProgressBar() {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  if (mounted && shouldReduceMotion) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 bg-transparent motion-reduce:hidden"
    >
      <motion.div
        style={{ scaleX, transformOrigin: 'left' }}
        className="h-full w-full bg-[var(--color-accent)]"
      />
    </div>
  );
}

export default ScrollProgressBar;
