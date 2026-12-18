'use client';

import { HairlineStage } from '@/components/hairline/HairlineStage';
import { udgamMonument } from '@/components/hairline/figures/udgamMonument';

export function HeroMonument() {
  return (
    <HairlineStage
      figure={udgamMonument}
      plateVar="var(--color-paper)"
      caption="Monument"
      className="w-full"
    />
  );
}

export default HeroMonument;
