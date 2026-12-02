import type { Contact, KnowledgeSource, KnowledgeUpdate, Mission, MissionId, MissionStep, Profile } from './types.ts';

export const profiles: Profile[] = [{
  id: 'EMP-001', name: 'Alex Morgan', role: 'New supervisor', team: 'Launch Enablement',
  teamId: 'team-launch', site: 'Demo Campus', initials: 'AM',
}];

export const contacts: Contact[] = [
  { id: 'daniel-reed', name: 'Daniel Reed', role: 'Team buddy', team: 'Launch Enablement', email: 'daniel.reed@example.com', initials: 'DR', art: 'buddy', expertise: ['Team routines', 'Introductions', 'Finding your way'] },
  { id: 'marta-novak', name: 'Marta Novak', role: 'Onboarding coordinator', team: 'People & Operations', email: 'marta.novak@example.com', initials: 'MN', expertise: ['First-week planning', 'Access support routes', 'Process owners'] },
  { id: 'eva-kolar', name: 'Eva Kolar', role: 'Learning partner', team: 'People & Operations', email: 'eva.kolar@example.com', initials: 'EK', expertise: ['Learning options', 'Training requests', 'Development goals'] },
];

export const sources: KnowledgeSource[] = [
  {
    id: 'first-week-guide', title: 'Your first week', excerpt: 'Start with people, expectations and access to the tools your role needs.',
    content: 'FICTIONAL DEMO GUIDE\n\nFor your first day in this demo role, clarify the priorities with your manager, meet your team buddy and check your access to the team workspace, people portal and learning hub.\n\nDaniel Reed can introduce team routines. Marta Novak can help locate the right access-support route. Eva Kolar can help with learning options.\n\nAn unavailable tool or colleague becomes a follow-up item. It does not prevent you from working on another onboarding task.',
    version: 'demo-1.0', effectiveFrom: '2026-12-03', ownerId: 'marta-novak', isDemo: true,
  },
  {
    id: 'team-playbook', title: 'Our team, in context', excerpt: 'Launch Enablement connects people with the resources they need to get started.',
    content: 'FICTIONAL DEMO ORGANISATION\n\nThe demonstration structure is Company → People & Operations → Launch Enablement. It does not describe the real Škoda organisation.\n\nLaunch Enablement helps new colleagues find people, information and tools. The team works with the Learning team to identify suitable training.\n\nDaniel Reed: introductions and daily routines. Marta Novak: first-week planning and access-support routes. Eva Kolar: learning resources and training requests.\n\nThe weekly check-in details are not included in this version.',
    version: 'demo-1.0', effectiveFrom: '2026-12-03', ownerId: 'daniel-reed', isDemo: true,
  },
  {
    id: 'learning-route', title: 'A first learning request', excerpt: 'Clarify the need, review options, then submit the request before booking.',
    content: 'FICTIONAL DEMO PROCESS\n\nFor a Launch Enablement learning request at Demo Campus:\n1. Clarify the learning goal and practical constraints with the colleague.\n2. Review suitable options with Eva Kolar, the learning partner.\n3. Submit the learning request for approval before confirming a booking.\n\nThis guide is the current demonstration source for this team. An archived guide or a guide for another team is not an applicable substitute.\n\nNo actual request is sent by this prototype.',
    version: 'demo-1.0', effectiveFrom: '2026-12-03', ownerId: 'eva-kolar', isDemo: true,
  },
  {
    id: 'conversation-guide', title: 'A constructive first conversation', excerpt: 'Check the facts, ask about the blocker, agree an action and confirm the follow-up.',
    content: 'FICTIONAL DEMO SCENARIO RUBRIC\n\nStart with observable facts and ask the colleague for their perspective. Identify what is blocking progress before assigning blame. Agree a concrete action, an owner and a realistic check-in. Confirm that you understand the same next steps.\n\nThe game models possible consequences of these choices. Its HP values and 70-point completion threshold are provisional game balance, not a validated assessment of leadership ability or an official Škoda policy.',
    version: 'demo-1.0', effectiveFrom: '2026-12-03', ownerId: 'marta-novak', isDemo: true,
  },
];

export const demoKnowledgeUpdate: KnowledgeUpdate = {
  id: 'demo-team-checkin-v2', key: 'team.weekly-checkin',
  answer: 'In this fictional demo team, the weekly check-in takes place on Monday at 09:00 in the team workspace. Daniel Reed is the contact for the agenda.',
  sourceId: 'team-playbook', sourceVersion: 'demo-2.0', teamId: 'team-launch', site: 'Demo Campus', publishedAt: '2026-12-04T08:00:00.000Z',
};

