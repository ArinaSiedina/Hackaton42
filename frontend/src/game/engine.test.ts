/// <reference types="node" />
import assert from 'node:assert/strict';
import test from 'node:test';
import { demoKnowledgeUpdate, getMission, missions } from './catalog.ts';
import { acceptClarificationCandidate, checkClarification, completeStep, createClarification, createInitialState, markStepWaiting, nextRecommendedMission, publishKnowledgeUpdate, recordClarificationAnswer, restartMission, saveContact, saveStepResponse, setClarificationMethod, startMission, submitDialogueChoice } from './engine.ts';
import { isValidState, readState, storageKey, writeState } from './storage.ts';
import type { StorageAdapter } from './storage.ts';

const now = '2026-12-05T10:00:00.000Z';

class MemoryStorage implements StorageAdapter {
  values = new Map<string, string>();
  getItem(key: string) { return this.values.get(key) ?? null; }
  setItem(key: string, value: string) { this.values.set(key, value); }
}

test('tutorial completion requires a saved contact and an actual notebook action', () => {
  let state = startMission(createInitialState(), 'learn-portal');
  assert.throws(() => completeStep(state, 'learn-portal', 'save-buddy'), /current mission step/);
  assert.throws(() => completeStep(state, 'learn-portal', 'meet-buddy'), /Open the contact/);
  state = completeStep(state, 'learn-portal', 'meet-buddy', { contactId: 'daniel-reed' });
  assert.equal(state.progress['learn-portal'].stepIndex, 1);
  assert.throws(() => completeStep(state, 'learn-portal', 'save-buddy'), /Save the contact/);
  state = saveContact(state, 'daniel-reed', 'learn-portal');
  state = completeStep(state, 'learn-portal', 'save-buddy');
  assert.throws(() => completeStep(state, 'learn-portal', 'find-notebook'), /Open your Notebook/);
  state = completeStep(state, 'learn-portal', 'find-notebook', { notebookOpened: true });
  assert.equal(state.progress['learn-portal'].status, 'completed');
  assert.equal(state.notebook.length, 1);
});

test('an access blocker stays pending while other first-day steps remain usable', () => {
  let state = startMission(createInitialState(), 'first-day');
  state = completeStep(state, 'first-day', 'priorities', { choiceId: 'people' });
  state = saveStepResponse(state, 'first-day', 'access', { access: { 'team-space': 'ready' } });
  state = completeStep(state, 'first-day', 'access', { access: { 'people-portal': 'needs-help', 'learning-hub': 'ready' } });
  assert.equal(state.progress['first-day'].stepIndex, 2);
  assert.equal(state.progress['first-day'].status, 'active');
  assert.deepEqual(state.progress['first-day'].waitingStepIds, ['access']);
  state = completeStep(state, 'first-day', 'buddy-conversation', { note: 'Daniel explained where the team keeps its handover notes.' });
  assert.equal(state.progress['first-day'].status, 'waiting');
  assert.equal(state.progress['first-day'].stepIndex, 1);
  assert.equal(state.notebook[0].provenance, 'user-reported');
  state = completeStep(state, 'first-day', 'access', { access: { 'people-portal': 'ready' } });
  assert.equal(state.progress['first-day'].status, 'completed');
  assert.equal(state.progress['first-day'].health, 100);
  assert.deepEqual(state.progress['first-day'].waitingStepIds, []);
});

test('wrong knowledge answers do not advance progress or mutate the input state', () => {
  const state = startMission(createInitialState(), 'first-day');
  const before = JSON.stringify(state);
  assert.throws(() => completeStep(state, 'first-day', 'priorities', { choiceId: 'redesign' }));
  assert.equal(JSON.stringify(state), before);
  assert.equal(state.progress['first-day'].stepIndex, 0);
});

