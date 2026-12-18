import { hackathonConfig } from './hackathonConfig';

// Both announcement milestones belong to the track-selection stage.
const { timeline, registration, venue } = hackathonConfig;
const phases = [
  {
    milestones: ['registration-opens'],
    title: 'Register',
    detail: `Apply with a team of ${registration.minTeamSize} to ${registration.maxTeamSize} students.`,
  },
  {
    milestones: ['theme-tracks-drop', 'venue-schedule-reveal'],
    title: 'Choose a track',
    detail: 'Read the briefs, choose a track and check the venue and schedule.',
  },
  {
    milestones: ['shortlist-confirmation'],
    title: 'Shortlisting',
    detail: 'Selected teams get confirmation and arrival details by email.',
  },
  {
    milestones: ['hackathon-kickoff'],
    title: `Build in ${venue.city}`,
    detail: 'Build your prototype, test it and get feedback from mentors.',
  },
  {
    milestones: ['final-pitch-awards'],
    title: 'Demo day',
    detail: 'Present your solution to the judges at the final pitch and awards.',
  },
];

export const eventStages = phases.map(({ milestones, ...stage }) => ({
  ...stage,
  events: timeline.filter((item) => milestones.includes(item.id)),
}));