const conversationVariants: MissionStep[][] = [
  [
    { id: 'open', kind: 'dialogue', title: 'Start the conversation', instruction: 'A team member missed a handover. “I know it is late. I have been waiting for another team.”', speaker: 'Team member', sourceId: 'conversation-guide', options: [
      { id: 'facts', label: '“Help me understand where it got blocked.”', damage: 0, feedback: 'You make room for the facts before deciding what to do.' },
      { id: 'blame', label: '“You should have worked harder.”', damage: 25, feedback: 'The colleague becomes defensive, and the dependency is still unresolved.' },
      { id: 'ignore', label: '“Fine, let’s leave it.”', damage: 20, feedback: 'The pressure drops briefly, but the missing handover still affects the team.' },
    ] },
    { id: 'understand', kind: 'dialogue', title: 'Find the blocker', instruction: '“I need a file from Logistics. I asked twice, but no one has replied.”', speaker: 'Team member', sourceId: 'conversation-guide', options: [
      { id: 'owner', label: 'Ask which file is needed and who owns it.', damage: 0, feedback: 'You identify a concrete dependency and a contact route.' },
      { id: 'guess', label: 'Tell them to finish without the file.', damage: 25, feedback: 'You remove a needed input without checking what that changes.' },
      { id: 'pressure', label: 'Tell them to ask again and leave it there.', damage: 10, feedback: 'Another request may help, but the ownership question remains open.' },
    ] },
    { id: 'agree', kind: 'dialogue', title: 'Make a workable plan', instruction: '“I can prepare the draft today if we agree who will follow up on the missing file.”', speaker: 'Team member', sourceId: 'conversation-guide', options: [
      { id: 'plan', label: 'Agree draft scope, follow-up owner and a check-in.', damage: 0, feedback: 'The work can move forward with a clear next action.' },
      { id: 'everything', label: 'Take over all the work without discussing it.', damage: 20, feedback: 'The immediate burden moves, but ownership becomes less clear.' },
      { id: 'promise', label: 'Promise completion today without checking feasibility.', damage: 25, feedback: 'The team now has a commitment that the dependency may prevent.' },
    ] },
    { id: 'close', kind: 'dialogue', title: 'Close the loop', instruction: 'The colleague has a draft plan. How do you end the conversation?', speaker: 'Your next move', sourceId: 'conversation-guide', options: [
      { id: 'confirm', label: 'Confirm the agreed actions and when to reconnect.', damage: 0, feedback: 'Both of you leave with the same understanding of the plan.' },
      { id: 'vague', label: '“Keep me posted whenever.”', damage: 10, feedback: 'The next check-in is unclear, so another delay may go unnoticed.' },
      { id: 'silence', label: 'End without checking what was agreed.', damage: 20, feedback: 'Different assumptions can survive even after a useful discussion.' },
    ] },
  ],
  [
    { id: 'open', kind: 'dialogue', title: 'Start the conversation', instruction: 'A colleague’s work needs revision. “I used the brief, but the reviewer expected something different.”', speaker: 'Team member', sourceId: 'conversation-guide', options: [
      { id: 'facts', label: 'Ask which expectations differed from the brief.', damage: 0, feedback: 'You start by locating the mismatch rather than assigning blame.' },
      { id: 'blame', label: '“You clearly did not pay attention.”', damage: 25, feedback: 'The colleague becomes defensive before the conflicting instructions are examined.' },
      { id: 'ignore', label: '“Just leave the work as it is.”', damage: 20, feedback: 'The disagreement remains, so the handover is still blocked.' },
    ] },
    { id: 'understand', kind: 'dialogue', title: 'Find the blocker', instruction: '“The brief says a short summary. The reviewer now wants detailed calculations.”', speaker: 'Team member', sourceId: 'conversation-guide', options: [
      { id: 'owner', label: 'Check the agreed criteria with the owner of the brief.', damage: 0, feedback: 'You find the person who can clarify the conflicting expectations.' },
      { id: 'guess', label: 'Tell them to add calculations without checking scope.', damage: 25, feedback: 'The work expands before anyone confirms what is actually required.' },
      { id: 'pressure', label: 'Tell them to message the reviewer again and wait.', damage: 10, feedback: 'Another message may help, but the criteria still have no clear owner.' },
    ] },
    { id: 'agree', kind: 'dialogue', title: 'Make a workable plan', instruction: '“I can revise the summary today once the scope is clear.”', speaker: 'Team member', sourceId: 'conversation-guide', options: [
      { id: 'plan', label: 'Agree the revision scope, clarification owner and check-in.', damage: 0, feedback: 'The revision now has an achievable scope and a clear next step.' },
      { id: 'everything', label: 'Rewrite everything yourself without discussing it.', damage: 20, feedback: 'The immediate work moves to you, but the ownership issue remains.' },
      { id: 'promise', label: 'Promise the full revision today without checking scope.', damage: 25, feedback: 'The deadline is committed before the amount of work is known.' },
    ] },
    { id: 'close', kind: 'dialogue', title: 'Close the loop', instruction: 'You have a plan for clarifying and revising the brief. What comes next?', speaker: 'Your next move', sourceId: 'conversation-guide', options: [
      { id: 'confirm', label: 'Confirm the revision plan and next check-in together.', damage: 0, feedback: 'You finish with shared expectations and a visible follow-up.' },
      { id: 'vague', label: '“Update me if you think it is necessary.”', damage: 10, feedback: 'You leave the follow-up condition open to interpretation.' },
      { id: 'silence', label: 'Move on without checking the agreed next steps.', damage: 20, feedback: 'Different interpretations may create another round of rework.' },
    ] },
  ],
];

