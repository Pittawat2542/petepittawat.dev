import projects from '@/content/projects/projects.json';
import publications from '@/content/publications/publications.json';
import talks from '@/content/talks/talks.json';

// Pin examples by identity so inserting a newer record does not change the comparison.
function required<T>(record: T | undefined, name: string): T {
  if (!record) throw new Error('Missing design library record for ' + name);
  return record;
}

export const project = required(
  projects.find(item => item.title === 'Typhoon-Si Med-Thinking 4B'),
  'ProjectCard'
);
export const paper = required(
  publications.find(item => item.url === 'https://arxiv.org/abs/2609.39846'),
  'PublicationCard'
);
const panel = required(
  talks.find(item => item.date === '2026-06-18'),
  'TalkCard'
);
if (panel.mode !== 'on-site') throw new Error('Expected an on-site talk');
export const talk = { ...panel, mode: panel.mode, date: new Date(panel.date) } as const;