test('contact matching and process ordering are checked against the mission content', () => {
  let state = startMission(createInitialState(), 'meet-team');
  assert.throws(() => completeStep(state, 'meet-team', 'connect-people', { matches: { routine: 'eva-kolar' } }));
  state = completeStep(state, 'meet-team', 'connect-people', { matches: { routine: 'daniel-reed', 'access-route': 'marta-novak', learning: 'eva-kolar' } });
  assert.equal(state.progress['meet-team'].status, 'completed');
  state = startMission(state, 'first-request');
  assert.throws(() => completeStep(state, 'first-request', 'route', { order: ['request', 'options', 'need'] }));
  state = completeStep(state, 'first-request', 'route', { order: ['need', 'options', 'request'] });
  state = completeStep(state, 'first-request', 'source', { choiceId: 'current-team' });
  assert.equal(state.progress['first-request'].status, 'completed');
  assert.ok(state.notebook.some(entry => entry.sourceId === 'learning-route'));
});

test('dialogue failure is based on the attempt and retry changes the reviewed scenario', () => {
  let state = startMission(createInitialState(), 'first-conversation');
  const firstScenario = getMission('first-conversation', state.progress['first-conversation'].variant).steps[0].instruction;
  for (const [stepId, optionId] of [['open', 'blame'], ['understand', 'guess'], ['agree', 'promise'], ['close', 'silence']]) {
    state = submitDialogueChoice(state, 'first-conversation', stepId, optionId).state;
  }
  assert.equal(state.progress['first-conversation'].status, 'failed');
  assert.equal(state.progress['first-conversation'].health, 5);
  assert.equal(state.progress['first-conversation'].decisions.length, 4);
  state = restartMission(state, 'first-conversation');
  assert.equal(state.progress['first-conversation'].health, 100);
  assert.equal(state.progress['first-conversation'].variant, 1);
  assert.notEqual(getMission('first-conversation', 1).steps[0].instruction, firstScenario);
  for (const [stepId, optionId] of [['open', 'facts'], ['understand', 'owner'], ['agree', 'plan'], ['close', 'confirm']]) {
    state = submitDialogueChoice(state, 'first-conversation', stepId, optionId).state;
  }
  assert.equal(state.progress['first-conversation'].status, 'completed');
  assert.equal(state.progress['first-conversation'].health, 100);
  assert.throws(() => submitDialogueChoice(state, 'first-conversation', 'close', 'confirm'), /already been recorded/);
});

test('email preparation and new knowledge never auto-complete a pending question', () => {
  let state = createClarification(createInitialState(), { missionId: 'first-day', stepId: 'buddy-conversation', question: 'When is our weekly check-in?', contactId: 'daniel-reed', knowledgeKey: 'team.weekly-checkin' }, now);
  const id = state.clarifications[0].id;
  state = setClarificationMethod(state, id, 'email', now);
  assert.equal(state.clarifications[0].status, 'waiting');
  assert.equal(state.clarifications[0].answer, undefined);
  state = publishKnowledgeUpdate(state, { ...demoKnowledgeUpdate, id: 'wrong-team', teamId: 'another-team', publishedAt: now }, now);
  state = checkClarification(state, id, now);
  assert.equal(state.clarifications[0].status, 'waiting');
  state = publishKnowledgeUpdate(state, { ...demoKnowledgeUpdate, publishedAt: now }, now);
  state = checkClarification(state, id, now);
  assert.equal(state.clarifications[0].status, 'candidate');
  assert.equal(state.notebook.length, 0);
  state = acceptClarificationCandidate(state, id, now);
  assert.equal(state.clarifications[0].status, 'resolved');
  assert.equal(state.notebook[0].sourceVersion, 'demo-2.0');
  assert.equal(state.notebook[0].provenance, 'demo-source');
  assert.equal(state.progress['first-day'].status, 'available');
});

test('accepting an update preserves the previously recorded personal answer', () => {
  let state = createClarification(createInitialState(), { missionId: 'first-day', stepId: 'buddy-conversation', question: 'When is our weekly check-in?', contactId: 'daniel-reed', knowledgeKey: 'team.weekly-checkin' }, now);
  const id = state.clarifications[0].id;
  state = recordClarificationAnswer(state, id, 'Daniel said to check the team calendar.', now);
  state = publishKnowledgeUpdate(state, { ...demoKnowledgeUpdate, publishedAt: now }, now);
  state = checkClarification(state, id, now);
  assert.equal(state.notebook[0].body, 'Daniel said to check the team calendar.');
  assert.equal(state.clarifications[0].status, 'candidate');
  state = acceptClarificationCandidate(state, id, now);
  assert.equal(state.notebook[0].revisions.length, 1);
  assert.equal(state.notebook[0].revisions[0].provenance, 'user-reported');
  state = checkClarification(state, id, now);
  assert.equal(state.clarifications[0].status, 'resolved');
});

