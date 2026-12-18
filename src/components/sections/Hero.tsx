import { Bell, CalendarDays, Layers, MapPin, Users } from 'lucide-react';
import { getAnnouncedTracks, hackathonConfig, isAnnounced } from '@/config/hackathonConfig';
import HeroMonument from '@/components/hairline/HeroMonument';

export function Actions() {
  return (
    <div className="actions">
      {hackathonConfig.registration.isOpen && (
        <a className="btn red" href="#register"><Users aria-hidden />Register your team</a>
      )}
      <a className="btn secondary" href="#notify"><Bell aria-hidden />Get updates</a>
    </div>
  );
}

export function RegistrationStatus() {
  const open = hackathonConfig.registration.isOpen;
  return <p className="tag open">{open && <i />} {open ? 'Early registration open' : 'Registration closed'}</p>;
}

export function Hero() {
  const { event, venue, dates, tracks, registration } = hackathonConfig;
  const announced = getAnnouncedTracks().length;
  return (
    <section className="intro" id="top" aria-labelledby="hero-heading">
      <div className="wrap hero">
        <div className="pitch" id="about">
          <RegistrationStatus />
          <h1 id="hero-heading">
            {event.shortName}<br /><em>National</em><br />Hackathon
          </h1>
          <p className="lead">
            Join students from across Nepal to build and demo a working prototype in {venue.city}. Hosted by {event.organizer}, {event.institution}.
          </p>
          <Actions />
        </div>
        <HeroMonument />
      </div>
      <div className="wrap">
        <dl className="facts">
          <div id={isAnnounced(venue.status) || isAnnounced(dates.status) ? undefined : 'venue'}>
            <MapPin aria-hidden /><dt>Location</dt><dd>{isAnnounced(venue.status) ? venue.displayLabel : event.locationShort}</dd>
          </div>
          <div><Users aria-hidden /><dt>Team size</dt><dd>{registration.minTeamSize}–{registration.maxTeamSize} students</dd></div>
          <div><Layers aria-hidden /><dt>Tracks</dt><dd>{announced ? `${announced} of ${tracks.length} announced` : `${tracks.length} challenges`}</dd></div>
          <div><CalendarDays aria-hidden /><dt>Event dates</dt><dd>{isAnnounced(dates.status) ? dates.displayLabel : 'To be announced'}</dd></div>
        </dl>
      </div>
    </section>
  );
}

export default Hero;
