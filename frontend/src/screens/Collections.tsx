import { useState } from 'react';
import { Button } from '@mui/material';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Icon } from '../Icon';
import { AppShell } from '../components/AppShell';
import { ClarificationSheet } from '../components/ClarificationSheet';
import { ActionButton, Avatar, CollectionHero, ContactSheet, Sheet, SourceSheet } from '../components/shared';
import { contacts, demoKnowledgeUpdate, getMission, missions, sources } from '../game/catalog';
import { checkClarification, completeStep, createClarification, publishKnowledgeUpdate, saveContact, saveFieldNote, saveSource, startMission } from '../game/engine';
import { useGame } from '../game/GameProvider';
import type { Contact, KnowledgeSource, KnowledgeUpdate, MissionId, NotebookEntry } from '../game/types';

const matchesSearch = (query: string, ...values: string[]) => values.join(' ').toLocaleLowerCase().includes(query.trim().toLocaleLowerCase());
const displayDate = (value: string) => new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
const entryLabels = { contact: 'Contact', source: 'Source', note: 'Note' };

function SearchBox({ value, onChange, label, placeholder }: { value: string; onChange: (value: string) => void; label: string; placeholder: string }) {
  return <label className="collection-search"><Icon name="search" size={20} /><input type="search" value={value} onChange={event => onChange(event.target.value)} aria-label={label} placeholder={placeholder} /></label>;
}

function EmptyCollection({ title, text }: { title: string; text: string }) {
  return <div className="collection-empty"><Icon name="book" size={36} /><h2>{title}</h2><p>{text}</p></div>;
}

function UpdateSheet({ value, onClose }: { value: KnowledgeUpdate | null; onClose: () => void }) {
  const source = sources.find(item => item.id === value?.sourceId);
  const owner = contacts.find(item => item.id === source?.ownerId);
  return <Sheet open={Boolean(value)} title="Knowledge update" onClose={onClose}>{value && <>
    <span className="eyebrow accent">DEMO ADDENDUM · {value.sourceVersion}</span>
    <h2 className="sheet-display-title">{source?.title || 'Updated information'}</h2>
    <p className="source-excerpt">{value.answer}</p>
    <div className="source-details"><span><Icon name="people" size={16} />{owner?.name || 'Contact not recorded'}</span><span>{value.site}</span><span>Published {displayDate(value.publishedAt)}</span></div>
    <p className="micro-copy">This is a fictional demo update. Review and accept it from a matching question to save the answer and its version.</p>
    <ActionButton onClick={onClose}>Back to your collection</ActionButton>
  </>}</Sheet>;
}

export function PeopleScreen() {
  const { state, update, notify } = useGame();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Contact | null>(null);
  const visible = contacts.filter(contact => matchesSearch(query, contact.name, contact.role, contact.team, ...contact.expertise));

  return <AppShell><div className="collection-page">
    <CollectionHero title="Your people." eyebrow="THE PEOPLE BEHIND THE PROCESS" subtitle="A familiar face. The right next conversation." icon="people" art="buddy" />
    <div className="collection-toolbar"><SearchBox value={query} onChange={setQuery} label="Search people" placeholder="Name, role or what you need help with" /><span className="collection-count" aria-live="polite">{visible.length} {visible.length === 1 ? 'contact' : 'contacts'}</span></div>
    {visible.length ? <div className="collection-grid">{visible.map(contact => {
      const saved = state.notebook.some(entry => entry.kind === 'contact' && entry.contactId === contact.id);
      return <article className={`item-card contact-item${contact.art ? ' featured-person' : ''}`} key={contact.id}>
        <div className="item-card-top"><Avatar contact={contact} large /><span className="eyebrow">{contact.team}</span></div>
        <h2>{contact.name}</h2><p className="item-role">{contact.role}</p>
        <div className="expertise-tags">{contact.expertise.map(item => <span key={item}>{item}</span>)}</div>
        <div className="item-actions"><Button variant="outlined" onClick={() => setSelected(contact)}>View contact</Button><Button disabled={saved} onClick={() => { if (update(previous => saveContact(previous, contact.id))) notify('Contact saved to your Notebook.'); }} startIcon={<Icon name={saved ? 'check' : 'save'} size={18} />}>{saved ? 'Saved' : 'Save'}</Button></div>
      </article>;
    })}</div> : <EmptyCollection title="No matching people." text="Try a name, role or topic such as learning." />}
    <p className="collection-footnote">Fictional contacts for the demo. These example addresses are not company mailboxes.</p>
    <ContactSheet contact={selected} onClose={() => setSelected(null)} />
  </div></AppShell>;
}

