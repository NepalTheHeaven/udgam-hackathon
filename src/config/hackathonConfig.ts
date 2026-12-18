/**
 * UDGAM National Level Hackathon — Modular Single Source of Truth Configuration
 *
 * HOW ORGANIZERS UPDATE TBA SECTIONS IN ONE EDIT:
 * Every revealable section (`theme`, each entry in `tracks`, `venue`, `dates`, `prizes`,
 * `sponsors`) carries a `status: 'TBA' | 'ANNOUNCED'` flag.
 *
 * To announce any item once finalized by Birendra IT Club:
 * 1. Change `status: 'TBA'` -> `status: 'ANNOUNCED'` on that section (or individual track).
 * 2. Replace the placeholder title/label/copy fields in the same object with the official details.
 * 3. Save this file — all UI sections, badges, registration track options, and notices update
 *    automatically with zero component edits required.
 *
 * Example (unlocking Theme):
 *   theme: {
 *     status: 'ANNOUNCED',
 *     title: 'Digital Nepal: Resilient Systems',
 *     subtitle: '...',
 *     ...
 *   }
 */

export type TbaStatus = 'TBA' | 'ANNOUNCED';

export type TimelineStageStatus = 'OPEN' | 'TBA' | 'UPCOMING';

export type TrackAccentToken = 'primary' | 'amber' | 'cyan';

export type TrackIconName =
  | 'Sparkles'
  | 'Cpu'
  | 'Globe'
  | 'ShieldCheck'
  | 'Layers'
  | 'Compass';

export type HackathonTrackId =
  | 'track-01'
  | 'track-02'
  | 'track-03'
  | 'track-04'
  | 'track-05'
  | 'track-06';

export type HackathonTrackCode = '01' | '02' | '03' | '04' | '05' | '06';

export interface HackathonEventInfo {
  name: string;
  shortName: string;
  tagline: string;
  edition: string;
  organizer: string;
  institution: string;
  locationShort: string;
  instagramHandle: string;
  instagramUrl: string;
  email: string;
}

export interface HackathonThemeConfig {
  status: TbaStatus;
  title: string;
  subtitle: string;
  description: string;
  teaserNote: string;
  revealBadge: string;
  highlights: string[];
}

export interface HackathonTrack {
  id: HackathonTrackId;
  code: HackathonTrackCode;
  status: TbaStatus;
  title: string;
  previewTitle: string;
  previewCopy: string;
  shortTeaser: string;
  description: string;
  accentToken: TrackAccentToken;
  iconName: TrackIconName;
  problemStatements: string[];
  tags: string[];
}

export interface HackathonVenueConfig {
  status: TbaStatus;
  displayLabel: string;
  venueName: string;
  campus: string;
  city: string;
  country: string;
  address: string;
  mapUrl: string | null;
  logisticsNote: string;
}

export interface HackathonDatesConfig {
  status: TbaStatus;
  displayLabel: string;
  registrationWindow: string;
  eventDates: string;
  durationLabel: string;
  timezone: string;
}

export interface PrizeTier {
  id: string;
  rankLabel: string;
  title: string;
  rewardLabel: string;
  perks: string[];
  accentToken: TrackAccentToken;
}

export interface HackathonPrizesConfig {
  status: TbaStatus;
  totalPoolLabel: string;
  note: string;
  tiers: PrizeTier[];
}

export interface SponsorPartner {
  name: string;
  logoUrl?: string;
  websiteUrl?: string;
}

export interface SponsorTier {
  id: string;
  tierName: string;
  status: TbaStatus;
  description: string;
  partners: SponsorPartner[];
}

export interface HackathonSponsorsConfig {
  status: TbaStatus;
  prospectusEmail: string;
  callToAction: string;
  tiers: SponsorTier[];
}

export interface TimelineStage {
  id: string;
  stepNumber: string;
  title: string;
  dateLabel: string;
  description: string;
  status: TimelineStageStatus;
}

