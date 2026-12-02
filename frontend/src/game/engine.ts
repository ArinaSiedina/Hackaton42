import { getContact, getMission, getProfile, getSource, missions } from './catalog.ts';
import type { Clarification, GameState, KnowledgeUpdate, Mission, MissionId, MissionProgress, MissionStep, NotebookEntry, StepEvidence } from './types.ts';

const timestamp = () => new Date().toISOString();
const copy = (state: GameState): GameState => structuredClone(state);

function emptyProgress(variant = 0): MissionProgress {
  return { status: 'available', stepIndex: 0, completedStepIds: [], waitingStepIds: [], health: 100, variant, decisions: [], responses: {} };
}

export function createInitialState(profileId = 'EMP-001', now = timestamp()): GameState {
  getProfile(profileId);
  return {
    schemaVersion: 2, profileId, updatedAt: now,
    progress: Object.fromEntries(missions.map(mission => [mission.id, emptyProgress()])) as Record<MissionId, MissionProgress>,
    notebook: [], clarifications: [], knowledgeUpdates: [],
  };
}

function context(state: GameState, missionId: MissionId, stepId?: string) {
  const progress = state.progress[missionId];
  if (!progress) throw new Error('Mission progress not found.');
  const mission = getMission(missionId, progress.variant);
  const step = stepId ? mission.steps.find(item => item.id === stepId) : mission.steps[progress.stepIndex];
  if (!step) throw new Error('Mission step not found.');
  return { mission, progress, step };
}

function ensureCurrent(mission: Mission, progress: MissionProgress, step: MissionStep) {
  if (progress.status === 'failed') throw new Error('Start a new attempt to continue this mission.');
  if (progress.completedStepIds.includes(step.id)) return;
  if (mission.steps[progress.stepIndex]?.id !== step.id && !progress.waitingStepIds.includes(step.id)) {
    throw new Error('Complete the current mission step first.');
  }
}

function advance(mission: Mission, progress: MissionProgress, now: string) {
  if (progress.status === 'failed') return;
  if (mission.steps.every(step => progress.completedStepIds.includes(step.id))) {
    progress.stepIndex = mission.steps.length - 1;
    progress.status = mission.kind === 'dialogue' && progress.health < 70 ? 'failed' : 'completed';
    if (progress.status === 'completed') progress.completedAt = now;
    return;
  }
  const next = mission.steps.findIndex(step => !progress.completedStepIds.includes(step.id) && !progress.waitingStepIds.includes(step.id));
  if (next >= 0) {
    progress.stepIndex = next;
    progress.status = 'active';
  } else {
    progress.stepIndex = mission.steps.findIndex(step => progress.waitingStepIds.includes(step.id));
    progress.status = 'waiting';
  }
}

export function startMission(state: GameState, missionId: MissionId, now = timestamp()): GameState {
  const next = copy(state);
  const { mission, progress } = context(next, missionId);
  if (progress.status === 'completed' || progress.status === 'failed') return next;
  progress.startedAt ??= now;
  if (progress.status === 'available') progress.status = 'active';
  else advance(mission, progress, now);
  next.updatedAt = now;
  return next;
}

export function restartMission(state: GameState, missionId: MissionId, now = timestamp()): GameState {
  const next = copy(state);
  const old = context(next, missionId).progress;
  const variant = missionId === 'first-conversation' && old.startedAt ? old.variant + 1 : old.variant;
  next.progress[missionId] = { ...emptyProgress(variant), status: 'active', startedAt: now };
  next.updatedAt = now;
  return next;
}

function validateDraft(step: MissionStep, evidence: StepEvidence) {
  if (evidence.contactId !== undefined && evidence.contactId !== step.contactId) throw new Error('Choose the contact named in this task.');
  if (evidence.note !== undefined && (typeof evidence.note !== 'string' || evidence.note.length > 10_000)) throw new Error('Keep your note under 10,000 characters.');
  if (evidence.notebookOpened !== undefined && typeof evidence.notebookOpened !== 'boolean') throw new Error('Invalid notebook action.');
  if (evidence.choiceId !== undefined && (step.kind !== 'choice' || !step.options.some(option => option.id === evidence.choiceId))) throw new Error('Choose one of the available answers.');
  if (evidence.access !== undefined) {
    if (step.kind !== 'access' || Object.entries(evidence.access).some(([id, value]) => !step.items.some(item => item.id === id) || !['ready', 'needs-help'].includes(value))) throw new Error('Choose a status for a listed resource.');
  }
  if (evidence.matches !== undefined) {
    if (step.kind !== 'match') throw new Error('This task does not use contact matching.');
    for (const [id, contactId] of Object.entries(evidence.matches)) {
      if (!step.items.some(item => item.id === id)) throw new Error('Choose a listed situation.');
      getContact(contactId);
    }
  }
  if (evidence.order !== undefined) {
    if (step.kind !== 'order' || new Set(evidence.order).size !== evidence.order.length || evidence.order.some(id => !step.items.some(item => item.id === id))) throw new Error('Choose each listed action at most once.');
  }
}

