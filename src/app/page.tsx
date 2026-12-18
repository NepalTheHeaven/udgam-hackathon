import { ScrollProgressBar } from '@/components/motion/ScrollProgressBar';
import { Navbar } from '@/components/layout/Navbar';
import { Hero } from '@/components/sections/Hero';
import { About } from '@/components/sections/About';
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

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-paper)] text-[var(--color-ink-2)]">
      <ScrollProgressBar />
      <Navbar />

      <main id="main-content" className="flex-1">
        <Hero />
        <About />
        <ThemeBanner />
        <VenueNotice />
        <TracksGrid />
        <Timeline />
        <Prizes />
        <Sponsors />
        <RegistrationForm />
        <NotifyMeForm />
        <FAQ />
      </main>

      <Footer />
    </div>
  );
}