const missionCatalog: Mission[] = [
  {
    id: 'learn-portal', title: 'Learn the portal', chapter: '01 / Your first move', summary: 'Find your buddy. Save your first contact.', minutes: 1, art: 'map', kind: 'tutorial', reward: 'Your buddy, saved and easy to find.',
    steps: [
      { id: 'meet-buddy', kind: 'contact', title: 'Find your buddy', instruction: 'Open Daniel’s card to see who can help you settle in.', contactId: 'daniel-reed' },
      { id: 'save-buddy', kind: 'save-contact', title: 'Keep your first contact', instruction: 'Save Daniel’s card to your Notebook.', contactId: 'daniel-reed' },
      { id: 'find-notebook', kind: 'notebook', title: 'Find it again', instruction: 'Open your Notebook and find the contact you just saved.', contactId: 'daniel-reed' },
    ],
  },
  {
    id: 'first-day', title: 'Your first day', chapter: '02 / A good start', summary: 'Set your priorities, check your tools and meet a real person.', minutes: 5, art: 'day', kind: 'field', reward: 'A first-day plan and one useful conversation.',
    steps: [
      { id: 'priorities', kind: 'choice', title: 'Choose your first move', instruction: 'Your manager asks you to understand the team before changing how it works. Where do you start?', sourceId: 'first-week-guide', options: [
        { id: 'people', label: 'Meet the team and clarify expectations.', correct: true, feedback: 'You start with the people and priorities behind the work.' },
        { id: 'redesign', label: 'Redesign the workflow before meeting anyone.', correct: false, feedback: 'First learn what the team needs and what already works.' },
        { id: 'read-all', label: 'Read every available document before talking to anyone.', correct: false, feedback: 'A focused first conversation can point you to the sources you actually need.' },
      ] },
      { id: 'access', kind: 'access', title: 'Get ready to work', instruction: 'Check each resource. Mark anything you need help accessing.', sourceId: 'first-week-guide', contactId: 'marta-novak', items: [
        { id: 'team-space', label: 'Team workspace', description: 'Where your team keeps its daily information.' },
        { id: 'people-portal', label: 'People portal', description: 'Where you find role-relevant people processes.' },
        { id: 'learning-hub', label: 'Learning hub', description: 'Where you find learning resources.' },
      ] },
      { id: 'buddy-conversation', kind: 'field-note', title: 'Meet your buddy', instruction: 'Ask Daniel in person or through your usual work channel. Bring back one useful insight.', contactId: 'daniel-reed', question: 'What should I understand about this team before the end of my first week?', placeholder: 'One useful thing I learned…' },
    ],
  },
  {
    id: 'meet-team', title: 'Meet your team', chapter: '03 / Know your people', summary: 'Connect three real work questions with the right demo contacts.', minutes: 2, art: 'buddy', kind: 'challenge', reward: 'A quick guide to who can help with what.',
    steps: [{ id: 'connect-people', kind: 'match', title: 'Who can help?', instruction: 'Choose a contact for each situation.', sourceId: 'team-playbook', items: [
      { id: 'routine', label: 'I want to understand the team’s daily routines.', contactId: 'daniel-reed' },
      { id: 'access-route', label: 'I need help finding the right access-support route.', contactId: 'marta-novak' },
      { id: 'learning', label: 'A colleague needs suitable learning options.', contactId: 'eva-kolar' },
    ] }],
  },
  {
    id: 'company-map', title: 'Find your place', chapter: '04 / The bigger picture', summary: 'See where your team fits and who it works with.', minutes: 2, art: 'map', kind: 'challenge', reward: 'Your team’s place in the demo organisation.',
    steps: [
      { id: 'place-team', kind: 'choice', title: 'Place your team', instruction: 'Find Launch Enablement in this fictional company structure.', sourceId: 'team-playbook', options: [
        { id: 'people', label: 'Company → People & Operations → Launch Enablement', correct: true, feedback: 'You found your team and its parent area in the demo structure.' },
        { id: 'sales', label: 'Company → Sales → Launch Enablement', correct: false, feedback: 'The demo team belongs to People & Operations. Check the team playbook.' },
        { id: 'design', label: 'Company → Design → Launch Enablement', correct: false, feedback: 'The demo team belongs to People & Operations. Check the team playbook.' },
      ] },
      { id: 'connect-team', kind: 'choice', title: 'Find the connection', instruction: 'Your team needs learning options for a new colleague. Which neighbouring team is the useful connection?', sourceId: 'team-playbook', options: [
        { id: 'learning', label: 'Learning — suitable training and development resources.', correct: true, feedback: 'The Learning team helps turn a development need into useful options.' },
        { id: 'brand', label: 'Brand — campaign visuals and advertising.', correct: false, feedback: 'For this request, the demo playbook points to the Learning team.' },
        { id: 'fleet', label: 'Fleet — vehicle booking and allocation.', correct: false, feedback: 'For this request, the demo playbook points to the Learning team.' },
      ] },
    ],
  },
  {
    id: 'first-request', title: 'Handle your first request', chapter: '05 / Make the next move', summary: 'Help a colleague turn a learning need into the next practical step.', minutes: 3, art: 'day', kind: 'challenge', reward: 'A reusable route for a learning request.',
    steps: [
      { id: 'route', kind: 'order', title: 'Build the route', instruction: 'A colleague asks about training. Put the three actions in order.', sourceId: 'learning-route', contactId: 'eva-kolar', items: [
        { id: 'request', label: 'Submit the learning request before confirming a booking.' },
        { id: 'need', label: 'Clarify the learning goal and practical constraints.' },
        { id: 'options', label: 'Review suitable options with Eva, your learning partner.' },
      ], correctOrder: ['need', 'options', 'request'] },
      { id: 'source', kind: 'choice', title: 'Check your source', instruction: 'Which source supports this route for your team?', sourceId: 'learning-route', options: [
        { id: 'current-team', label: 'Current guide for Launch Enablement at Demo Campus.', correct: true, feedback: 'The source matches your team, location and current demo version.' },
        { id: 'old', label: 'An archived guide with a familiar title.', correct: false, feedback: 'A familiar title does not establish that the instructions are still applicable.' },
        { id: 'different-team', label: 'A newer guide written for a different team.', correct: false, feedback: 'Newer information can still be outside your team’s scope.' },
      ] },
    ],
  },
  {
    id: 'first-conversation', title: 'Your first difficult conversation', chapter: '06 / Your next decision', summary: 'Help a colleague move forward when work gets stuck.', minutes: 3, art: 'buddy', kind: 'dialogue', reward: 'A debrief of your decisions and their simulated consequences.',
    steps: conversationVariants[0],
  },
];

