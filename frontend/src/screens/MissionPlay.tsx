import { useEffect, useRef, useState } from 'react';
import { Alert, Button, LinearProgress, TextField } from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { Icon } from '../Icon';
import { ClarificationSheet } from '../components/ClarificationSheet';
import { ActionButton, Avatar, ContactSheet, Sheet, SourceSheet, artwork } from '../components/shared';
import { contacts, getContact, getMission, getSource, isMissionId, missions } from '../game/catalog';
import {
  completeStep,
  createClarification,
  markStepWaiting,
  nextRecommendedMission,
  restartMission,
  saveContact,
  saveStepResponse,
  startMission,
  submitDialogueChoice,
} from '../game/engine';
import { useGame } from '../game/GameProvider';
import type {
  Contact,
  DialogueDecision,
  GameState,
  KnowledgeSource,
  Mission,
  MissionId,
  MissionProgress,
  MissionStep,
  StepEvidence,
} from '../game/types';

type ChoiceStep = Extract<MissionStep, { kind: 'choice' }>;
type MatchStep = Extract<MissionStep, { kind: 'match' }>;
type OrderStep = Extract<MissionStep, { kind: 'order' }>;
type DialogueStep = Extract<MissionStep, { kind: 'dialogue' }>;

interface TaskProps {
  mission: Mission;
  step: MissionStep;
  state: GameState;
  evidence: StepEvidence;
  disabled: boolean;
  onDraft: (evidence: StepEvidence) => void;
  onComplete: (evidence?: StepEvidence) => void;
  onWait: () => void;
  onContact: (contact: Contact) => void;
  onSaveContact: (contactId: string) => void;
  onNotebook: () => void;
  onDialogue: (optionId: string) => void;
}

function ChoiceTask({ step, evidence, onDraft, onComplete }: Pick<TaskProps, 'evidence' | 'onDraft' | 'onComplete'> & { step: ChoiceStep }) {
  const [checked, setChecked] = useState<string | null>(null);
  const selected = step.options.find(option => option.id === evidence.choiceId);
  const feedback = checked === selected?.id ? selected : undefined;

  return <>
    <div className="choice-list" role="group" aria-label="Choose your answer">
      {step.options.map((option, index) => <button
        key={option.id}
        type="button"
        className={`choice-card${selected?.id === option.id ? ' selected' : ''}`}
        aria-pressed={selected?.id === option.id}
        onClick={() => { onDraft({ choiceId: option.id }); setChecked(null); }}
      ><span className="choice-letter">{String.fromCharCode(65 + index)}</span><span>{option.label}</span><span className="choice-radio">{selected?.id === option.id && <Icon name="check" size={14} />}</span></button>)}
    </div>
    {feedback && <div className={`choice-feedback${feedback.correct ? ' correct' : ' needs-work'}`} role="status"><Icon name={feedback.correct ? 'check' : 'help'} size={20} /><p>{feedback.feedback}</p></div>}
    <ActionButton disabled={!selected || Boolean(feedback && !feedback.correct)} onClick={() => {
      if (!selected) return;
      if (feedback?.correct) onComplete({ choiceId: selected.id });
      else setChecked(selected.id);
    }}>{feedback?.correct ? 'Continue' : feedback ? 'Choose another answer' : 'Check answer'}<Icon name="arrow" size={19} /></ActionButton>
  </>;
}

