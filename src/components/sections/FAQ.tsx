import { Mail, Plus } from 'lucide-react';
import { hackathonConfig, isTba } from '@/config/hackathonConfig';

export function FAQ() {
  const { faqs, event, prizes } = hackathonConfig;
  return (
    <section className="wrap split" id="faq" aria-labelledby="faq-heading">
      <div className="section-info">
        <p className="tag kicker">Participant guide</p>
        <h2 id="faq-heading">Questions<br /> &amp; <em>answers</em></h2>
        <p>Still have a question?</p>
        <a className="text-btn mail" href={'mailto:' + event.email}><Mail aria-hidden />Email {event.organizer}</a>
      </div>
      <div className="list faq">
        {faqs.map(item => (
          <details key={item.id} id={item.id}>
            <summary>{item.question}<Plus aria-hidden /></summary>
            <p>{item.answer}</p>
          </details>
        ))}
        {isTba(prizes.status) && (
          <details id="prizes">
            <summary>What prizes are planned?<Plus aria-hidden /></summary>
            <p>{prizes.note}</p>
          </details>
        )}
      </div>
    </section>
  );
}

export default FAQ;
