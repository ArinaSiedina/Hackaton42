export type MissionId = 'learn-portal' | 'first-day' | 'meet-team' | 'company-map' | 'first-request' | 'first-conversation';
export type MissionStatus = 'available' | 'active' | 'waiting' | 'completed' | 'failed';
export type AccessStatus = 'ready' | 'needs-help';

export interface Profile {
  id: string;
  name: string;
  role: string;
  team: string;
  teamId: string;
  site: string;
  initials: string;
}

export interface Contact {
  id: string;
  name: string;
  role: string;
  team: string;
  email: string;
  expertise: string[];
  initials: string;
  art?: 'buddy';
}

export interface KnowledgeSource {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  version: string;
  effectiveFrom: string;
  ownerId: string;
  isDemo: true;
}

interface StepBase {
  id: string;
  title: string;
  instruction: string;
  sourceId?: string;
  contactId?: string;
  knowledgeKey?: string;
}

export interface ChoiceOption {
  id: string;
  label: string;
  feedback: string;
  correct: boolean;
}

export interface DialogueOption {
  id: string;
  label: string;
  feedback: string;
  damage: number;
  critical?: boolean;
}

export type MissionStep =
  | (StepBase & { kind: 'contact' | 'save-contact'; contactId: string })
  | (StepBase & { kind: 'notebook'; contactId: string })
  | (StepBase & { kind: 'choice'; options: ChoiceOption[] })
  | (StepBase & { kind: 'access'; items: { id: string; label: string; description: string }[] })
  | (StepBase & { kind: 'field-note'; question: string; placeholder: string; contactId: string })
  | (StepBase & { kind: 'match'; items: { id: string; label: string; contactId: string }[] })
  | (StepBase & { kind: 'order'; items: { id: string; label: string }[]; correctOrder: string[] })
  | (StepBase & { kind: 'dialogue'; speaker: string; options: DialogueOption[] });

export interface Mission {
  id: MissionId;
  title: string;
  chapter: string;
  summary: string;
  minutes: number;
  art: 'map' | 'buddy' | 'day';
  kind: 'tutorial' | 'field' | 'challenge' | 'dialogue';
  reward: string;
  steps: MissionStep[];
}

export interface StepEvidence {
  contactId?: string;
  notebookOpened?: boolean;
  choiceId?: string;
  access?: Record<string, AccessStatus>;
  note?: string;
  matches?: Record<string, string>;
  order?: string[];
}

export interface DialogueDecision {
  stepId: string;
  optionId: string;
  label: string;
  feedback: string;
  damage: number;
  healthAfter: number;
  critical: boolean;
}

export interface MissionProgress {
  status: MissionStatus;
  stepIndex: number;
  completedStepIds: string[];
  waitingStepIds: string[];
  health: number;
  variant: number;
  decisions: DialogueDecision[];
  responses: Record<string, StepEvidence>;
  startedAt?: string;
  completedAt?: string;
}

export interface NotebookRevision {
  body: string;
  recordedAt: string;
  provenance: 'demo-source' | 'user-reported';
  sourceId?: string;
  sourceVersion?: string;
}

export interface NotebookEntry {
  id: string;
  kind: 'contact' | 'note' | 'source';
  title: string;
  body: string;
  contactId?: string;
  sourceId?: string;
  sourceVersion?: string;
  missionId?: MissionId;
  stepId?: string;
  createdAt: string;
  updatedAt: string;
  provenance: 'demo-source' | 'user-reported';
  revisions: NotebookRevision[];
}

export interface Clarification {
  id: string;
  missionId: MissionId;
  stepId: string;
  question: string;
  contactId: string;
  knowledgeKey?: string;
  method: 'in_person' | 'email' | null;
  status: 'waiting' | 'candidate' | 'resolved';
  createdAt: string;
  updatedAt: string;
  lastCheckedAt?: string;
  answer?: string;
  candidateUpdateId?: string;
  candidateSourceId?: string;
}

export interface KnowledgeUpdate {
  id: string;
  key: string;
  answer: string;
  sourceId: string;
  sourceVersion: string;
  teamId: string;
  site: string;
  publishedAt: string;
}

export interface GameState {
  schemaVersion: 2;
  profileId: string;
  progress: Record<MissionId, MissionProgress>;
  notebook: NotebookEntry[];
  clarifications: Clarification[];
  knowledgeUpdates: KnowledgeUpdate[];
  updatedAt: string;
}