function MatchTask({ step, evidence, onDraft, onComplete }: Pick<TaskProps, 'evidence' | 'onDraft' | 'onComplete'> & { step: MatchStep }) {
  const [index, setIndex] = useState(() => {
    const firstUnmatched = step.items.findIndex(item => evidence.matches?.[item.id] !== item.contactId);
    return firstUnmatched < 0 ? step.items.length - 1 : firstUnmatched;
  });
  const [checked, setChecked] = useState(false);
  const item = step.items[index];
  const selectedId = evidence.matches?.[item.id];
  const correct = selectedId === item.contactId;

  return <>
    <div className="match-prompt"><span className="eyebrow">SITUATION {index + 1} OF {step.items.length}</span><h2>{item.label}</h2></div>
    <div className="match-options" role="group" aria-label="Choose the right contact">
      {contacts.map(contact => <button
        key={contact.id}
        type="button"
        className={`match-contact${selectedId === contact.id ? ' selected' : ''}`}
        aria-pressed={selectedId === contact.id}
        onClick={() => { onDraft({ matches: { [item.id]: contact.id } }); setChecked(false); }}
      ><Avatar contact={contact} /><span><strong>{contact.name}</strong><small>{contact.role}</small></span><span className="choice-radio">{selectedId === contact.id && <Icon name="check" size={14} />}</span></button>)}
    </div>
    {checked && <div className={`choice-feedback${correct ? ' correct' : ' needs-work'}`} role="status"><Icon name={correct ? 'check' : 'help'} size={20} /><p>{correct ? `${getContact(item.contactId).name.split(' ')[0]} is the right person for this question.` : 'Check each person’s role and try another contact.'}</p></div>}
    <ActionButton disabled={!selectedId || (checked && !correct)} onClick={() => {
      if (!checked || !correct) { setChecked(true); return; }
      if (index === step.items.length - 1) onComplete();
      else { setIndex(index + 1); setChecked(false); }
    }}>{checked && correct ? index === step.items.length - 1 ? 'Complete the connections' : 'Next situation' : checked ? 'Choose another contact' : 'Check connection'}<Icon name="arrow" size={19} /></ActionButton>
    {index > 0 && <Button fullWidth onClick={() => { setIndex(index - 1); setChecked(false); }}>Previous situation</Button>}
  </>;
}

function OrderTask({ step, evidence, onDraft, onComplete }: Pick<TaskProps, 'evidence' | 'onDraft' | 'onComplete'> & { step: OrderStep }) {
  const [checked, setChecked] = useState(false);
  const order = evidence.order || [];
  const complete = order.length === step.items.length;
  const correct = complete && step.correctOrder.every((id, index) => order[index] === id);
  const setOrder = (next: string[]) => { onDraft({ order: next }); setChecked(false); };

  return <>
    <ol className="route-slots" aria-label="Your process route">
      {step.items.map((_, index) => {
        const item = step.items.find(value => value.id === order[index]);
        return <li key={index}><span className="slot-number">{index + 1}</span>{item
          ? <button type="button" className="choice-card selected" aria-label={`Remove step ${index + 1}: ${item.label}`} onClick={() => setOrder(order.filter(id => id !== item.id))}><span>{item.label}</span><Icon name="close" size={17} /></button>
          : <span className="empty-slot">{index === order.length ? 'Choose the next action below' : 'Your next step'}</span>}</li>;
      })}
    </ol>
    {order.length < step.items.length && <div className="order-choices" aria-label="Actions to add">{step.items.filter(item => !order.includes(item.id)).map(item => <button type="button" className="choice-card" key={item.id} onClick={() => setOrder([...order, item.id])}><span>{item.label}</span><Icon name="arrow" size={18} /></button>)}</div>}
    {checked && <div className={`choice-feedback${correct ? ' correct' : ' needs-work'}`} role="status"><Icon name={correct ? 'check' : 'help'} size={20} /><p>{correct ? 'A clear need, the right options, then a request for approval.' : 'Start with the need, review the options, then submit the request.'}</p></div>}
    <ActionButton disabled={!complete || (checked && !correct)} onClick={() => {
      if (checked && correct) onComplete({ order });
      else setChecked(true);
    }}>{checked && correct ? 'Continue' : checked ? 'Reorder the actions' : 'Check the route'}<Icon name="arrow" size={19} /></ActionButton>
    {order.length > 0 && <Button fullWidth onClick={() => setOrder([])}>Reset order</Button>}
  </>;
}

