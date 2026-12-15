import { BriefcaseBusiness, CalendarDays, Tag, Users } from 'lucide-react';
import { toProjectCardVisualInput } from '@/lib/card-visual';
import type { Project } from '@/lib/content';
import CollectionCard from './CollectionCard';

export function ProjectCard({ item, featured = false }: { item: Project; featured?: boolean }) {
  const sections = [];
  if (item.role) sections.push({ title: 'Role', icon: BriefcaseBusiness, content: item.role });
  if (item.collaborators)
    sections.push({ title: 'Collaborators', icon: Users, content: item.collaborators });

  return (
    <CollectionCard
      kind="Project"
      visual={toProjectCardVisualInput(item)}
      featured={featured}
      metadata={
        <>
          <span>
            <CalendarDays size={15} aria-hidden="true" />
            {item.year}
          </span>
          {item.type && (
            <span className="capitalize">
              <Tag size={15} aria-hidden="true" />
              {item.type}
            </span>
          )}
        </>
      }
      summary={item.summary}
      resources={item.links}
      sections={sections}
    />
  );
}

export default ProjectCard;