export interface HackathonRegistrationConfig {
  isOpen: boolean;
  minTeamSize: number;
  maxTeamSize: number;
  defaultTrackOption: string;
  allowedTeamSizes: readonly number[];
  participantNote: string;
}

export interface HackathonFaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface HackathonConfig {
  event: HackathonEventInfo;
  theme: HackathonThemeConfig;
  tracks: HackathonTrack[];
  venue: HackathonVenueConfig;
  dates: HackathonDatesConfig;
  prizes: HackathonPrizesConfig;
  sponsors: HackathonSponsorsConfig;
  timeline: TimelineStage[];
  registration: HackathonRegistrationConfig;
  faqs: HackathonFaqItem[];
}

export const hackathonConfig: HackathonConfig = {
  event: {
    name: 'UDGAM National Level Hackathon',
    shortName: 'UDGAM',
    tagline: 'Where Ideas Rise Into National Impact',
    edition: 'National Edition',
    organizer: 'Birendra IT Club',
    institution: 'Birendra Multiple Campus',
    locationShort: 'Chitwan, Nepal',
    instagramHandle: '@birendra_it_club',
    instagramUrl: 'https://instagram.com/birendra_it_club',
    email: 'udgamhackathon@gmail.com',
  },

  theme: {
    status: 'TBA',
    title: 'Theme Revealing Soon',
    subtitle: 'One unifying national challenge — dropping ahead of kickoff.',
    description:
      'Our organizing committee at Birendra IT Club is finalizing a problem-first central theme crafted with mentors and industry partners across Nepal. Register your squad early or join the reveal list to receive the announcement first.',
    teaserNote:
      'Built to reward practical engineering, clear product thinking, and real-world impact across communities in Nepal.',
    revealBadge: 'Theme TBA',
    highlights: [
      'Problem-first national innovation brief',
      'Cross-disciplinary judging criteria',
      'Direct mentorship from industry practitioners',
    ],
  },

  tracks: [
    {
      id: 'track-01',
      code: '01',
      status: 'TBA',
      title: 'Track 01 — Revealing Soon',
      previewTitle: 'Software innovation',
      previewCopy: 'Take a problem you see every day and build software that makes the task easier. Show the difference in a live demo.',
      shortTeaser: 'Frontier software challenge unlocking with the official theme drop.',
      description:
        'Full problem scope, evaluation rubric, and partner prompts for Track 01 will unlock right here when Birendra IT Club publishes the official track brief.',
      accentToken: 'primary',
      iconName: 'Sparkles',
      problemStatements: ['Problem statements unlocking soon'],
      tags: ['TBA', 'Revealing Soon'],
    },
    {
      id: 'track-02',
      code: '02',
      status: 'TBA',
      title: 'Track 02 — Revealing Soon',
      previewTitle: 'Systems & automation',
      previewCopy: 'Find a repetitive workflow, automate part of it and show how much time or effort a working prototype could save.',
      shortTeaser: 'Applied systems & automation challenge preparing for launch.',
      description:
        'Designed for builders tackling high-leverage technical workflows. Official problem prompts and dataset details will appear here upon reveal.',
      accentToken: 'amber',
      iconName: 'Cpu',
      problemStatements: ['Problem statements unlocking soon'],
      tags: ['TBA', 'Revealing Soon'],
    },
    {
      id: 'track-03',
      code: '03',
      status: 'TBA',
      title: 'Track 03 — Revealing Soon',
      previewTitle: 'Community & public services',
      previewCopy: 'Build an accessible tool for people using a local service, from finding the right campus office to reporting a community issue.',
      shortTeaser: 'Civic, community, and public-impact challenge under curation.',
      description:
        'Focused on accessible tools that serve citizens, campuses, and local ecosystems across Nepal. Full track brief drops soon.',
      accentToken: 'cyan',
      iconName: 'Globe',
      problemStatements: ['Problem statements unlocking soon'],
      tags: ['TBA', 'Revealing Soon'],
    },
    {
      id: 'track-04',
      code: '04',
      status: 'TBA',
      title: 'Track 04 — Revealing Soon',
      previewTitle: 'Trust & resilience',
      previewCopy: 'Design a system that protects user data or keeps an essential service available when connectivity fails.',
      shortTeaser: 'Trust, resilience, and digital infrastructure challenge in review.',
      description:
        'Exploring dependable engineering, security, and scalable architecture. Detailed prompts and mentor office hours will be announced soon.',
      accentToken: 'primary',
      iconName: 'ShieldCheck',
      problemStatements: ['Problem statements unlocking soon'],
      tags: ['TBA', 'Revealing Soon'],
    },
    {
      id: 'track-05',
      code: '05',
      status: 'TBA',
      title: 'Track 05 — Revealing Soon',
      previewTitle: 'Connected products',
      previewCopy: 'Connect tools, platforms or devices so a user can complete a task across them without entering the same information twice.',
      shortTeaser: 'Connected products & developer ecosystem challenge coming shortly.',
      description:
        'Built for teams shipping clean user experiences, APIs, and cross-platform tools. Track requirements will unlock ahead of shortlisting.',
      accentToken: 'amber',
      iconName: 'Layers',
      problemStatements: ['Problem statements unlocking soon'],
      tags: ['TBA', 'Revealing Soon'],
    },
    {
      id: 'track-06',
      code: '06',
      status: 'TBA',
      title: 'Track 06 — Revealing Soon',
      previewTitle: 'Open innovation',
      previewCopy: 'Bring an original idea that crosses categories. Show who needs it, how your approach works and what you learned by testing it.',
      shortTeaser: 'Open innovation wildcard track — details dropping soon.',
      description:
        'A flexible canvas for ambitious ideas that bridge disciplines or introduce bold original prototypes. Full guidelines reveal soon.',
      accentToken: 'cyan',
      iconName: 'Compass',
      problemStatements: ['Problem statements unlocking soon'],
      tags: ['TBA', 'Revealing Soon'],
    },
  ],

  venue: {
    status: 'TBA',
    displayLabel: 'To Be Announced — Chitwan, Nepal',
    venueName: 'To Be Announced',
    campus: 'Birendra Multiple Campus',
    city: 'Chitwan',
    country: 'Nepal',
    address: 'Bharatpur, Chitwan, Nepal (Exact hall & reporting gate TBA)',
    mapUrl: null,
    logisticsNote:
      'UDGAM will be hosted in Chitwan, Nepal under the banner of Birendra IT Club, Birendra Multiple Campus. Exact venue hall, check-in desk, and outstation travel guidance will be shared with registered teams and subscribers upon reveal.',
  },

  dates: {
    status: 'TBA',
    displayLabel: 'Dates Revealing Soon',
    registrationWindow: 'Early Registration Open Now — Closing Date TBA',
    eventDates: 'To Be Announced (Chitwan, Nepal)',
    durationLabel: 'Multi-day National Build Sprint (Duration TBA)',
    timezone: 'Asia/Kathmandu (NPT)',
  },

  prizes: {
    status: 'TBA',
    totalPoolLabel: 'Prize Pool Revealing Soon',
    note: 'We’re finalizing cash awards, sponsor prizes, mentorship fellowships and certificates. Award amounts will be announced before the track briefs.',
    tiers: [
      {
        id: 'grand-winner',
        rankLabel: '01 / GRAND WINNER',
        title: 'National Champion',
        rewardLabel: 'Prize Revealing Soon',
        perks: [
          'Grand cash prize (amount TBA)',
          'Winner trophy & national recognition',
          'Partner perks & mentorship opportunities',
        ],
        accentToken: 'primary',
      },
      {
        id: 'first-runner-up',
        rankLabel: '02 / 1ST RUNNER-UP',
        title: 'First Runner-Up',
        rewardLabel: 'Prize Revealing Soon',
        perks: [
          'Runner-up cash award (amount TBA)',
          'Official merit certificates & hardware/cloud credits',
        ],
        accentToken: 'amber',
      },
      {
        id: 'second-runner-up',
        rankLabel: '03 / 2ND RUNNER-UP',
        title: 'Second Runner-Up',
        rewardLabel: 'Prize Revealing Soon',
        perks: [
          'Second runner-up cash award (amount TBA)',
          'Official merit certificates & partner swags',
        ],
        accentToken: 'cyan',
      },
      {
        id: 'track-excellence',
        rankLabel: '04 / TRACK WINNERS',
        title: 'Track Excellence Awards',
        rewardLabel: 'Bounties Revealing Soon',
        perks: [
          'Category recognition across official hackathon tracks',
          'Sponsor-backed technical bounties (TBA)',
        ],
        accentToken: 'amber',
      },
      {
        id: 'special-jury',
        rankLabel: '05 / JURY HONORS',
        title: 'Special Jury Awards',
        rewardLabel: 'Honors Revealing Soon',
        perks: [
          'Best UI/UX Craft, Best Hardware/Systems Hack & Emerging Team honors',
        ],
        accentToken: 'cyan',
      },
    ],
  },

  sponsors: {
    status: 'TBA',
    prospectusEmail: 'udgamhackathon@gmail.com',
    callToAction:
      'Partner with Birendra IT Club to empower student builders from across Nepal. Reach out to request the UDGAM National Sponsorship Prospectus.',
    tiers: [
      {
        id: 'title',
        tierName: 'Title Partner',
        status: 'TBA',
        description: 'Lead national partner powering UDGAM across all tracks and main stage.',
        partners: [],
      },
      {
        id: 'platinum',
        tierName: 'Platinum Partners',
        status: 'TBA',
        description: 'Premier technology and ecosystem sponsors supporting prizes and mentorship.',
        partners: [],
      },
      {
        id: 'gold',
        tierName: 'Gold Partners',
        status: 'TBA',
        description: 'Track and infrastructure partners backing developer tools and workshops.',
        partners: [],
      },
      {
        id: 'community',
        tierName: 'Community & Campus Partners',
        status: 'TBA',
        description: 'Tech communities, student clubs, and media partners spreading the word nationwide.',
        partners: [],
      },
    ],
  },

  timeline: [
    {
      id: 'registration-opens',
      stepNumber: '01',
      title: 'Registration Opens',
      dateLabel: 'Live Now',
      description:
        'Teams of 2–4 builders can lock in their early registration now, even while tracks and theme remain under wraps.',
      status: 'OPEN',
    },
    {
      id: 'theme-tracks-drop',
      stepNumber: '02',
      title: 'Theme & Tracks Drop',
      dateLabel: 'TBA',
      description:
        'Official central theme and all 6 problem tracks unlock on the site and via email alerts to registered teams and subscribers.',
      status: 'TBA',
    },
    {
      id: 'venue-schedule-reveal',
      stepNumber: '03',
      title: 'Venue & Schedule Reveal',
      dateLabel: 'TBA',
      description:
        'Exact Chitwan venue hall, official event dates, check-in window, and reporting logistics go live.',
      status: 'TBA',
    },
    {
      id: 'shortlist-confirmation',
      stepNumber: '04',
      title: 'Shortlist & Confirmation',
      dateLabel: 'TBA',
      description:
        'Selected squads receive official confirmation, track alignment options, and pre-hackathon onboarding instructions.',
      status: 'UPCOMING',
    },
    {
      id: 'hackathon-kickoff',
      stepNumber: '05',
      title: 'Hackathon Kickoff & Build',
      dateLabel: 'TBA',
      description:
        'Opening ceremony in Chitwan, mentor check-ins, midnight build energy, and working prototype submissions.',
      status: 'UPCOMING',
    },
    {
      id: 'final-pitch-awards',
      stepNumber: '06',
      title: 'Final Pitch & Awards',
      dateLabel: 'TBA',
      description:
        'Live demos before the national judging panel, prize announcements, and closing celebration with Birendra IT Club.',
      status: 'UPCOMING',
    },
  ],

  registration: {
    isOpen: true,
    minTeamSize: 2,
    maxTeamSize: 4,
    defaultTrackOption: 'Decide Later / TBA',
    allowedTeamSizes: [2, 3, 4],
    participantNote:
      'Because official tracks are still TBA, you can select "Decide Later / TBA" today and finalize your track preference once the 6 tracks drop.',
  },

  faqs: [
    {
      id: 'faq-eligibility',
      question: 'Who can take part?',
      answer:
        'Students enrolled at colleges or universities across Nepal can apply. You can team up with students from other colleges.',
    },
    {
      id: 'faq-team-size',
      question: 'How many people can join a team?',
      answer:
        'Each team needs 2 to 4 students, including one team leader. We cannot accept individual registrations.',
    },
    {
      id: 'faq-tba-items',
      question: 'When will you announce the theme and dates?',
      answer:
        'Birendra IT Club is finalizing the briefs and venue. We’ll post the details here and email registered teams and subscribers.',
    },
    {
      id: 'faq-track-selection',
      question: 'Do we need to choose a track now?',
      answer:
        'You can register without choosing a track. We’ll email you instructions when the official briefs are available.',
    },
    {
      id: 'faq-notify-alerts',
      question: 'How do I get announcements?',
      answer:
        'Select “Get updates” to sign up by email. You can also follow @birendra_it_club on Instagram.',
    },
    {
      id: 'faq-registration-edits',
      question: 'Can we change a team member after registering?',
      answer:
        'Yes. Before shortlisting closes, the team leader can email udgamhackathon@gmail.com with the registered team name and the changes.',
    },
    {
      id: 'faq-location',
      question: 'Where will the hackathon take place?',
      answer:
        'Birendra IT Club of Birendra Multiple Campus is hosting UDGAM in Chitwan, Nepal. The exact venue and travel instructions will follow.',
    },
    {
      id: 'faq-contact',
      question: 'How can I contact the organizers?',
      answer:
        'Email udgamhackathon@gmail.com about participation, campus outreach or sponsorships. You can also message @birendra_it_club on Instagram.',
    },
  ],
};