test('progress and drafts survive reload; corrupt or unavailable storage has a visible warning', () => {
  const storage = new MemoryStorage();
  let state = startMission(createInitialState(), 'first-day');
  state = saveStepResponse(state, 'first-day', 'priorities', { choiceId: 'people' });
  assert.equal(writeState(state, storage).ok, true);
  assert.deepEqual(readState('EMP-001', storage).state, state);
  assert.equal(isValidState({ ...state, notebook: [{}] }, 'EMP-001'), false);
  storage.setItem(storageKey('EMP-001'), '{bad json');
  const restored = readState('EMP-001', storage);
  assert.ok(restored.warning);
  assert.equal(restored.state.progress['first-day'].status, 'available');
  const blocked: StorageAdapter = { getItem() { throw new Error('Blocked'); }, setItem() { throw new Error('Blocked'); } };
  assert.ok(readState('EMP-001', blocked).warning);
  assert.equal(writeState(state, blocked).ok, false);
  assert.ok(writeState(state, blocked).error);
});

test('answer order is stable within an attempt and does not expose a fixed correct position', () => {
  const correctPositions: number[] = [];
  for (const mission of missions) {
    assert.deepEqual(mission, getMission(mission.id, 0));
    for (const step of mission.steps) {
      if (step.kind === 'choice') correctPositions.push(step.options.findIndex(option => option.correct));
      if (step.kind === 'dialogue') correctPositions.push(step.options.findIndex(option => option.damage === 0));
    }
    assert.deepEqual(getMission(mission.id, 0), getMission(mission.id, 0));
  }
  assert.ok(new Set(correctPositions).size > 1);
  assert.ok(correctPositions.some(position => position !== 0));
  const first = getMission('first-conversation', 0);
  const second = getMission('first-conversation', 1);
  const order = (mission: typeof first) => mission.steps.map(step => step.kind === 'dialogue' ? step.options.map(option => option.id) : []);
  assert.notDeepEqual(order(first), order(second));
  assert.deepEqual(order(second), order(getMission('first-conversation', 1)));
  for (let index = 0; index < first.steps.length; index++) {
    const a = first.steps[index];
    const b = second.steps[index];
    assert.equal(a.kind, 'dialogue');
    assert.equal(b.kind, 'dialogue');
    if (a.kind === 'dialogue' && b.kind === 'dialogue') {
      assert.deepEqual(a.options.map(option => [option.id, option.damage]).sort(), b.options.map(option => [option.id, option.damage]).sort());
    }
  }
});

test('skipping the tutorial keeps the main journey recommended while an active tutorial remains respected', () => {
  let state = createInitialState();
  assert.equal(nextRecommendedMission(state).id, 'learn-portal');
  state = startMission(state, 'meet-team');
  assert.equal(nextRecommendedMission(state).id, 'meet-team');
  state = completeStep(state, 'meet-team', 'connect-people', { matches: { routine: 'daniel-reed', 'access-route': 'marta-novak', learning: 'eva-kolar' } });
  assert.equal(nextRecommendedMission(state).id, 'first-day');
  state = startMission(state, 'learn-portal');
  assert.equal(nextRecommendedMission(state).id, 'learn-portal');
  for (const step of getMission('learn-portal').steps) state = markStepWaiting(state, 'learn-portal', step.id);
  assert.equal(state.progress['learn-portal'].status, 'waiting');
  assert.equal(nextRecommendedMission(state).id, 'learn-portal');
});

test('an outstanding main mission is recommended before an untouched tutorial', () => {
  const state = createInitialState();
  for (const mission of missions.filter(item => item.kind !== 'tutorial')) {
    state.progress[mission.id] = { ...state.progress[mission.id], startedAt: now, status: 'completed', completedStepIds: mission.steps.map(step => step.id), stepIndex: mission.steps.length - 1 };
  }
  state.progress['first-day'].status = 'waiting';
  state.progress['first-day'].completedStepIds = ['priorities', 'access'];
  state.progress['first-day'].waitingStepIds = ['buddy-conversation'];
  assert.equal(nextRecommendedMission(state).id, 'first-day');
});