function ContactInline({ contact, onOpen }: { contact: Contact; onOpen: () => void }) {
  return <button type="button" className="contact-inline contact-button" onClick={onOpen}><Avatar contact={contact} /><span><strong>{contact.name}</strong><small>{contact.role}</small></span><Icon name="chevron" size={20} /></button>;
}

function MissionTask({ mission, step, state, evidence, disabled, onDraft, onComplete, onWait, onContact, onSaveContact, onNotebook, onDialogue }: TaskProps) {
  switch (step.kind) {
    case 'contact': {
      const person = getContact(step.contactId);
      return <>
        <button type="button" className="featured-contact" onClick={() => onContact(person)}><Avatar contact={person} large /><span><span className="eyebrow">YOUR FIRST CONNECTION</span><strong>{person.name}</strong><small>{person.role} · {person.team}</small></span><Icon name="chevron" size={23} /></button>
        <p className="step-tip"><Icon name="people" size={19} />Your buddy helps you find your feet.</p>
        <ActionButton onClick={() => onContact(person)}>Open Daniel’s card<Icon name="arrow" size={19} /></ActionButton>
      </>;
    }
    case 'save-contact': {
      const person = getContact(step.contactId);
      const saved = state.notebook.some(entry => entry.kind === 'contact' && entry.contactId === person.id);
      return <>
        <ContactInline contact={person} onOpen={() => onContact(person)} />
        <div className="notebook-preview"><Icon name="save" size={30} /><div><strong>{saved ? 'Your first contact is saved.' : 'Keep useful people close.'}</strong><p>Saved contacts, sources and your notes live in the Notebook.</p></div></div>
        <ActionButton onClick={() => onSaveContact(person.id)}>{saved ? 'Continue' : 'Save to Notebook'}<Icon name={saved ? 'arrow' : 'save'} size={19} /></ActionButton>
      </>;
    }
    case 'notebook':
      return <>
        <div className="notebook-preview"><Icon name="save" size={34} /><div><strong>One contact. Ready when you need it.</strong><p>Open Daniel’s saved card to finish this mission.</p></div></div>
        <ActionButton onClick={onNotebook}>Open your Notebook<Icon name="arrow" size={19} /></ActionButton>
      </>;
    case 'choice':
      return <ChoiceTask step={step} evidence={evidence} onDraft={onDraft} onComplete={onComplete} />;
    case 'access': {
      const allChecked = step.items.every(item => Boolean(evidence.access?.[item.id]));
      const needsHelp = step.items.some(item => evidence.access?.[item.id] === 'needs-help');
      const person = getContact(step.contactId || 'marta-novak');
      return <>
        <div className="access-list">{step.items.map(item => <article className="access-item" key={item.id}><div><strong>{item.label}</strong><p>{item.description}</p></div><div className="access-switches" role="group" aria-label={`${item.label} access`}>{(['ready', 'needs-help'] as const).map(value => <button type="button" key={value} className={`access-switch${evidence.access?.[item.id] === value ? ' selected' : ''}`} aria-pressed={evidence.access?.[item.id] === value} onClick={() => onDraft({ access: { [item.id]: value } })}><Icon name={value === 'ready' ? 'check' : 'help'} size={16} />{value === 'ready' ? 'Ready' : 'Need help'}</button>)}</div></article>)}</div>
        {needsHelp && <><p className="inline-hint">Need help? This check will stay open while you continue.</p><ContactInline contact={person} onOpen={() => onContact(person)} /></>}
        <p className="micro-copy">Demo checklist · mark your own status; no systems are connected.</p>
        <ActionButton disabled={!allChecked} onClick={() => onComplete()}>{needsHelp ? 'Save check & continue' : 'Continue'}<Icon name="arrow" size={19} /></ActionButton>
      </>;
    }
    case 'field-note': {
      const person = getContact(step.contactId);
      const note = evidence.note || '';
      return <>
        <ContactInline contact={person} onOpen={() => onContact(person)} />
        <div className="field-question"><span className="eyebrow">ASK YOUR BUDDY</span><h2>{step.question}</h2></div>
        <TextField fullWidth multiline minRows={3} maxRows={7} label="What did you learn?" placeholder={step.placeholder} value={note} onChange={event => onDraft({ note: event.target.value })} slotProps={{ htmlInput: { maxLength: 10_000 } }} helperText="Saved as your own note. You can review it later." />
        <ActionButton disabled={note.trim().length < 3} onClick={() => onComplete({ note })}>Save your discovery<Icon name="save" size={19} /></ActionButton>
        <Button fullWidth onClick={onWait}>I’ll talk to them later</Button>
      </>;
    }
    case 'match':
      return <MatchTask step={step} evidence={evidence} onDraft={onDraft} onComplete={onComplete} />;
    case 'order':
      return <OrderTask step={step} evidence={evidence} onDraft={onDraft} onComplete={onComplete} />;
    case 'dialogue':
      return <>
        <div className="dialogue-line"><span className="eyebrow">{step.speaker}</span><p>{step.instruction}</p></div>
        <div className="dialogue-options" role="group" aria-label="Choose your response">{step.options.map((option, index) => <button type="button" className="choice-card" key={option.id} disabled={disabled} onClick={() => onDialogue(option.id)}><span className="choice-letter">{String.fromCharCode(65 + index)}</span><span>{option.label}</span><Icon name="arrow" size={17} /></button>)}</div>
        <p className="micro-copy">Every choice has a consequence. Finish with at least 70 HP.</p>
      </>;
    default:
      return <Alert severity="warning">This task is unavailable. Return to the map and choose another mission: {mission.title}.</Alert>;
  }
}

