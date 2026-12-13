import type { Project, Publication, Talk } from './content';
export type Activity = {
  kind: 'preprint' | 'publication' | 'project' | 'talk' | 'panel' | 'judge' | 'post';
  date: string;
  title: string;
  href: string | null;
};
type Sources = {
  projects: Project[];
  publications: Publication[];
  talks: Talk[];
  posts: { title: string; pubDate: Date; href: string }[];
};
function publicationDate({ year, type, url }: Publication) {
  // Modern arXiv IDs begin with the year and month of first submission.
  const match =
    type === 'preprint' && url?.match(/^https:\/\/arxiv\.org\/abs\/(\d{2})(0[1-9]|1[0-2])\./);
  return match && '20' + match[1] === String(year) ? year + '-' + match[2] : String(year);
}
export function recentActivity(
  { projects, publications, talks, posts }: Sources,
  now = new Date()
): Activity[] {
  const events: Activity[] = [];
  for (const paper of publications)
    events.push({
      kind: paper.type === 'preprint' ? 'preprint' : 'publication',
      title: paper.title,
      date: publicationDate(paper),
      href: paper.url,
    });
  for (const project of projects)
    events.push({
      kind: 'project',
      title: project.title,
      date: String(project.year),
      href: project.links[0]?.href ?? null,
    });
  for (const talk of talks)
    events.push({
      kind: talk.tags.includes('Panel') ? 'panel' : talk.tags.includes('Judge') ? 'judge' : 'talk',
      title: talk.title,
      date: talk.date.toISOString().slice(0, 10),
      href: talk.audienceUrl ?? talk.resources[0]?.href ?? null,
    });
  for (const post of posts)
    events.push({
      kind: 'post',
      title: post.title,
      date: post.pubDate.toISOString().slice(0, 10),
      href: post.href,
    });
  // ISO prefixes sort after more precise dates in the same year or month, without inventing days.
  const today = now.toISOString().slice(0, 10);
  return events
    .filter(event => event.date <= today)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3);
}
