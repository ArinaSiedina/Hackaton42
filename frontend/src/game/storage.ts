import { getMission, isMissionId, missionIds, profiles } from './catalog.ts';
import { createInitialState } from './engine.ts';
import type { GameState } from './types.ts';

export type StorageAdapter = Pick<Storage, 'getItem' | 'setItem'>;
export const storageKey = (profileId: string) => `first-shift:v2:${profileId}`;

const object = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const text = (value: unknown): value is string => typeof value === 'string';
const optionalText = (value: unknown) => value === undefined || text(value);
const date = (value: unknown) => text(value) && Number.isFinite(Date.parse(value));
const stringArray = (value: unknown): value is string[] => Array.isArray(value) && value.every(text);

export function isValidState(value: unknown, profileId: string): value is GameState {
  if (!object(value) || value.schemaVersion !== 2 || value.profileId !== profileId || !date(value.updatedAt) || !object(value.progress) || !Array.isArray(value.notebook) || !Array.isArray(value.clarifications) || !Array.isArray(value.knowledgeUpdates)) return false;
  for (const id of missionIds) {
    const progress = value.progress[id];
    if (!object(progress) || !['available', 'active', 'waiting', 'completed', 'failed'].includes(String(progress.status)) || !Number.isInteger(progress.variant) || Number(progress.variant) < 0 || !Number.isInteger(progress.stepIndex) || !Number.isFinite(progress.health) || Number(progress.health) < 0 || Number(progress.health) > 100 || !object(progress.responses) || !Array.isArray(progress.decisions)) return false;
    const mission = getMission(id, Number(progress.variant));
    const validSteps = mission.steps.map(step => step.id);
    if (Number(progress.stepIndex) < 0 || Number(progress.stepIndex) >= validSteps.length || !stringArray(progress.completedStepIds) || !stringArray(progress.waitingStepIds)) return false;
    const completed = progress.completedStepIds;
    const waiting = progress.waitingStepIds;
    if (new Set(completed).size !== completed.length || new Set(waiting).size !== waiting.length || [...completed, ...waiting].some(stepId => !validSteps.includes(stepId)) || waiting.some(stepId => completed.includes(stepId))) return false;
    if (progress.status === 'completed' && (completed.length !== validSteps.length || (mission.kind === 'dialogue' && Number(progress.health) < 70))) return false;
    if (!optionalText(progress.startedAt) || !optionalText(progress.completedAt)) return false;
    if (progress.decisions.some(decision => !object(decision) || !validSteps.includes(String(decision.stepId)) || !text(decision.optionId) || !text(decision.label) || !text(decision.feedback) || !Number.isFinite(decision.damage) || !Number.isFinite(decision.healthAfter) || typeof decision.critical !== 'boolean')) return false;
    for (const [stepId, response] of Object.entries(progress.responses)) {
      if (!validSteps.includes(stepId) || !object(response)) return false;
      if (!optionalText(response.note) || !optionalText(response.contactId) || !optionalText(response.choiceId)) return false;
      if (response.notebookOpened !== undefined && typeof response.notebookOpened !== 'boolean') return false;
      if (response.order !== undefined && !stringArray(response.order)) return false;
      if (response.access !== undefined && (!object(response.access) || Object.values(response.access).some(status => !['ready', 'needs-help'].includes(String(status))))) return false;
      if (response.matches !== undefined && (!object(response.matches) || !Object.values(response.matches).every(text))) return false;
    }
  }
  if (value.notebook.some(entry => {
    if (!object(entry) || !text(entry.id) || !['contact', 'note', 'source'].includes(String(entry.kind)) || !text(entry.title) || !text(entry.body) || !date(entry.createdAt) || !date(entry.updatedAt) || !['demo-source', 'user-reported'].includes(String(entry.provenance)) || !Array.isArray(entry.revisions)) return true;
    if (![entry.contactId, entry.sourceId, entry.sourceVersion, entry.stepId].every(optionalText) || (entry.missionId !== undefined && (!text(entry.missionId) || !isMissionId(entry.missionId)))) return true;
    return entry.revisions.some(revision => !object(revision) || !text(revision.body) || !date(revision.recordedAt) || !['demo-source', 'user-reported'].includes(String(revision.provenance)) || !optionalText(revision.sourceId) || !optionalText(revision.sourceVersion));
  })) return false;
  if (value.knowledgeUpdates.some(update => !object(update) || ![update.id, update.key, update.answer, update.sourceId, update.sourceVersion, update.teamId, update.site].every(text) || !date(update.publishedAt))) return false;
  if (value.clarifications.some(record => {
    if (!object(record) || !text(record.id) || !text(record.missionId) || !isMissionId(record.missionId) || !text(record.stepId) || !getMission(record.missionId).steps.some(step => step.id === record.stepId) || !text(record.question) || !text(record.contactId) || ![null, 'in_person', 'email'].includes(record.method as null | string) || !['waiting', 'candidate', 'resolved'].includes(String(record.status)) || !date(record.createdAt) || !date(record.updatedAt)) return true;
    return ![record.knowledgeKey, record.answer, record.candidateUpdateId, record.candidateSourceId, record.lastCheckedAt].every(optionalText);
  })) return false;
  return true;
}

export function readState(profileId = 'EMP-001', storage?: StorageAdapter): { state: GameState; warning?: string } {
  const knownProfile = profiles.some(profile => profile.id === profileId);
  const selected = knownProfile ? profileId : profiles[0].id;
  const initial = createInitialState(selected);
  const profileWarning = knownProfile ? undefined : 'This demo profile is not available. Showing Alex Morgan (EMP-001).';
  try {
    const target = storage ?? globalThis.localStorage;
    if (!target) return { state: initial, warning: 'Browser storage is unavailable. Progress will last only for this session.' };
    const serialized = target.getItem(storageKey(selected));
    if (serialized === null) return { state: initial, warning: profileWarning };
    const parsed: unknown = JSON.parse(serialized);
    if (!isValidState(parsed, selected)) return { state: initial, warning: 'Saved progress could not be read. A fresh demo session has been opened.' };
    return { state: parsed, warning: profileWarning };
  } catch {
    return { state: initial, warning: 'Saved progress could not be read. This session starts fresh; browser storage may be unavailable.' };
  }
}

export function writeState(state: GameState, storage?: StorageAdapter): { ok: boolean; error?: string } {
  try {
    if (!isValidState(state, state.profileId)) return { ok: false, error: 'Progress could not be saved because its data is incomplete.' };
    const target = storage ?? globalThis.localStorage;
    if (!target) throw new Error('Storage unavailable');
    target.setItem(storageKey(state.profileId), JSON.stringify(state));
    return { ok: true };
  } catch {
    return { ok: false, error: 'Your browser could not save this change. Keep this tab open; progress may be lost after closing it.' };
  }
}