export const dialogueVariantCount = conversationVariants.length;

function shuffled<T>(items: T[], key: string): T[] {
  let seed = 2166136261;
  for (const character of key) seed = Math.imul(seed ^ character.charCodeAt(0), 16777619) >>> 0;
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    seed += 0x6d2b79f5;
    let value = Math.imul(seed ^ (seed >>> 15), seed | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    const position = Math.floor((((value ^ (value >>> 14)) >>> 0) / 4294967296) * (index + 1));
    [result[index], result[position]] = [result[position], result[index]];
  }
  return result;
}

function withShuffledOptions(mission: Mission, variant: number): Mission {
  return {
    ...mission,
    steps: mission.steps.map(step => {
      const key = `${mission.id}:${step.id}:${variant}`;
      if (step.kind === 'choice') return { ...step, options: shuffled(step.options, key) };
      if (step.kind === 'dialogue') return { ...step, options: shuffled(step.options, key) };
      return step;
    }),
  };
}

// The list and the detail lookup use the same deterministic order for attempt 0.
export const missions: Mission[] = missionCatalog.map(mission => withShuffledOptions(mission, 0));
export const missionIds = missions.map(mission => mission.id);

export function getMission(id: string, variant = 0): Mission {
  const mission = missionCatalog.find(item => item.id === id);
  if (!mission) throw new Error('Mission not found.');
  if (id !== 'first-conversation') return withShuffledOptions(mission, variant);
  const index = ((Math.trunc(variant) % conversationVariants.length) + conversationVariants.length) % conversationVariants.length;
  return withShuffledOptions({ ...mission, steps: conversationVariants[index] }, variant);
}

export function getContact(id: string): Contact {
  const contact = contacts.find(item => item.id === id);
  if (!contact) throw new Error('Contact not found.');
  return contact;
}

export function getSource(id: string): KnowledgeSource {
  const source = sources.find(item => item.id === id);
  if (!source) throw new Error('Source not found.');
  return source;
}

export function getProfile(id: string): Profile {
  const profile = profiles.find(item => item.id === id);
  if (!profile) throw new Error('Unknown demo profile. Use EMP-001.');
  return profile;
}

export function isMissionId(id: string): id is MissionId {
  return missions.some(mission => mission.id === id);
}
