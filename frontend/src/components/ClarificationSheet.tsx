import { useEffect, useRef, useState } from 'react';
import { Alert, Button, TextField } from '@mui/material';
import { Icon } from '../Icon';
import { contacts, sources } from '../game/catalog';
import {
  acceptClarificationCandidate,
  checkClarification,
  recordClarificationAnswer,
  saveClarificationNote,
  setClarificationMethod,
} from '../game/engine';
import { useGame } from '../game/GameProvider';
import type { Clarification, NotebookRevision } from '../game/types';
import { ActionButton, Avatar, Sheet } from './shared';

interface ClarificationSheetProps {
  clarificationId: string | null;
  onClose: () => void;
}

function displayDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat('en', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

function revisionLabel(revision: Pick<NotebookRevision, 'provenance' | 'sourceVersion'>) {
  return revision.provenance === 'demo-source'
    ? `Demo source${revision.sourceVersion ? ` · ${revision.sourceVersion}` : ''}`
    : 'Recorded by you';
}

function ClarificationContent({ record }: { record: Clarification }) {
  const { state, profile, update, notify } = useGame();
  const [draft, setDraft] = useState('');
  const [checkMessage, setCheckMessage] = useState('');
  const checkedSignature = useRef<string | null>(null);
  const contact = contacts.find(item => item.id === record.contactId);
  const savedAnswer = state.notebook.find(entry => entry.id === `clarification:${record.id}`);
  const pendingNote = state.notebook.find(entry => entry.id === `clarification-note:${record.id}`);
  const candidate = record.status === 'candidate'
    ? state.knowledgeUpdates.find(item => item.id === record.candidateUpdateId)
    : undefined;
  const candidateSource = candidate ? sources.find(source => source.id === candidate.sourceId) : undefined;
  const knowledgeSignature = JSON.stringify(state.knowledgeUpdates);
  const canSave = draft.trim().length >= 3 && draft.trim().length <= 10_000;

  // Engine actions clone the state. Compare update contents, not array identity,
  // so writing lastCheckedAt cannot trigger another automatic check.
  useEffect(() => {
    const signature = `${record.id}:${knowledgeSignature}`;
    if (checkedSignature.current === signature) return;
    checkedSignature.current = signature;
    setCheckMessage('');
    update(previous => checkClarification(previous, record.id));
  }, [record.id, knowledgeSignature, update]);

  function chooseInPerson() {
    const result = update(previous => setClarificationMethod(previous, record.id, 'in_person'));
    if (result) notify('In-person follow-up selected. Add the answer when you have it.', 'info');
  }

  function checkNow() {
    const result = update(previous => checkClarification(previous, record.id));
    if (!result) return;
    const checked = result.clarifications.find(item => item.id === record.id);
    setCheckMessage(checked?.status === 'candidate'
      ? 'A matching update is ready to review below.'
      : checked?.status === 'resolved'
        ? 'No newer matching answer. Your saved answer is still here.'
        : 'No matching answer yet. You can ask the contact and keep going.');
  }

  function saveAnswer() {
    const result = update(previous => recordClarificationAnswer(previous, record.id, draft));
    if (result) {
      setDraft('');
      setCheckMessage('');
      notify('Answer saved to your Notebook.');
    }
  }

  function savePendingNote() {
    const result = update(previous => saveClarificationNote(previous, record.id, draft));
    if (result) {
      setDraft('');
      notify(record.status === 'resolved'
        ? 'Follow-up note saved. Your answer is unchanged.'
        : 'Note saved. This question is still open.', 'info');
    }
  }

  const emailSubject = `Onboarding question: ${record.question}`;
  const emailBody = `Hi ${contact?.name.split(' ')[0] || 'there'},\n\nI am getting started as ${profile.role.toLowerCase()} in ${profile.team}. Could you help me with this question?\n\n${record.question}\n\nIf there is a current guide or source, please share the link.\n\nThank you,\n${profile.name}`;
  const mailto = contact
    ? `mailto:${contact.email}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`
    : undefined;
  const statusLabel = record.status === 'resolved'
    ? 'Answer saved'
    : record.status === 'candidate' ? 'Update to review' : 'Waiting for an answer';

  return <div className="clarification-content">
    <header className="clarification-question">
      <span className={`clarification-status clarification-status-${record.status}`}>
        <Icon name={record.status === 'resolved' ? 'check' : record.status === 'candidate' ? 'spark' : 'clock'} size={16} />
        {statusLabel}
      </span>
      <h2 className="sheet-display-title">{record.question}</h2>
      <p className="micro-copy">Keep moving. Come back when you have an answer.</p>
    </header>

    {contact ? <div className="clarification-contact">
      <Avatar contact={contact} />
      <div>
        <strong>{contact.name}</strong>
        <span>{contact.role}</span>
        <span className="clarification-email">{contact.email}</span>
        <small>Demo contact · fictional address</small>
      </div>
    </div> : <Alert severity="warning">This contact is no longer available. You can still save an answer or check for updates.</Alert>}

    <div className="clarification-actions" aria-label="Ways to find the answer">
      <button type="button" className={`clarification-option${record.method === 'in_person' ? ' selected' : ''}`} onClick={chooseInPerson} disabled={!contact} aria-pressed={record.method === 'in_person'}>
        <Icon name="people" />
        <span><strong>Ask in person</strong><small>Speak to your contact. Save their answer here.</small></span>
        {record.method === 'in_person' && <Icon name="check" size={17} />}
      </button>
      <Button
        component="a"
        href={mailto}
        className={`clarification-option${record.method === 'email' ? ' selected' : ''}`}
        disabled={!contact}
        onClick={event => {
          const result = update(previous => setClarificationMethod(previous, record.id, 'email'));
          if (!result) event.preventDefault();
        }}
      >
        <Icon name="mail" />
        <span><strong>Send email</strong><small>Open a draft in your email app. Paste the reply here.</small></span>
        {record.method === 'email' && <Icon name="check" size={17} />}
      </Button>
      <button type="button" className="clarification-option" onClick={checkNow}>
        <Icon name="refresh" />
        <span><strong>Check updates</strong><small>Look for an answer in the demo knowledge base.</small></span>
      </button>
    </div>

    {record.method === 'email' && <p className="micro-copy clarification-mail-hint">Your email app handles sending. This portal cannot see whether a message was sent or a reply arrived.</p>}
    <div className="clarification-check-status" role="status" aria-live="polite">
      {checkMessage && <p>{checkMessage}</p>}
    </div>
    {record.lastCheckedAt && <p className="micro-copy">Last checked {displayDate(record.lastCheckedAt)} · local demo data</p>}

    {candidate && <section className="clarification-candidate" aria-labelledby={`candidate-${record.id}`}>
      <span className="eyebrow">NEW DEMO SOURCE · {candidate.sourceVersion}</span>
      <h3 id={`candidate-${record.id}`}>{candidateSource?.title || candidate.sourceId}</h3>
      <p className="clarification-answer-text">{candidate.answer}</p>
      <p className="micro-copy">Published {displayDate(candidate.publishedAt)}</p>
      <ActionButton onClick={() => {
        const result = update(previous => acceptClarificationCandidate(previous, record.id));
        if (result) {
          setCheckMessage('');
          notify('Updated answer saved. Previous versions stay in your Notebook.');
        }
      }}>Accept and save <Icon name="check" size={18} /></ActionButton>
      <p className="micro-copy">Review before accepting. Your earlier answer stays in the history.</p>
    </section>}

    {record.answer && <section className="clarification-saved-answer" aria-labelledby={`answer-${record.id}`}>
      <span className="eyebrow">{savedAnswer ? revisionLabel(savedAnswer) : 'Recorded by you'}</span>
      <h3 id={`answer-${record.id}`}>{candidate ? 'Your previous answer' : 'Your saved answer'}</h3>
      <p className="clarification-answer-text">{record.answer}</p>
      {savedAnswer && <p className="micro-copy">Saved {displayDate(savedAnswer.updatedAt)} · in your Notebook</p>}
    </section>}

    {pendingNote && <details className="clarification-note">
      <summary>Saved follow-up note</summary>
      <p className="clarification-answer-text">{pendingNote.body}</p>
      <p className="micro-copy">Recorded by you · {displayDate(pendingNote.updatedAt)}</p>
    </details>}

    {Boolean(savedAnswer?.revisions.length) && <details className="clarification-history">
      <summary>Earlier answers ({savedAnswer!.revisions.length})</summary>
      <ol>
        {savedAnswer!.revisions.map((revision, index) => <li key={`${revision.recordedAt}-${index}`}>
          <span className="eyebrow">{revisionLabel(revision)}</span>
          <p className="clarification-answer-text">{revision.body}</p>
          <p className="micro-copy">{displayDate(revision.recordedAt)}</p>
        </li>)}
      </ol>
    </details>}

    <section className="clarification-answer-form" aria-labelledby={`draft-${record.id}`}>
      <h3 id={`draft-${record.id}`}>{record.answer ? 'Add a new answer' : 'Got an answer?'}</h3>
      <TextField
        label="What did you learn?"
        placeholder="Write what your contact told you, or paste their reply."
        multiline
        minRows={3}
        maxRows={8}
        fullWidth
        value={draft}
        onChange={event => setDraft(event.target.value)}
        slotProps={{ htmlInput: { maxLength: 10_000 } }}
        helperText="A complete answer closes the question. A partial reply can stay as a pending note."
      />
      <ActionButton onClick={saveAnswer} disabled={!canSave}>Save answer <Icon name="save" size={18} /></ActionButton>
      <Button className="clarification-save-note" fullWidth onClick={savePendingNote} disabled={!canSave}>Save as pending note</Button>
      <p className="micro-copy">Saved in this browser’s Notebook. Your reply does not change the shared source.</p>
    </section>
  </div>;
}

export function ClarificationSheet({ clarificationId, onClose }: ClarificationSheetProps) {
  const { state } = useGame();
  const record = state.clarifications.find(item => item.id === clarificationId);
  return <Sheet open={Boolean(clarificationId)} onClose={onClose} title="Find an answer">
    {record
      ? <ClarificationContent key={`${state.profileId}:${record.id}`} record={record} />
      : <Alert severity="info">This question is no longer available. Open another follow-up from your Notebook.</Alert>}
  </Sheet>;
}
