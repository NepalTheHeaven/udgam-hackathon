import { Mail } from 'lucide-react';
import { hackathonConfig, isTba } from '@/config/hackathonConfig';
import { Brand } from '@/components/layout/Brand';
import { Actions, RegistrationStatus } from './Hero';

export function Footer() {
  const { event, sponsors, registration } = hackathonConfig;
  return (
    <footer>
      <section className="end wrap">
        <div>
          <RegistrationStatus />
          <h2>{registration.isOpen ? 'Bring your team.' : 'Stay in touch.'}</h2>
        </div>
        <Actions />
      </section>
      <div className="wrap foot">
        <Brand />
        <a id={isTba(sponsors.status) ? 'sponsors' : undefined}
          href={'mailto:' + sponsors.prospectusEmail + '?subject=UDGAM%20sponsorship'}>Become a sponsor</a>
        <a href={'mailto:' + event.email}><Mail aria-hidden />{event.email}</a>
        <a href={event.instagramUrl} target="_blank" rel="noopener noreferrer">Instagram</a>
      </div>
    </footer>
  );
}

export default Footer;
