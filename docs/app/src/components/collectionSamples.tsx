import { renderToStaticMarkup } from 'react-dom/server';
import ProjectCard from '../../../../src/components/ui/cards/ProjectCard';
import TalkCard from '../../../../src/components/ui/cards/TalkCard';
import PublicationCard from '../../../../src/components/ui/publication/PublicationCard';
import { Tag } from '../../../../src/components/ui/core/Tag';
import projects from '../../../../src/content/projects/projects.json';
import publications from '../../../../src/content/publications/publications.json';
import talks from '../../../../src/content/talks/talks.json';

// Use static markup just like the listing pages. This also preserves native template contents.
export function collectionSamples(id: string, sample: string) {
  if (id === 'Tag') {
    return sample.replace(
      '<!--topics-->',
      renderToStaticMarkup(
        <>
          {['AI', 'Flutter', 'Medical', 'Web', 'Open Source'].map(tag => (
            <Tag tag={tag} key={tag} />
          ))}
        </>
      )
    );
  }
  // Pin the records to the same artwork published by the docs asset route.
  const project = projects.find(item => item.title === 'Typhoon-Si Med-Thinking 4B');
  const talk = talks.find(item => item.date === '2026-06-18');
  const paper = publications.find(item => item.url === 'https://arxiv.org/abs/2609.39846');
  if (!project || talk?.mode !== 'on-site' || !paper)
    throw new Error('Missing collection card sample');
  const cards = {
    ProjectCard: <ProjectCard item={project} />,
    TalkCard: <TalkCard item={{ ...talk, mode: talk.mode, date: new Date(talk.date) }} />,
    PublicationCard: <PublicationCard item={paper} />,
  };
  const examples = Object.entries(cards).filter(([key]) => id === 'CollectionCard' || id === key);
  if (!examples.length) return sample;
  return JSON.stringify({
    before: sample.slice(0, sample.indexOf('<div class="stage new"')),
    cards: Object.fromEntries(
      examples.map(([name, card]) => [
        name.replace('Card', ''),
        renderToStaticMarkup(card).replaceAll('/visual/cards/', '/assets/public/visual/cards/'),
      ])
    ),
  });
}