function mergeEvidence(previous: StepEvidence = {}, evidence: StepEvidence): StepEvidence {
  return {
    ...previous, ...evidence,
    ...(evidence.access ? { access: { ...previous.access, ...evidence.access } } : {}),
    ...(evidence.matches ? { matches: { ...previous.matches, ...evidence.matches } } : {}),
  };
}

export function saveStepResponse(state: GameState, missionId: MissionId, stepId: string, evidence: StepEvidence, now = timestamp()): GameState {
  const next = copy(state);
  const { mission, progress, step } = context(next, missionId, stepId);
  ensureCurrent(mission, progress, step);
  validateDraft(step, evidence);
  if (progress.completedStepIds.includes(step.id)) return next;
  progress.responses[stepId] = mergeEvidence(progress.responses[stepId], evidence);
  next.updatedAt = now;
  return next;
}

function upsertNotebook(state: GameState, entry: NotebookEntry) {
  const index = state.notebook.findIndex(item => item.id === entry.id);
  if (index < 0) { state.notebook.unshift(entry); return; }
  const previous = state.notebook[index];
  if (previous.body === entry.body && previous.sourceVersion === entry.sourceVersion && previous.provenance === entry.provenance) return;
  state.notebook[index] = {
    ...entry, createdAt: previous.createdAt,
    revisions: [...previous.revisions, { body: previous.body, recordedAt: previous.updatedAt, provenance: previous.provenance, sourceId: previous.sourceId, sourceVersion: previous.sourceVersion }],
  };
}

export function saveContact(state: GameState, contactId: string, missionId?: MissionId, now = timestamp()): GameState {
  const contact = getContact(contactId);
  const next = copy(state);
  upsertNotebook(next, {
    id: `contact:${contactId}`, kind: 'contact', title: contact.name,
    body: `${contact.role} · ${contact.team}\n${contact.expertise.join(' · ')}\n${contact.email}`,
    contactId, missionId, createdAt: now, updatedAt: now, provenance: 'demo-source', revisions: [],
  });
  next.updatedAt = now;
  return next;
}

export function saveSource(state: GameState, sourceId: string, missionId?: MissionId, now = timestamp()): GameState {
  const source = getSource(sourceId);
  const next = copy(state);
  upsertNotebook(next, { id: `source:${sourceId}`, kind: 'source', title: source.title, body: source.excerpt, sourceId, sourceVersion: source.version, missionId, createdAt: now, updatedAt: now, provenance: 'demo-source', revisions: [] });
  next.updatedAt = now;
  return next;
}

export function saveFieldNote(state: GameState, missionId: MissionId, stepId: string, text: string, now = timestamp()): GameState {
  const { step } = context(state, missionId, stepId);
  const note = text.trim();
  if (note.length < 3 || note.length > 10_000) throw new Error('Write one useful thing you learned (3–10,000 characters).');
  const next = copy(state);
  upsertNotebook(next, { id: `note:${missionId}:${stepId}`, kind: 'note', title: step.title, body: note, missionId, stepId, contactId: step.contactId, createdAt: now, updatedAt: now, provenance: 'user-reported', revisions: [] });
  next.updatedAt = now;
  return next;
}

export function completeStep(state: GameState, missionId: MissionId, stepId: string, evidence: StepEvidence = {}, now = timestamp()): GameState {
  let next = copy(state);
  let { mission, progress, step } = context(next, missionId, stepId);
  ensureCurrent(mission, progress, step);
  if (progress.completedStepIds.includes(stepId)) return next;
  const response = mergeEvidence(progress.responses[stepId], evidence);
  validateDraft(step, response);
  switch (step.kind) {
    case 'contact':
      if (response.contactId !== step.contactId) throw new Error('Open the contact card to complete this step.');
      break;
    case 'save-contact':
      if (!next.notebook.some(entry => entry.kind === 'contact' && entry.contactId === step.contactId)) throw new Error('Save the contact before continuing.');
      break;
    case 'notebook':
      if (!response.notebookOpened || !next.notebook.some(entry => entry.kind === 'contact' && entry.contactId === step.contactId)) throw new Error('Open your Notebook and find the saved contact.');
      break;
    case 'choice': {
      const option = step.options.find(item => item.id === response.choiceId);
      if (!option) throw new Error('Choose an answer first.');
      if (!option.correct) throw new Error(option.feedback);
      break;
    }
    case 'access':
      if (step.items.some(item => !response.access?.[item.id])) throw new Error('Check every resource before continuing.');
      if (step.items.some(item => response.access?.[item.id] === 'needs-help')) {
        next = saveStepResponse(next, missionId, stepId, response, now);
        return markStepWaiting(next, missionId, stepId, now);
      }
      break;
    case 'field-note': {
      const text = response.note ?? next.notebook.find(entry => entry.id === `note:${missionId}:${stepId}`)?.body ?? '';
      next = saveFieldNote(next, missionId, stepId, text, now);
      ({ mission, progress, step } = context(next, missionId, stepId));
      response.note = text.trim();
      break;
    }
    case 'match':
      if (step.items.some(item => response.matches?.[item.id] !== item.contactId)) throw new Error('Check each person’s role and try the connections again.');
      break;
    case 'order':
      if (!response.order || response.order.length !== step.correctOrder.length || step.correctOrder.some((id, index) => response.order?.[index] !== id)) throw new Error('Start with the learning need, review options, then submit the request.');
      break;
    case 'dialogue':
      throw new Error('Choose a dialogue response to continue.');
  }
  progress.responses[stepId] = response;
  progress.completedStepIds.push(stepId);
  progress.waitingStepIds = progress.waitingStepIds.filter(id => id !== stepId);
  progress.startedAt ??= now;
  advance(mission, progress, now);
  next.updatedAt = now;
  if (progress.status === 'completed' && mission.kind === 'challenge' && step.sourceId) next = saveSource(next, step.sourceId, missionId, now);
  return next;
}

