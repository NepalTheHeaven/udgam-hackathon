import './landing.css';
import { Navbar } from '@/components/layout/Navbar';
import { Hero } from '@/components/sections/Hero';
import { ThemeBanner } from '@/components/sections/ThemeBanner';
import { VenueNotice } from '@/components/sections/VenueNotice';
import { TracksGrid } from '@/components/sections/TracksGrid';
import { Timeline } from '@/components/sections/Timeline';
import { Prizes } from '@/components/sections/Prizes';
import { Sponsors } from '@/components/sections/Sponsors';
import { RegistrationForm } from '@/components/sections/RegistrationForm';
import { NotifyMeForm } from '@/components/sections/NotifyMeForm';
import { FAQ } from '@/components/sections/FAQ';
import { Footer } from '@/components/sections/Footer';
import { EventDialog } from '@/components/sections/EventDialog';
import { hackathonConfig, isAnnounced } from '@/config/hackathonConfig';

export default function Home() {
  const { theme, venue, dates, prizes, sponsors } = hackathonConfig;
  return (
    <>
      <div className="landing">
        <Navbar />
        <main id="main-content">
          <Hero />
          {isAnnounced(theme.status) && <ThemeBanner />}
          {(isAnnounced(venue.status) || isAnnounced(dates.status)) && <VenueNotice />}
          <TracksGrid />
          <Timeline />
          {isAnnounced(prizes.status) && <Prizes />}
          {isAnnounced(sponsors.status) && <Sponsors />}
          <FAQ />
        </main>
        <Footer />
      </div>
      <EventDialog target="register"><RegistrationForm /></EventDialog>
      <EventDialog target="notify"><NotifyMeForm /></EventDialog>
    </>
  );
}
