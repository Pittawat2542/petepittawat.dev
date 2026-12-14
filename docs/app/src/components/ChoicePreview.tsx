import { useId, useState } from 'react';
import {
  Archive,
  BookOpen,
  Camera,
  Code,
  Palette,
  PenLine,
  ArrowDownAZ,
  ListOrdered,
} from 'lucide-react';
import { Label } from '../../../../src/components/ui/forms/label';
import {
  Combobox,
  Select,
  SelectItem,
  SelectItemGroup,
} from '../../../../src/components/ui/forms/select';

export function ChoicePreview({
  name,
  variant,
  state = 'Rest',
  old = false,
}: {
  name: string;
  variant: string;
  state?: string | undefined;
  old?: boolean | undefined;
}) {
  const id = useId();
  const required = variant === 'Required';
  const disabled = state === 'Disabled';
  const multiple = variant === 'Multiple';
  const topic = multiple || name === 'Combobox';
  const Control = name === 'Combobox' ? Combobox : Select;
  const filled = state === 'Filled' || disabled;
  const title = topic ? 'Topics' : 'Sort by';
  const choices = topic
    ? topics.map(({ name, icon: Icon, description, disabled }) => (
        <SelectItem
          key={name}
          value={name}
          icon={<Icon />}
          description={description}
          disabled={disabled}
        >
          {name}
        </SelectItem>
      ))
    : [
        <SelectItem key="name" value="name" icon={<ArrowDownAZ />} description="Alphabetical order">
          Name
        </SelectItem>,
        <SelectItem
          key="count"
          value="count"
          icon={<ListOrdered />}
          description="Highest count first"
        >
          Most posts
        </SelectItem>,
      ];
  return (
    <div className="demo-field">
      <Label htmlFor={id} required={required}>
        {title}
      </Label>
      {old ? (
        topic ? (
          <input id={id} type="search" placeholder="Search topics" />
        ) : (
          <select id={id}>
            <option>Name</option>
            <option>Most posts</option>
          </select>
        )
      ) : (
        <Control
          id={id}
          name={topic ? 'topics' : 'sort'}
          wrapperClassName="field"
          disabled={disabled}
          required={required}
          placeholder={
            name === 'Combobox' ? 'Search topics' : multiple ? 'Choose topics' : 'Choose an order'
          }
          {...(multiple
            ? { multiple: true as const, defaultValue: filled ? ['Design', 'Writing'] : [] }
            : {
                multiple: false as const,
                defaultValue: topic
                  ? filled
                    ? 'Design'
                    : ''
                  : filled
                    ? 'count'
                    : required
                      ? ''
                      : 'name',
              })}
        >
          {choices}
        </Control>
      )}
    </div>
  );
}
const topics = [
  { name: 'Design', icon: Palette, description: 'Interfaces and interaction' },
  { name: 'Research', icon: BookOpen, description: 'Papers and experiments', example: 'hover' },
  { name: 'Writing', icon: PenLine, description: 'Essays and notes', example: 'focus' },
  { name: 'Web development', icon: Code, description: 'Frontend engineering' },
  { name: 'Photography', icon: Camera, description: 'Cameras and editing' },
  { name: 'Archived', icon: Archive, description: 'No longer available', disabled: true },
];

export function SelectItemStates() {
  const [revision, reset] = useState(0);
  return (
    <section className="item-states" id="select-item-states" aria-label="SelectItem states">
      <div className="item-heading">
        <h3>SelectItem states</h3>
        <button
          onClick={() => {
            reset(revision + 1);
          }}
        >
          Reset items
        </button>
      </div>
      <div className="item-lists" key={revision}>
        <TopicList multiple={false} />
        <TopicList multiple />
      </div>
      <p>
        Research shows hover and Writing shows keyboard focus until you try the list. Archived is
        disabled.
      </p>
    </section>
  );
}

function TopicList({ multiple }: { multiple: boolean }) {
  const id = useId();
  const [preview, setPreview] = useState(true);
  return (
    <div>
      <span id={id + '-title'}>{multiple ? 'Multiple selections' : 'Single selection'}</span>
      <Select
        id={id}
        inline
        aria-label={multiple ? 'Multiple selections' : 'Single selection'}
        {...(multiple
          ? { multiple: true as const, defaultValue: ['Design', 'Web development', 'Photography'] }
          : { multiple: false as const, defaultValue: 'Design' })}
        onFocus={() => {
          setPreview(false);
        }}
        onPointerEnter={() => {
          setPreview(false);
        }}
      >
        {topics.map(({ name, example, disabled, icon: Icon, description }) => (
          <SelectItem
            key={name}
            value={name}
            icon={<Icon />}
            description={description}
            disabled={disabled}
            data-example={preview ? example : undefined}
          >
            {name}
          </SelectItem>
        ))}
      </Select>
    </div>
  );
}

export function SelectGroupExamples() {
  const uid = useId();
  const design = (
    <>
      <SelectItem value="interfaces" icon={<Palette />}>
        Interfaces
      </SelectItem>
      <SelectItem value="photography" icon={<Camera />}>
        Photography
      </SelectItem>
    </>
  );
  const engineering = (
    <>
      <SelectItem value="web" icon={<Code />}>
        Web development
      </SelectItem>
      <SelectItem value="research" icon={<BookOpen />}>
        Research
      </SelectItem>
    </>
  );
  const groups = (
    <>
      <SelectItemGroup label="Creative">{design}</SelectItemGroup>
      <SelectItemGroup label="Engineering">{engineering}</SelectItemGroup>
      <SelectItemGroup label="Archive" disabled>
        <SelectItem value="legacy" icon={<Archive />}>
          Legacy projects
        </SelectItem>
      </SelectItemGroup>
    </>
  );
  return (
    <section className="item-states" id="select-groups" aria-label="Groups and submenus">
      <div className="item-heading">
        <h3>Groups and submenus</h3>
      </div>
      <div className="item-lists">
        <div>
          <Label htmlFor={uid + '-group'}>Grouped choices</Label>
          <Select id={uid + '-group'} name="topic" defaultValue="interfaces">
            {groups}
          </Select>
        </div>
        <div>
          <Label htmlFor={uid + '-search'}>Search groups</Label>
          <Combobox id={uid + '-search'} name="topics" multiple placeholder="Search topics">
            {groups}
          </Combobox>
        </div>
        <div>
          <Label htmlFor={uid + '-nested'}>Submenu</Label>
          <Select id={uid + '-nested'} name="category" placeholder="Choose a topic">
            <Select label="Creative" icon={<Palette />}>
              {design}
            </Select>
            <Select label="Engineering" icon={<Code />}>
              {engineering}
            </Select>
            <SelectItem value="writing" icon={<PenLine />}>
              Writing
            </SelectItem>
          </Select>
        </div>
      </div>
      <p>
        Search for “Creative” to see the whole group. Hover over a category or press → to open its
        submenu. Press ← or Escape to go back, and Enter to select a topic. On narrow screens, tap a
        category and use Back to return.
      </p>
    </section>
  );
}