export function markStepWaiting(state: GameState, missionId: MissionId, stepId: string, now = timestamp()): GameState {
  const next = copy(state);
  const { mission, progress, step } = context(next, missionId, stepId);
  ensureCurrent(mission, progress, step);
  if (progress.completedStepIds.includes(stepId)) return next;
  if (!progress.waitingStepIds.includes(stepId)) progress.waitingStepIds.push(stepId);
  progress.startedAt ??= now;
  advance(mission, progress, now);
  next.updatedAt = now;
  return next;
}

export function submitDialogueChoice(state: GameState, missionId: MissionId, stepId: string, optionId: string, now = timestamp()) {
  const next = copy(state);
  const { mission, progress, step } = context(next, missionId, stepId);
  ensureCurrent(mission, progress, step);
  if (step.kind !== 'dialogue') throw new Error('This is not a dialogue step.');
  if (progress.completedStepIds.includes(stepId)) throw new Error('This decision has already been recorded.');
  const option = step.options.find(item => item.id === optionId);
  if (!option) throw new Error('Choose an available response.');
  progress.health = Math.max(0, Math.min(100, progress.health - option.damage));
  progress.decisions.push({ stepId, optionId, label: option.label, feedback: option.feedback, damage: option.damage, healthAfter: progress.health, critical: option.critical ?? false });
  progress.completedStepIds.push(stepId);
  progress.waitingStepIds = progress.waitingStepIds.filter(id => id !== stepId);
  progress.startedAt ??= now;
  if (option.critical || progress.health === 0) progress.status = 'failed';
  else advance(mission, progress, now);
  next.updatedAt = now;
  return { state: next, feedback: option.feedback, damage: option.damage, failed: progress.status === 'failed' };
}

export function createClarification(state: GameState, input: Pick<Clarification, 'missionId' | 'stepId' | 'question' | 'contactId' | 'knowledgeKey'>, now = timestamp()): GameState {
  context(state, input.missionId, input.stepId);
  getContact(input.contactId);
  const question = input.question.trim();
  if (question.length < 3 || question.length > 2_000) throw new Error('Add a short, specific question.');
  const next = copy(state);
  const existing = next.clarifications.find(item => item.missionId === input.missionId && item.stepId === input.stepId && item.question === question && item.status !== 'resolved');
  if (existing) return next;
  next.clarifications.push({ ...input, question, id: `question-${next.clarifications.length + 1}`, method: null, status: 'waiting', createdAt: now, updatedAt: now });
  next.updatedAt = now;
  return next;
}

function clarificationIn(state: GameState, id: string): Clarification {
  const record = state.clarifications.find(item => item.id === id);
  if (!record) throw new Error('Question not found.');
  return record;
}

export function setClarificationMethod(state: GameState, id: string, method: 'in_person' | 'email', now = timestamp()): GameState {
  const next = copy(state);
  const record = clarificationIn(next, id);
  record.method = method;
  record.updatedAt = now;
  next.updatedAt = now;
  return next;
}

export function publishKnowledgeUpdate(state: GameState, update: KnowledgeUpdate, now = timestamp()): GameState {
  getSource(update.sourceId);
  if (!update.id || !update.key || !update.answer.trim() || !Number.isFinite(Date.parse(update.publishedAt))) throw new Error('The knowledge update is incomplete.');
  const next = copy(state);
  const old = next.knowledgeUpdates.find(item => item.id === update.id);
  if (old) return next;
  next.knowledgeUpdates.push(structuredClone(update));
  next.updatedAt = now;
  return next;
}