function HealthBar({ health }: { health: number }) {
  return <div className={`health-panel${health < 70 ? ' health-low' : ''}`}><div><span><Icon name="heart" size={18} />Conversation health</span><strong>{health}<small> / 100 HP</small></strong></div><LinearProgress variant="determinate" value={health} aria-label="Conversation health" /><p>Finish with 70+ HP · demo game balance</p></div>;
}

function MissionResult({ mission, progress, onReplay }: { mission: Mission; progress: MissionProgress; onReplay: () => void }) {
  const { state, update } = useGame();
  const navigate = useNavigate();
  const failed = progress.status === 'failed';
  const allComplete = missions.every(item => state.progress[item.id].status === 'completed');
  const next = nextRecommendedMission(state);
  const continueJourney = () => {
    if (allComplete) { navigate('/notebook'); return; }
    const result = update(previous => startMission(previous, next.id));
    if (result) navigate(`/mission/${next.id}`);
  };

  return <div className={`result-layout${failed ? ' result-failed' : ''}`}>
    <aside className={`result-art art-${mission.art}`}><img src={artwork[mission.art]} alt="" /><div className="result-art-shade" /><span className="result-word">{failed ? <>ANOTHER<br />SHOT.</> : <>MISSION<br />COMPLETE.</>}</span></aside>
    <main className="result-panel">
      <span className="result-emblem"><Icon name={failed ? 'refresh' : 'flag'} size={34} /></span>
      <span className="eyebrow accent">{failed ? 'A CHANCE TO TRY AGAIN' : allComplete ? 'YOUR FIRST SHIFT, COMPLETE' : 'ONE STEP FURTHER'}</span>
      <h1>{failed ? 'Reset. Rethink. Try again.' : mission.title}</h1>
      <p className="result-description">{failed ? 'Review what happened, then try a new version of the conversation.' : mission.reward}</p>
      {mission.kind === 'dialogue' && <>
        <HealthBar health={progress.health} />
        <h2>Your decisions</h2>
        <ol className="debrief-list">{progress.decisions.map((decision, index) => <li key={decision.stepId} className={`debrief-item${decision.damage > 0 || decision.critical ? ' needs-work' : ''}`}><span className="debrief-number">{String(index + 1).padStart(2, '0')}</span><div><strong>{decision.label}</strong><p>{decision.feedback}</p></div><span className="debrief-score">{decision.critical ? 'Critical' : decision.damage > 0 ? `−${decision.damage}` : '✓'}</span></li>)}</ol>
        <p className="micro-copy">Fictional practice scenario. HP is a prototype game score.</p>
      </>}
      {failed
        ? <ActionButton onClick={onReplay}>Try a new scenario<Icon name="refresh" size={19} /></ActionButton>
        : <ActionButton onClick={continueJourney}>{allComplete ? 'Open your Notebook' : `Next: ${next.title}`}<Icon name="arrow" size={19} /></ActionButton>}
      <div className="result-links"><Button onClick={() => navigate('/')}>Back to map</Button>{mission.kind === 'dialogue' && !failed ? <Button onClick={onReplay}>Replay a new scenario</Button> : <Button onClick={() => navigate('/notebook')}>Your Notebook</Button>}</div>
    </main>
  </div>;
}

