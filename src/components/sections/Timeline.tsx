import { eventStages } from '@/config/eventStages';
import { hackathonConfig, isAnnounced } from '@/config/hackathonConfig';

export function Timeline() {
  const { event, dates, registration } = hackathonConfig;
  return (
    <section className="light" id="timeline" aria-labelledby="timeline-heading">
      <div className="wrap road">
        <div className="road-head">
          <div>
            <p className="tag kicker">Event timeline</p>
            <h2 id="timeline-heading">Road to demo day</h2>
          </div>
          <p>{isAnnounced(dates.status) ? dates.registrationWindow : `${event.organizer} will share dates and next steps by email.`}</p>
        </div>
        <ol className="stages">
          {eventStages.map(phase => (
            <li key={phase.title} className={registration.isOpen && phase.events.some(item => item.status === 'OPEN') ? 'current' : ''}>
              <b>{phase.title}</b>
              <p>{phase.detail}</p>
              {phase.events.filter(item => item.dateLabel !== 'TBA' && item.dateLabel !== 'Live Now').map(item =>
                <p key={item.id}>{item.title} · {item.dateLabel}</p>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default Timeline;
