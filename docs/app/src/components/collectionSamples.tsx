import { renderToStaticMarkup } from 'react-dom/server';
import ProjectCard from '../../../../src/components/ui/cards/ProjectCard';
import TalkCard from '../../../../src/components/ui/cards/TalkCard';
import PublicationCard from '../../../../src/components/ui/publication/PublicationCard';
import { Tag } from '../../../../src/components/ui/core/Tag';
import { project, paper, talk } from './records';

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
  const cards = {
    ProjectCard: <ProjectCard item={project} />,
    TalkCard: <TalkCard item={talk} />,
    PublicationCard: <PublicationCard item={paper} />,
  };
  const examples = Object.entries(cards).filter(([key]) => id === 'CollectionCard' || id === key);
  if (!examples.length) return sample;
  return JSON.stringify({
    before: sample,
    cards: Object.fromEntries(
      examples.map(([name, card]) => [name.replace('Card', ''), renderToStaticMarkup(card)])
    ),
  });
}