interface DecisionFeedback { step: DialogueStep; decision: DialogueDecision; terminal: boolean }

function MissionSession({ missionId }: { missionId: MissionId }) {
  const { state, update, notify, storageWarning } = useGame();
  const navigate = useNavigate();
  const progress = state.progress[missionId];
  const mission = getMission(missionId, progress.variant);
  const [contact, setContact] = useState<Contact | null>(null);
  const [source, setSource] = useState<KnowledgeSource | null>(null);
  const [questionOpen, setQuestionOpen] = useState(false);
  const [questionDraft, setQuestionDraft] = useState('');
  const [clarificationId, setClarificationId] = useState<string | null>(null);
  const [decisionFeedback, setDecisionFeedback] = useState<DecisionFeedback | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const step = decisionFeedback?.step || mission.steps[progress.stepIndex];
  const stepIndex = mission.steps.findIndex(value => value.id === step.id);
  const terminal = progress.status === 'completed' || progress.status === 'failed';
  const evidence = progress.responses[step.id] || {};
  const stepSource = step.sourceId ? getSource(step.sourceId) : null;
  const owner = getContact(step.contactId || stepSource?.ownerId || 'daniel-reed');
  const openQuestions = state.clarifications.filter(item => item.missionId === missionId && item.stepId === step.id && item.status !== 'resolved');

  useEffect(() => {
    if (progress.status === 'available') update(previous => startMission(previous, missionId));
  }, [missionId, progress.status, update]);

  useEffect(() => {
    if (decisionFeedback) return;
    window.scrollTo({ top: 0, behavior: 'auto' });
    heading.current?.focus({ preventScroll: true });
  }, [step.id, progress.variant, terminal, decisionFeedback]);

  const saveDraft = (value: StepEvidence) => { update(previous => saveStepResponse(previous, missionId, step.id, value)); };

  const afterStep = (result: GameState | null) => {
    if (!result) return;
    const current = result.progress[missionId];
    if (current.status === 'waiting') {
      notify('Your follow-up is saved. Come back when you’re ready.', 'info');
      navigate('/');
    } else if (current.waitingStepIds.includes(step.id)) notify('Saved for follow-up. Keep going with your next task.', 'info');
  };

  const finishStep = (value: StepEvidence = {}) => {
    afterStep(update(previous => completeStep(previous, missionId, step.id, value)));
  };

  const saveBuddy = (contactId: string) => {
    const result = update(previous => completeStep(saveContact(previous, contactId, missionId), missionId, step.id));
    if (result) notify('Contact saved. Find it in your Notebook.');
    afterStep(result);
  };

  const chooseDialogue = (optionId: string) => {
    if (step.kind !== 'dialogue' || decisionFeedback) return;
    const result = update(previous => submitDialogueChoice(previous, missionId, step.id, optionId).state);
    if (!result) return;
    const nextProgress = result.progress[missionId];
    const decision = nextProgress.decisions.find(item => item.stepId === step.id);
    if (decision) setDecisionFeedback({ step, decision, terminal: nextProgress.status === 'completed' || nextProgress.status === 'failed' });
  };

  const askQuestion = () => {
    const question = questionDraft.trim();
    const result = update(previous => createClarification(previous, { missionId, stepId: step.id, question, contactId: owner.id, knowledgeKey: step.knowledgeKey }));
    const record = result?.clarifications.find(item => item.missionId === missionId && item.stepId === step.id && item.question === question && item.status !== 'resolved');
    if (record) { setQuestionOpen(false); setQuestionDraft(''); setClarificationId(record.id); }
  };

  const replay = () => {
    const result = update(previous => restartMission(previous, missionId));
    if (result) { setDecisionFeedback(null); setContact(null); setSource(null); }
  };

  return <div className="mission-screen">
    <header className="play-header"><button type="button" className="exit-mission" onClick={() => navigate('/')}><Icon name="back" size={19} /><span>{terminal && !decisionFeedback ? 'Back to map' : 'Save & exit'}</span></button><span className="play-brand">FIRST SHIFT<span>ŠKODA × 42 PRAGUE</span></span><span className="play-chapter">{mission.chapter}</span></header>
    {storageWarning && <Alert severity="warning" className="play-storage-warning">{storageWarning}</Alert>}
    {terminal && !decisionFeedback ? <MissionResult mission={mission} progress={progress} onReplay={replay} /> : <div className="play-layout">
      <aside className={`play-scene art-${mission.art}`}><img src={artwork[mission.art]} alt="" /><div className="play-scene-shade" /><div className="play-scene-copy"><span className="eyebrow">{mission.chapter}</span><h2>{mission.title}</h2><p>{mission.summary}</p></div></aside>
      <main className="play-panel">
        <div className="step-meta"><span className="eyebrow">{mission.kind === 'dialogue' ? 'DECISION' : 'STEP'} {stepIndex + 1} / {mission.steps.length}</span><span><Icon name="clock" size={15} />{mission.minutes} min</span></div>
        <div className="step-progress" aria-label={`Step ${stepIndex + 1} of ${mission.steps.length}`}>{mission.steps.map((item, index) => <span key={item.id} className={`${progress.completedStepIds.includes(item.id) ? 'done' : ''}${index === stepIndex ? ' current' : ''}${progress.waitingStepIds.includes(item.id) ? ' waiting' : ''}`} title={`${item.title}${progress.waitingStepIds.includes(item.id) ? ' — waiting' : ''}`} />)}</div>
        <div className="step-heading"><h1 ref={heading} tabIndex={-1}>{step.title}</h1>{step.kind !== 'dialogue' && <p>{step.instruction}</p>}</div>
        {mission.kind === 'dialogue' && <HealthBar health={progress.health} />}
        {progress.waitingStepIds.includes(step.id) && <p className="inline-hint"><Icon name="clock" size={17} />This task is waiting for your follow-up.</p>}
        <MissionTask
          key={`${missionId}:${progress.variant}:${step.id}`}
          mission={mission}
          step={step}
          state={state}
          evidence={evidence}
          disabled={Boolean(decisionFeedback)}
          onDraft={saveDraft}
          onComplete={finishStep}
          onWait={() => afterStep(update(previous => markStepWaiting(previous, missionId, step.id)))}
          onContact={setContact}
          onSaveContact={saveBuddy}
          onNotebook={() => navigate(`/notebook?from=${missionId}`)}
          onDialogue={chooseDialogue}
        />
        <div className="step-support">{stepSource && <button type="button" onClick={() => setSource(stepSource)}><Icon name="book" size={16} />View source</button>}<button type="button" onClick={() => setQuestionOpen(true)}><Icon name="help" size={16} />Missing information?</button></div>
        {openQuestions.length > 0 && <div className="mission-followups">{openQuestions.map(item => <button type="button" className="text-action" key={item.id} onClick={() => setClarificationId(item.id)}><Icon name={item.status === 'candidate' ? 'spark' : 'clock'} size={16} />{item.status === 'candidate' ? 'Answer to review' : 'Your open question'}<Icon name="chevron" size={16} /></button>)}</div>}
      </main>
    </div>}

    <ContactSheet contact={contact} onClose={() => setContact(null)} actionLabel={step.kind === 'contact' && contact?.id === step.contactId ? 'Continue to save contact' : undefined} onAction={step.kind === 'contact' && contact?.id === step.contactId ? () => { const result = update(previous => completeStep(previous, missionId, step.id, { contactId: step.contactId })); if (result) setContact(null); } : undefined} />
    <SourceSheet source={source} onClose={() => setSource(null)} />
    <Sheet open={questionOpen} title="What’s missing?" onClose={() => setQuestionOpen(false)}>
      <p className="source-excerpt">Ask one specific question. Your mission can keep moving.</p>
      <div className="contact-inline"><Avatar contact={owner} /><span><strong>{owner.name}</strong><small>{owner.role}</small></span></div>
      <TextField fullWidth multiline minRows={2} maxRows={5} label="Your question" placeholder="What do you need to know?" value={questionDraft} onChange={event => setQuestionDraft(event.target.value)} slotProps={{ htmlInput: { maxLength: 2_000 } }} />
      <p className="micro-copy">Ask in person, open an email draft or check for a source update.</p>
      <ActionButton disabled={questionDraft.trim().length < 3} onClick={askQuestion}>Choose how to ask<Icon name="arrow" size={19} /></ActionButton>
    </Sheet>
    <ClarificationSheet clarificationId={clarificationId} onClose={() => setClarificationId(null)} />
    <Sheet open={Boolean(decisionFeedback)} title="Your decision matters" onClose={() => setDecisionFeedback(null)}>{decisionFeedback && <div className="decision-feedback">
      <span className={`feedback-mark${decisionFeedback.decision.damage > 0 || decisionFeedback.decision.critical ? ' negative' : ''}`}><Icon name={decisionFeedback.decision.damage > 0 || decisionFeedback.decision.critical ? 'heart' : 'check'} size={32} /></span>
      <span className="eyebrow">{decisionFeedback.decision.critical ? 'CRITICAL CONSEQUENCE' : decisionFeedback.decision.damage ? `−${decisionFeedback.decision.damage} HP` : 'HEALTH PROTECTED'}</span>
      <h2 className="sheet-display-title">{decisionFeedback.decision.damage > 0 || decisionFeedback.decision.critical ? 'Here’s what changed.' : 'A constructive next move.'}</h2>
      <p className="source-excerpt">{decisionFeedback.decision.feedback}</p>
      <HealthBar health={decisionFeedback.decision.healthAfter} />
      <ActionButton onClick={() => setDecisionFeedback(null)}>{decisionFeedback.terminal ? 'See your debrief' : 'Next decision'}<Icon name="arrow" size={19} /></ActionButton>
    </div>}</Sheet>
  </div>;
}

export function MissionPlay() {
  const { missionId } = useParams<{ missionId: string }>();
  const navigate = useNavigate();
  if (!missionId || !isMissionId(missionId)) return <div className="mission-screen"><main className="play-panel"><span className="eyebrow">BACK TO YOUR JOURNEY</span><h1>This mission isn’t on the map.</h1><p>Pick one of the six missions to keep exploring.</p><ActionButton onClick={() => navigate('/')}>Open the mission map<Icon name="map" size={19} /></ActionButton></main></div>;
  return <MissionSession key={missionId} missionId={missionId} />;
}