export function KnowledgeScreen() {
  const { state, profile, update, notify } = useGame();
  const [query, setQuery] = useState('');
  const [source, setSource] = useState<KnowledgeSource | null>(null);
  const [addendum, setAddendum] = useState<KnowledgeUpdate | null>(null);
  const [clarificationId, setClarificationId] = useState<string | null>(null);
  const visible = sources.filter(item => matchesSearch(query, item.title, item.excerpt, item.content));
  const labQuestion = state.clarifications.find(item => item.knowledgeKey === demoKnowledgeUpdate.key);
  const published = state.knowledgeUpdates.find(item => item.id === demoKnowledgeUpdate.id);
  const availableUpdates = state.knowledgeUpdates.filter(item => item.teamId === profile.teamId && item.site === profile.site && Date.parse(item.publishedAt) <= Date.now());

  const openLabQuestion = () => {
    const now = new Date().toISOString();
    const result = update(previous => {
      let next = previous;
      let question = next.clarifications.find(item => item.knowledgeKey === demoKnowledgeUpdate.key);
      if (!question) {
        next = createClarification(next, { missionId: 'meet-team', stepId: 'connect-people', question: 'When and where does our team hold its weekly check-in?', contactId: 'daniel-reed', knowledgeKey: demoKnowledgeUpdate.key }, now);
        question = next.clarifications.find(item => item.knowledgeKey === demoKnowledgeUpdate.key);
      }
      return question ? checkClarification(next, question.id, now) : next;
    });
    const question = result?.clarifications.find(item => item.knowledgeKey === demoKnowledgeUpdate.key);
    if (question) setClarificationId(question.id);
  };

  const publishSample = () => {
    const now = new Date().toISOString();
    const result = update(previous => {
      let next = publishKnowledgeUpdate(previous, { ...demoKnowledgeUpdate, publishedAt: now }, now);
      for (const question of next.clarifications) next = checkClarification(next, question.id, now);
      return next;
    });
    if (result) notify('Demo update published. Matching questions now have an answer to review.', 'info');
  };

  return <AppShell><div className="collection-page">
    <CollectionHero title="Your knowledge hub." eyebrow="START WITH A SOURCE" subtitle="Useful information. A clear place to look next." icon="book" art="map" />
    <div className="collection-toolbar"><SearchBox value={query} onChange={setQuery} label="Search knowledge" placeholder="Find a guide, process or team topic" /><span className="collection-count" aria-live="polite">{visible.length} {visible.length === 1 ? 'source' : 'sources'}</span></div>
    {visible.length ? <div className="collection-grid source-grid">{visible.map(item => {
      const saved = state.notebook.some(entry => entry.kind === 'source' && entry.sourceId === item.id && entry.sourceVersion === item.version);
      const latest = availableUpdates.filter(value => value.sourceId === item.id).sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))[0];
      return <article className="item-card knowledge-item" key={item.id}>
        <div className="item-card-top"><span className="item-icon"><Icon name="file" size={25} /></span><span className="eyebrow">DEMO SOURCE · {item.version}</span></div>
        <h2>{item.title}</h2><p className="item-summary">{item.excerpt}</p>
        <div className="item-meta"><span>{contacts.find(contact => contact.id === item.ownerId)?.name}</span><span>Effective {item.effectiveFrom}</span></div>
        {latest && <button className="update-available" onClick={() => setAddendum(latest)}><Icon name="spark" size={18} /><span>New addendum · {latest.sourceVersion}</span><Icon name="chevron" size={16} /></button>}
        <div className="item-actions"><Button variant="outlined" onClick={() => setSource(item)}>Read source</Button><Button disabled={saved} onClick={() => { if (update(previous => saveSource(previous, item.id))) notify('Source saved to your Notebook.'); }} startIcon={<Icon name={saved ? 'check' : 'save'} size={18} />}>{saved ? 'Saved' : 'Save'}</Button></div>
      </article>;
    })}</div> : <EmptyCollection title="No matching sources." text="Try a shorter topic, such as team or learning." />}

    <details className="demo-lab">
      <summary><span><Icon name="spark" size={19} />Demo lab: information updates</span><Icon name="chevron" size={18} /></summary>
      <div className="demo-lab-content"><p>Try an optional missing-information question, then add a source update. Your saved answer changes only after you accept it.</p>
        <div className="demo-lab-actions"><Button variant="outlined" onClick={openLabQuestion}>{labQuestion ? 'Open the check-in question' : 'Ask about the weekly check-in'}</Button><Button variant="contained" disabled={Boolean(published)} onClick={publishSample}>{published ? 'Demo update published' : 'Publish sample update'}</Button></div>
        {published && <button className="text-action" onClick={() => setAddendum(published)}>View the published addendum <Icon name="chevron" size={16} /></button>}
        <p className="micro-copy">Local demonstration only. This does not publish to a company database.</p>
      </div>
    </details>
    <SourceSheet source={source} onClose={() => setSource(null)} />
    <UpdateSheet value={addendum} onClose={() => setAddendum(null)} />
    {clarificationId && <ClarificationSheet clarificationId={clarificationId} onClose={() => setClarificationId(null)} />}
  </div></AppShell>;
}

