import { Bell, Cpu, Compass, Globe, Layers, Plus, ShieldCheck, Sparkles } from 'lucide-react';
import { hackathonConfig, isAnnounced } from '@/config/hackathonConfig';

const icons = { Cpu, Compass, Globe, Layers, ShieldCheck, Sparkles };

export function TracksGrid() {
  const { theme, tracks } = hackathonConfig;
  const ready = tracks.every(t => isAnnounced(t.status));

  return (
    <section className="wrap split track-block" id="tracks" aria-labelledby="tracks-heading">
      <div className="section-info" id={isAnnounced(theme.status) ? undefined : 'theme'}>
        <p className="tag kicker">Challenge areas</p>
        <h2 id="tracks-heading">Explore the<br /> <em>tracks</em></h2>
        <p>{ready
          ? 'Read the briefs and choose a track when you register.'
          : 'Preview the challenge areas below. You can register now and choose your track when the official briefs arrive.'}</p>
        <a className="text-btn" href="#notify"><Bell aria-hidden />Get track updates</a>
      </div>
      <div className="list tracks">
        {tracks.map((track, index) => {
          const Icon = icons[track.iconName];
          const announced = isAnnounced(track.status);
          return (
            <details key={track.id} id={track.id} name="challenge" open={index === 0}>
              <summary><Icon aria-hidden />{announced ? track.title : track.previewTitle}<Plus aria-hidden /></summary>
              <p>{announced ? track.description : track.previewCopy}</p>
              {announced && <ul>{track.problemStatements.map(statement => <li key={statement}>{statement}</li>)}</ul>}
            </details>
          );
        })}
      </div>
    </section>
  );
}

export default TracksGrid;
