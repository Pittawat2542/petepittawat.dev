import '@/styles/components/dialog-surface.css';
import { X } from 'lucide-react';
import { memo, type CSSProperties, type FC, type ReactNode } from 'react';

export interface CardDetailsTemplateSection {
  readonly title: string;
  readonly content: ReactNode;
}

interface CardDetailsTemplateProps {
  readonly accent: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly description?: string;
  readonly sections: readonly CardDetailsTemplateSection[];
}

const CardDetailsTemplateComponent: FC<CardDetailsTemplateProps> = ({
  accent,
  eyebrow,
  title,
  description,
  sections,
}) => (
  <template data-details-template>
    <div
      className="dialog-surface card-details-modal relative flex max-h-[86vh] flex-col"
      style={{ '--card-accent': accent } as CSSProperties}
    >
      <header className="relative z-10 flex items-start justify-between gap-4 border-b border-white/10 px-5 py-5 sm:px-6">
        <div className="min-w-0">
          <span className="media-card__label">{eyebrow}</span>
          <h3 className="type-card-title mt-2 leading-[1.05] font-semibold tracking-[-0.035em] text-white">
            {title}
          </h3>
        </div>
        <button
          type="button"
          data-close-details
          className="dialog-close"
          aria-label="Close details"
          title="Close"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </header>

      <div className="relative z-10 grid gap-5 overflow-y-auto px-5 py-5 sm:px-6">
        {description && <p className="max-w-[65ch] text-base text-white/90">{description}</p>}
        {sections.map(section => (
          <section key={section.title} className="grid gap-3">
            <h4 className="media-card__label">{section.title}</h4>
            {section.content}
          </section>
        ))}
      </div>
    </div>
  </template>
);

export const CardDetailsTemplate = memo(CardDetailsTemplateComponent);
CardDetailsTemplate.displayName = 'CardDetailsTemplate';
export default CardDetailsTemplate;