/**
 * Type guard checking whether a section or track is still in To-Be-Announced state.
 */
export function isTba(status: TbaStatus): status is 'TBA' {
  return status === 'TBA';
}

/**
 * Type guard checking whether a section or track has been officially announced.
 */
export function isAnnounced(status: TbaStatus): status is 'ANNOUNCED' {
  return status === 'ANNOUNCED';
}

/**
 * Returns all tracks that have been officially announced.
 */
export function getAnnouncedTracks(
  config: HackathonConfig = hackathonConfig,
): HackathonTrack[] {
  return config.tracks.filter((track) => isAnnounced(track.status));
}

/**
 * Returns true if at least one track has flipped to ANNOUNCED.
 */
export function hasAnnouncedTracks(
  config: HackathonConfig = hackathonConfig,
): boolean {
  return config.tracks.some((track) => isAnnounced(track.status));
}

/**
 * Looks up a single track by its canonical ID (`track-01`..`track-06`).
 */
export function getTrackById(
  id: HackathonTrackId,
  config: HackathonConfig = hackathonConfig,
): HackathonTrack | undefined {
  return config.tracks.find((track) => track.id === id);
}

/**
 * Builds the track preference options for RegistrationForm.
 * Always keeps `defaultTrackOption` ("Decide Later / TBA") first, followed by
 * any tracks that have been officially announced.
 */
export function getRegistrationTrackOptions(
  config: HackathonConfig = hackathonConfig,
): string[] {
  const announcedTitles = getAnnouncedTracks(config).map(
    (track) => `${track.code} — ${track.title}`,
  );
  return [config.registration.defaultTrackOption, ...announcedTitles];
}

/**
 * Summarizes which core event modules are still TBA vs announced.
 */
export function getRevealStatusSummary(config: HackathonConfig = hackathonConfig) {
  return {
    theme: config.theme.status,
    tracks: hasAnnouncedTracks(config) ? ('ANNOUNCED' as const) : ('TBA' as const),
    venue: config.venue.status,
    dates: config.dates.status,
    prizes: config.prizes.status,
    sponsors: config.sponsors.status,
  };
}