type EntryFilter = 'all' | NotebookEntry['kind'];
interface NoteEditor { missionId: MissionId; stepId: string; title: string; question: string; text: string }

export function NotebookScreen() {
  const { state, profile, update, notify } = useGame();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [filter, setFilter] = useState<EntryFilter>('all');
  const [query, setQuery] = useState('');
  const [entryId, setEntryId] = useState<string | null>(null);
  const [contact, setContact] = useState<Contact | null>(null);
  const [source, setSource] = useState<KnowledgeSource | null>(null);
  const [addendum, setAddendum] = useState<KnowledgeUpdate | null>(null);
  const [clarificationId, setClarificationId] = useState<string | null>(null);
  const [editor, setEditor] = useState<NoteEditor | null>(null);
  const tutorialRequested = params.get('from') === 'learn-portal';
  const tutorial = state.progress['learn-portal'];
  const tutorialStep = getMission('learn-portal').steps[tutorial.stepIndex];
  const tutorialCurrent = tutorialRequested && tutorial.status === 'active' && tutorialStep?.id === 'find-notebook';
  const tutorialComplete = tutorialRequested && tutorial.status === 'completed';
  const savedBuddy = state.notebook.find(entry => entry.kind === 'contact' && entry.contactId === 'daniel-reed');
  const visible = state.notebook.filter(entry => (filter === 'all' || entry.kind === filter) && matchesSearch(query, entry.title, entry.body)).sort((a, b) => {
    if (tutorialCurrent && savedBuddy) {
      if (a.id === savedBuddy.id) return -1;
      if (b.id === savedBuddy.id) return 1;
    }
    return Date.parse(b.updatedAt) - Date.parse(a.updatedAt);
  });
  const selectedEntry = state.notebook.find(entry => entry.id === entryId);
  const pending = state.clarifications.filter(item => item.status !== 'resolved');
  const waitingTasks = missions.flatMap(mission => {
    const progress = state.progress[mission.id];
    return getMission(mission.id, progress.variant).steps.filter(step => step.kind === 'field-note' && progress.waitingStepIds.includes(step.id)).map(step => ({ mission, step }));
  });

  const openEntry = (entry: NotebookEntry) => {
    if (entry.kind === 'contact') {
      const person = contacts.find(item => item.id === entry.contactId);
      if (person) setContact(person);
      else setEntryId(entry.id);
      if (tutorialCurrent && entry.id === savedBuddy?.id && visible.some(item => item.id === entry.id)) {
        const result = update(previous => completeStep(previous, 'learn-portal', 'find-notebook', { notebookOpened: true }));
        if (result?.progress['learn-portal'].status === 'completed') notify('Mission complete. You know your way around!');
      }
    } else setEntryId(entry.id);
  };

  const openSourceVersion = (entry: NotebookEntry) => {
    const updateRecord = state.knowledgeUpdates.find(item => item.sourceId === entry.sourceId && item.sourceVersion === entry.sourceVersion);
    if (updateRecord) { setAddendum(updateRecord); return; }
    const original = sources.find(item => item.id === entry.sourceId && item.version === entry.sourceVersion);
    if (original) setSource(original);
    else notify('The saved answer is available here, but this source version is not in the demo catalogue.', 'info');
  };

  const editFieldNote = (missionId: MissionId, stepId: string) => {
    const step = getMission(missionId, state.progress[missionId].variant).steps.find(item => item.id === stepId);
    if (!step || step.kind !== 'field-note') return;
    const existing = state.notebook.find(item => item.id === `note:${missionId}:${stepId}`);
    setEditor({ missionId, stepId, title: step.title, question: step.question, text: existing?.body || state.progress[missionId].responses[stepId]?.note || '' });
  };

  const saveEditedNote = () => {
    if (!editor) return;
    const result = update(previous => {
      let next = saveFieldNote(previous, editor.missionId, editor.stepId, editor.text);
      if (!next.progress[editor.missionId].completedStepIds.includes(editor.stepId)) next = completeStep(next, editor.missionId, editor.stepId, { note: editor.text });
      return next;
    });
    if (result) { setEditor(null); notify('Your conversation note is saved.'); }
  };

  const exportNotebook = () => {
    try {
      const data = { format: 'first-shift-notebook-v1', exportedAt: new Date().toISOString(), profile, notebook: state.notebook, clarifications: state.clarifications, knowledgeUpdates: state.knowledgeUpdates };
      const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `first-shift-notebook-${profile.id}.json`;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      notify('Notebook export prepared.');
    } catch { notify('Your browser could not prepare the export. Please try again.', 'warning'); }
  };

  return <AppShell><div className="collection-page">
    <CollectionHero title="Your notebook." eyebrow="KEEP WHAT YOU LEARN" subtitle="People, useful sources and your own discoveries." icon="save" art="day" />
    {tutorialCurrent && <section className="tutorial-callout" aria-label="Tutorial next step"><Icon name="spark" size={25} /><div><span className="eyebrow accent">FINAL TUTORIAL STEP</span><h2>Find the contact you saved.</h2><p>{savedBuddy ? 'Open Daniel’s saved card below to finish your first mission.' : 'Save Daniel’s contact in the tutorial, then return here.'}</p></div>{savedBuddy ? <Button onClick={() => { setFilter('all'); setQuery(''); }}>Show my contact</Button> : <Button onClick={() => navigate('/mission/learn-portal')}>Back to tutorial</Button>}</section>}
    {tutorialComplete && <section className="tutorial-complete" aria-live="polite"><span className="achievement-icon"><Icon name="check" size={30} /></span><div><span className="eyebrow accent">MISSION COMPLETE</span><h2>You know your way around.</h2><p>Your first contact is right here whenever you need it.</p></div><Button variant="contained" onClick={() => { if (update(previous => startMission(previous, 'first-day'))) navigate('/mission/first-day'); }}>Start your first day</Button></section>}
    <div className="collection-toolbar"><SearchBox value={query} onChange={setQuery} label="Search notebook" placeholder="Find a person, answer or source" /><Button className="export-notebook" variant="outlined" onClick={exportNotebook} startIcon={<Icon name="download" size={18} />}>Export</Button></div>
    <div className="collection-filters" aria-label="Filter notebook">{(['all', 'contact', 'note', 'source'] as EntryFilter[]).map(value => <button key={value} aria-pressed={filter === value} onClick={() => setFilter(value)} className={filter === value ? 'selected' : ''}>{value === 'all' ? 'Everything' : `${entryLabels[value]}s`}<span>{value === 'all' ? state.notebook.length : state.notebook.filter(entry => entry.kind === value).length}</span></button>)}</div>

    {(pending.length > 0 || waitingTasks.length > 0) && <section className="notebook-followups"><div className="section-heading"><h2>Your follow-ups</h2><span>{pending.length + waitingTasks.length}</span></div><div className="followup-list">
      {waitingTasks.map(({ mission, step }) => <article className="followup-card" key={`${mission.id}:${step.id}`}><span className="followup-icon"><Icon name="people" size={22} /></span><div><span className="eyebrow">CONVERSATION · WAITING</span><h3>{step.title}</h3><p>Bring back one useful thing you learned.</p></div><Button variant="outlined" onClick={() => editFieldNote(mission.id, step.id)}>Add your note</Button></article>)}
      {pending.map(question => <article className={`followup-card${question.status === 'candidate' ? ' has-update' : ''}`} key={question.id}><span className="followup-icon"><Icon name={question.status === 'candidate' ? 'spark' : 'help'} size={22} /></span><div><span className="eyebrow">{question.status === 'candidate' ? 'NEW ANSWER TO REVIEW' : 'QUESTION · WAITING'}</span><h3>{question.question}</h3><p>{contacts.find(person => person.id === question.contactId)?.name || 'Contact not recorded'}</p></div><Button variant="outlined" onClick={() => setClarificationId(question.id)}>{question.status === 'candidate' ? 'Review answer' : 'Open question'}</Button></article>)}
    </div></section>}

    {visible.length ? <div className="collection-grid notebook-grid">{visible.map(entry => {
      const person = contacts.find(item => item.id === entry.contactId);
      const tutorialTarget = tutorialCurrent && entry.id === savedBuddy?.id;
      const question = state.clarifications.find(item => `clarification:${item.id}` === entry.id);
      return <article className={`item-card notebook-entry${tutorialTarget ? ' tutorial-target' : ''}`} key={entry.id}>
        <div className="item-card-top">{entry.kind === 'contact' && person ? <Avatar contact={person} /> : <span className="item-icon"><Icon name={entry.kind === 'source' ? 'book' : 'file'} size={23} /></span>}<span className="eyebrow">{entryLabels[entry.kind]}{entry.sourceVersion ? ` · ${entry.sourceVersion}` : ''}</span>{tutorialTarget && <span className="tutorial-target-label">OPEN THIS</span>}</div>
        <h2>{entry.title}</h2><p className="notebook-preview">{entry.body}</p><div className="item-meta"><span>{entry.provenance === 'user-reported' ? 'Your recorded answer' : 'Demo source'}</span><time dateTime={entry.updatedAt}>{displayDate(entry.updatedAt)}</time></div>
        <div className="item-actions"><Button variant={tutorialTarget ? 'contained' : 'outlined'} onClick={() => openEntry(entry)}>{entry.kind === 'contact' ? 'Open contact' : 'Read entry'}</Button>{question && <Button onClick={() => setClarificationId(question.id)}>Check updates</Button>}</div>
      </article>;
    })}</div> : <EmptyCollection title={state.notebook.length ? 'Nothing matches yet.' : 'Your next discovery belongs here.'} text={state.notebook.length ? 'Try another filter or a shorter search.' : 'Save a contact, complete a mission or bring back a useful answer.'} />}
    <p className="collection-footnote">Saved in this browser on this device. Personal notes are not published as company policy.</p>

    <Sheet open={Boolean(selectedEntry)} title="Saved entry" onClose={() => setEntryId(null)}>{selectedEntry && <>
      <span className="eyebrow accent">{entryLabels[selectedEntry.kind]}{selectedEntry.sourceVersion ? ` · ${selectedEntry.sourceVersion}` : ''}</span><h2 className="sheet-display-title">{selectedEntry.title}</h2><p className="notebook-body">{selectedEntry.body}</p>
      <dl className="entry-provenance"><div><dt>Recorded as</dt><dd>{selectedEntry.provenance === 'user-reported' ? 'Your reported answer' : 'Fictional demo source'}</dd></div>{selectedEntry.contactId && <div><dt>Contact</dt><dd>{contacts.find(item => item.id === selectedEntry.contactId)?.name || selectedEntry.contactId}</dd></div>}<div><dt>Saved</dt><dd>{displayDate(selectedEntry.createdAt)}</dd></div><div><dt>Last updated</dt><dd>{displayDate(selectedEntry.updatedAt)}</dd></div>{selectedEntry.sourceVersion && <div><dt>Source version</dt><dd>{selectedEntry.sourceVersion}</dd></div>}</dl>
      <div className="entry-actions">{selectedEntry.sourceId && <Button variant="outlined" onClick={() => openSourceVersion(selectedEntry)}>View this source version</Button>}{selectedEntry.missionId && selectedEntry.stepId && selectedEntry.id === `note:${selectedEntry.missionId}:${selectedEntry.stepId}` && getMission(selectedEntry.missionId).steps.some(step => step.id === selectedEntry.stepId && step.kind === 'field-note') && <Button variant="outlined" onClick={() => editFieldNote(selectedEntry.missionId!, selectedEntry.stepId!)}>Update your note</Button>}</div>
      {selectedEntry.revisions.length > 0 && <details className="entry-history"><summary>Previous versions ({selectedEntry.revisions.length})</summary>{[...selectedEntry.revisions].reverse().map((revision, index) => <article key={`${revision.recordedAt}:${index}`}><div className="item-meta"><span>{revision.provenance === 'user-reported' ? 'Your reported answer' : `Demo source · ${revision.sourceVersion || 'version not recorded'}`}</span><time dateTime={revision.recordedAt}>{displayDate(revision.recordedAt)}</time></div><p className="notebook-body">{revision.body}</p></article>)}</details>}
    </>}</Sheet>
    <Sheet open={Boolean(editor)} title={editor?.title || 'Your conversation note'} onClose={() => setEditor(null)}>{editor && <>
      <p className="source-excerpt">{editor.question}</p><label className="note-editor-label" htmlFor="field-note-answer">One useful thing you learned</label><textarea id="field-note-answer" className="note-editor" rows={5} maxLength={10000} value={editor.text} onChange={event => setEditor({ ...editor, text: event.target.value })} placeholder="Write what you learned from your conversation…" /><p className="micro-copy">Saved as your reported answer. Earlier versions remain in your notebook.</p><ActionButton disabled={editor.text.trim().length < 3} onClick={saveEditedNote}>Save your note</ActionButton>
    </>}</Sheet>
    <ContactSheet contact={contact} onClose={() => setContact(null)} />
    <SourceSheet source={source} onClose={() => setSource(null)} />
    <UpdateSheet value={addendum} onClose={() => setAddendum(null)} />
    {clarificationId && <ClarificationSheet clarificationId={clarificationId} onClose={() => setClarificationId(null)} />}
  </div></AppShell>;
}
