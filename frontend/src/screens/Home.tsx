import { useEffect, useState } from 'react';
import { Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { Icon } from '../Icon';
import { missions } from '../game/catalog';
import { nextRecommendedMission, startMission } from '../game/engine';
import { useGame } from '../game/GameProvider';
import type { MissionId } from '../game/types';
import { AppShell } from '../components/AppShell';
import { ActionButton, artwork, Sheet, StatusPill } from '../components/shared';

const markerPositions = [
  { left: '29%', top: '58%' }, { left: '59%', top: '69%' }, { left: '77%', top: '42%' },
  { left: '50%', top: '27%' }, { left: '14%', top: '27%' }, { left: '86%', top: '76%' },
];

export function Home() {
  const { state, update, profile } = useGame();
  const recommended = nextRecommendedMission(state);
  const [selectedId, setSelectedId] = useState<MissionId>(recommended.id);
  const [allOpen, setAllOpen] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    if (missions.every(mission => state.progress[mission.id].status === 'available')) setSelectedId('learn-portal');
  }, [state.progress]);
  const selected = missions.find(mission => mission.id === selectedId) || missions[0];
  const progress = state.progress[selected.id];
  const completed = missions.filter(item => state.progress[item.id].status === 'completed').length;
  const pending = state.clarifications.filter(item => item.status !== 'resolved').length;
  const start = (id: MissionId) => { if (update(previous => startMission(previous, id))) navigate(`/mission/${id}`); };
  return <AppShell home>
    <div className="desktop-welcome"><div><span className="eyebrow">A NEW ROLE. YOUR NEXT CHAPTER.</span><h1>Your first shift.</h1></div><p>Welcome, {profile.name.split(' ')[0]}.<br /><span>Your next move starts here.</span></p></div>
    <section className="home-board" aria-label="Your onboarding journey">
      <div className="world-map">
        <img className="world-art" src={artwork.map} alt="Illustrated fictional company campus at sunset" fetchPriority="high" />
        <div className="world-vignette" />
        <div className="world-label"><Icon name="pin" size={16} /><span>YOUR ONBOARDING WORLD</span></div>
        <div className="world-progress"><Icon name="flag" size={16} /><span>{completed}/{missions.length}</span></div>
        <div className="map-markers">{missions.map((mission, index) => {
          const current = mission.id === selected.id;
          const done = state.progress[mission.id].status === 'completed';
          return <button key={mission.id} style={markerPositions[index]} className={`world-marker${current ? ' selected' : ''}${done ? ' finished' : ''}`} onClick={() => setSelectedId(mission.id)} aria-label={`Select mission ${index + 1}: ${mission.title}`} aria-pressed={current}>
            <span className="pin-core">{done ? <Icon name="check" size={24} /> : String(index + 1).padStart(2, '0')}</span>
            {current && <span className="pin-caption">{mission.id === 'learn-portal' && progress.status === 'available' ? 'START HERE' : done ? 'COMPLETED' : 'YOUR NEXT MOVE'}</span>}
          </button>;
        })}</div>
        <span className="fictional-map-label">Fictional demo campus</span>
      </div>
      <article className="current-mission">
        <span className="sheet-grip" aria-hidden="true" />
        <div className="mission-card-top"><span className="eyebrow accent">MISSION {String(missions.indexOf(selected) + 1).padStart(2, '0')}</span><StatusPill status={progress.status} /></div>
        <h2>{selected.title}</h2><p className="mission-one-liner">{selected.summary}</p>
        <div className="mission-smallprint"><Icon name="clock" size={18} /><span>{selected.steps.length} {selected.steps.length === 1 ? 'challenge' : 'steps'} · {selected.minutes} min{selected.kind === 'field' ? ' + conversation' : ''}</span></div>
        {progress.completedStepIds.length > 0 && <div className="card-progress" aria-label={`${progress.completedStepIds.length} of ${selected.steps.length} steps completed`}>{selected.steps.map(step => <span className={progress.completedStepIds.includes(step.id) ? 'done' : progress.waitingStepIds.includes(step.id) ? 'waiting' : ''} key={step.id} />)}</div>}
        <ActionButton onClick={() => start(selected.id)}>{progress.status === 'available' ? 'Start mission' : progress.status === 'completed' ? 'View your achievement' : progress.status === 'failed' ? 'See your debrief' : 'Continue mission'}</ActionButton>
        <div className="mission-card-links"><button className="text-action" onClick={() => setAllOpen(true)}>Explore all missions <Icon name="chevron" size={16} /></button>{selected.id === 'learn-portal' && progress.status === 'available' && <button className="subtle-action" onClick={() => start('first-day')}>Skip tutorial</button>}</div>
      </article>
    </section>
    <div className="journey-footer"><span><Icon name="save" size={15} /> Progress saved in this browser</span>{pending > 0 ? <button onClick={() => navigate('/notebook')}>{pending} {pending === 1 ? 'question' : 'questions'} awaiting an answer</button> : <span className="desktop-only">Fictional people. Practical first steps.</span>}</div>
    <Sheet open={allOpen} title="Your journey" onClose={() => setAllOpen(false)} wide>
      <p className="muted-copy journey-intro">Start with the portal, then make the role your own. You can explore any chapter.</p>
      <div className="mission-list">{missions.map((mission, index) => <button key={mission.id} className="mission-list-item" onClick={() => { setSelectedId(mission.id); setAllOpen(false); }}><img src={artwork[mission.art]} alt="" /><span className="mission-list-copy"><span className="eyebrow">MISSION {String(index + 1).padStart(2, '0')}</span><strong>{mission.title}</strong><StatusPill status={state.progress[mission.id].status} /></span><Icon name="chevron" size={20} /></button>)}</div>
      <Button className="sheet-bottom-button" fullWidth onClick={() => setAllOpen(false)}>Back to the map</Button>
    </Sheet>
  </AppShell>;
}
