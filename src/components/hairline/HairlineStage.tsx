'use client';

import { useEffect, useId, useRef, useState } from 'react';
import {
  HL,
  type HairlineFigure,
  type HairlineInstance,
  type Point2,
} from '@/lib/hairline/kernel';

export interface HairlineStageProps {
  figure: HairlineFigure;
  plateVar?: string;
  caption?: string;
  stopPoints?: ReadonlyArray<Point2>;
  externalStopIndex?: number | null;
  className?: string;
}

export function HairlineStage({
  figure,
  plateVar = 'var(--color-paper)',
  caption,
  stopPoints,
  externalStopIndex = null,
  className = '',
}: HairlineStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const readRef = useRef<HTMLSpanElement>(null);
  const instanceRef = useRef<HairlineInstance | null>(null);
  const tourRef = useRef<{ stop: () => void } | null>(null);
  const [isTouring, setIsTouring] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const figCaptionId = useId();

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMq = () => setReducedMotion(mq.matches);
    syncMq();
    mq.addEventListener('change', syncMq);
    return () => mq.removeEventListener('change', syncMq);
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    const svg = svgRef.current;
    const read = readRef.current;
    if (!stage || !svg || !read) return;

    const instance = figure.mount({ stage, svg, read }, figure.range[1]);
    instanceRef.current = instance;

    return () => {
      tourRef.current?.stop();
      tourRef.current = null;
      instance.destroy();
      instanceRef.current = null;
    };
  }, [figure]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !stopPoints?.length) return;

    if (
      externalStopIndex === null ||
      externalStopIndex < 0 ||
      externalStopIndex >= stopPoints.length
    ) {
      stage.dispatchEvent(
        new PointerEvent('pointerleave', {
          bubbles: false,
          pointerType: 'mouse',
        }),
      );
      return;
    }

    const rect = stage.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const [vx, vy] = stopPoints[externalStopIndex];
    const clientX = rect.left + (vx / 400) * rect.width;
    const clientY = rect.top + (vy / 320) * rect.height;

    stage.dispatchEvent(
      new PointerEvent('pointermove', {
        bubbles: false,
        clientX,
        clientY,
        pointerType: 'mouse',
      }),
    );
  }, [externalStopIndex, stopPoints]);

  const handleToggleTour = () => {
    const stage = stageRef.current;
    if (!stage || reducedMotion) return;

    if (isTouring) {
      tourRef.current?.stop();
      tourRef.current = null;
      setIsTouring(false);
      return;
    }

    tourRef.current?.stop();
    tourRef.current = HL.tour(stage, figure.tour);
    setIsTouring(true);
  };

  return (
    <figure
      aria-labelledby={figCaptionId}
      className={`flex flex-col border border-[var(--color-rule)] ${className}`}
      style={{ backgroundColor: plateVar }}
    >
      <div
        ref={stageRef}
        data-hairline=""
        className="relative aspect-[5/4] w-full select-none touch-pan-y"
        style={
          {
            '--hairline-plate': plateVar,
          } as React.CSSProperties
        }
      >
        <svg
          ref={svgRef}
          viewBox="0 0 400 320"
          role="img"
          aria-label={`Isometric diagram: ${figure.means}`}
          className="hl-svg block h-full w-full"
        />
      </div>

      <figcaption
        id={figCaptionId}
        className="flex min-h-12 items-center justify-between gap-3 border-t border-[var(--color-rule)] px-4 py-2"
      >
        <div className="min-w-0 flex-1">
          <span className="block truncate text-[13px] font-medium text-[var(--color-ink-2)]">
            {caption ?? figure.means}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <span
            ref={readRef}
            aria-live="polite"
            className="min-w-[4.5rem] text-right text-[13px] font-medium tabular-nums text-[var(--color-ink)]"
          >
            rest
          </span>

          <button
            type="button"
            onClick={handleToggleTour}
            disabled={reducedMotion}
            aria-pressed={isTouring}
            className="btn-press inline-flex min-h-11 min-w-11 items-center justify-center whitespace-nowrap rounded-none border border-[var(--color-rule)] px-3.5 text-[13px] font-semibold text-[var(--color-ink)] transition-[background-color,border-color,color,transform] duration-150 hover:border-[var(--color-ink-2)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isTouring ? 'Stop' : 'Play tour'}
          </button>
        </div>
      </figcaption>
    </figure>
  );
}

export default HairlineStage;
