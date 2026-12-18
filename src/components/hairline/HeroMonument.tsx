'use client';

import { useEffect, useRef } from 'react';
import { hackathonConfig } from '@/config/hackathonConfig';
import { eventStages } from '@/config/eventStages';

export default function HeroMonument() {
  const mount = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mount.current;
    if (!container) return;
    let disposed = false;
    const register = () => { window.location.hash = 'register'; };
    container.addEventListener('udgam-register', register);

    // The poster remains in place until the client-only renderer is ready.
    import('./tower/element').then(() => {
      if (disposed) return;
      const tower = document.createElement('udgam-tower');
      if (hackathonConfig.registration.isOpen) tower.setAttribute('registration', '');
      tower.setAttribute('stages', JSON.stringify(eventStages.map(({ title, detail }) => [title, detail])));
      container.replaceChildren(tower);
    }).catch(() => {
      // A blocked script must not prevent access to the same timeline.
      if (!disposed) container.classList.add('tower-offline');
    });

    return () => {
      disposed = true;
      container.removeEventListener('udgam-register', register);
      container.replaceChildren();
    };
  }, []);

  return (
    <div className="art">
      <div ref={mount} className="tower-mount" />
      <a className="poster-link" href="#timeline">Explore stages</a>
    </div>
  );
}
