import { hackathonConfig } from '@/config/hackathonConfig';

export function Brand() {
  const { event } = hackathonConfig;
  return (
    <a className="brand" href="#top">
      <svg viewBox="0 3 48 36" fill="currentColor" aria-hidden>
        <path d="M2 35 24 7l22 28h-9L24 18 11 35zM16 35l8-10 8 10z" />
      </svg>
      <b>{event.shortName}</b><span>{event.organizer}</span>
    </a>
  );
}