export function checkClarification(state: GameState, id: string, now = timestamp()): GameState {
  const next = copy(state);
  const record = clarificationIn(next, id);
  const profile = getProfile(next.profileId);
  record.lastCheckedAt = now;
  record.updatedAt = now;
  // An import offers a candidate; the previous answer and mission remain intact.
  const candidate = next.knowledgeUpdates.filter(update => record.knowledgeKey && update.key === record.knowledgeKey && update.teamId === profile.teamId && update.site === profile.site && Date.parse(update.publishedAt) <= Date.parse(now)).sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))[0];
  const saved = next.notebook.find(entry => entry.id === `clarification:${id}`);
  const alreadyAccepted = candidate && saved?.sourceVersion === candidate.sourceVersion && saved.sourceId === candidate.sourceId && saved.body === candidate.answer;
  if (candidate && !alreadyAccepted) {
    record.status = 'candidate';
    record.candidateUpdateId = candidate.id;
    record.candidateSourceId = candidate.sourceId;
  } else {
    record.status = record.answer ? 'resolved' : 'waiting';
    record.candidateUpdateId = undefined;
    record.candidateSourceId = undefined;
  }
  next.updatedAt = now;
  return next;
}

export function saveClarificationNote(state: GameState, id: string, text: string, now = timestamp()): GameState {
  const note = text.trim();
  if (note.length < 3 || note.length > 10_000) throw new Error('Add a short note about what still needs clarification.');
  const next = copy(state);
  const record = clarificationIn(next, id);
  upsertNotebook(next, { id: `clarification-note:${id}`, kind: 'note', title: `Follow-up: ${record.question}`, body: note, contactId: record.contactId, missionId: record.missionId, stepId: record.stepId, createdAt: now, updatedAt: now, provenance: 'user-reported', revisions: [] });
  record.updatedAt = now;
  next.updatedAt = now;
  return next;
}

export function recordClarificationAnswer(state: GameState, id: string, text: string, now = timestamp()): GameState {
  const answer = text.trim();
  if (answer.length < 3 || answer.length > 10_000) throw new Error('Write the answer you received (3–10,000 characters).');
  const next = copy(state);
  const record = clarificationIn(next, id);
  record.answer = answer;
  record.status = 'resolved';
  record.updatedAt = now;
  upsertNotebook(next, { id: `clarification:${id}`, kind: 'note', title: record.question, body: answer, contactId: record.contactId, missionId: record.missionId, stepId: record.stepId, createdAt: now, updatedAt: now, provenance: 'user-reported', revisions: [] });
  next.updatedAt = now;
  return next;
}

export function acceptClarificationCandidate(state: GameState, id: string, now = timestamp()): GameState {
  const next = checkClarification(state, id, now);
  const record = clarificationIn(next, id);
  if (record.status !== 'candidate') throw new Error('Check for a new answer before accepting a source.');
  const update = next.knowledgeUpdates.find(item => item.id === record.candidateUpdateId);
  if (!update) throw new Error('The candidate source is no longer available.');
  record.answer = update.answer;
  record.status = 'resolved';
  record.updatedAt = now;
  upsertNotebook(next, { id: `clarification:${id}`, kind: 'note', title: record.question, body: update.answer, sourceId: update.sourceId, sourceVersion: update.sourceVersion, contactId: record.contactId, missionId: record.missionId, stepId: record.stepId, createdAt: now, updatedAt: now, provenance: 'demo-source', revisions: [] });
  next.updatedAt = now;
  return next;
}

export function missionPercent(state: GameState, id: MissionId): number {
  const progress = state.progress[id];
  return Math.round((progress.completedStepIds.length / getMission(id, progress.variant).steps.length) * 100);
}

export function nextRecommendedMission(state: GameState): Mission {
  const active = missions.find(mission => state.progress[mission.id].status === 'active');
  if (active) return active;
  const tutorial = missions.find(mission => mission.kind === 'tutorial')!;
  if (state.progress[tutorial.id].status === 'waiting') return tutorial;
  const mainMissions = missions.filter(mission => mission.kind !== 'tutorial');
  const untouchedTutorial = state.progress[tutorial.id].status === 'available' && !state.progress[tutorial.id].startedAt;
  const mainJourneyStarted = mainMissions.some(mission => state.progress[mission.id].status !== 'available');
  const chooseRemaining = (candidates: Mission[]) => candidates.find(mission => ['available', 'failed'].includes(state.progress[mission.id].status)) ?? candidates.find(mission => state.progress[mission.id].status === 'waiting');
  if (untouchedTutorial && mainJourneyStarted) {
    const nextMainMission = chooseRemaining(mainMissions);
    if (nextMainMission) return nextMainMission;
  }
  return chooseRemaining(missions) ?? missions[0];
}
