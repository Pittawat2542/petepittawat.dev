import * as Menu from '@radix-ui/react-dropdown-menu';
import { SelectIndicator } from '../forms/select';
import { ChevronRight } from 'lucide-react';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export const DropdownMenu = Menu.Root;
export const DropdownMenuTrigger = Menu.Trigger;
export const DropdownMenuGroup = Menu.Group;
export const DropdownMenuPortal = Menu.Portal;
export const DropdownMenuSub = Menu.Sub;
export const DropdownMenuRadioGroup = Menu.RadioGroup;

const panel =
  'glass-card glass-menu-panel shape-squircle text-popover-foreground z-50 overflow-x-hidden overflow-y-auto border border-white/10 p-1 shadow-xl';
const panelSize = {
  maxHeight: 'min(60vh, var(--radix-popper-available-height))',
  maxWidth: 'min(32rem, var(--radix-popper-available-width))',
};
const item =
  'glass-menu-item shape-squircle-sm relative flex cursor-pointer items-center px-2 py-2 text-sm text-[color:var(--white,#FFFFFF)]/80 outline-none select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50';
type Inset = { inset?: boolean };

export function DropdownMenuContent({
  className,
  style,
  sideOffset = 4,
  align = 'start',
  ...props
}: ComponentProps<typeof Menu.Content>) {
  return (
    <Menu.Portal>
      <Menu.Content
        sideOffset={sideOffset}
        align={align}
        collisionPadding={8}
        className={cn(panel, 'w-auto min-w-[10rem]', className)}
        style={{ ...panelSize, ...style }}
        {...props}
      />
    </Menu.Portal>
  );
}

export function DropdownMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: ComponentProps<typeof Menu.SubTrigger> & Inset) {
  return (
    <Menu.SubTrigger
      className={cn(
        item,
        'group data-[state=open]:bg-[var(--surface-selected)]',
        inset && 'pl-8',
        className
      )}
      {...props}
    >
      {children}
      <ChevronRight
        className="ml-auto h-4 w-4 transition-transform motion-safe:group-hover:translate-x-0.5"
        aria-hidden="true"
      />
    </Menu.SubTrigger>
  );
}

export function DropdownMenuSubContent({
  className,
  style,
  ...props
}: ComponentProps<typeof Menu.SubContent>) {
  return (
    <Menu.Portal>
      <Menu.SubContent
        sideOffset={4}
        alignOffset={-4}
        collisionPadding={8}
        className={cn(panel, 'min-w-[8rem]', className)}
        style={{ ...panelSize, ...style }}
        {...props}
      />
    </Menu.Portal>
  );
}

export function DropdownMenuItem({
  className,
  inset,
  ...props
}: ComponentProps<typeof Menu.Item> & Inset) {
  return <Menu.Item className={cn(item, inset && 'pl-8', className)} {...props} />;
}

function ItemIndicator() {
  return (
    <Menu.ItemIndicator className="absolute left-2">
      <SelectIndicator />
    </Menu.ItemIndicator>
  );
}

export function DropdownMenuCheckboxItem({
  className,
  children,
  ...props
}: ComponentProps<typeof Menu.CheckboxItem>) {
  return (
    <Menu.CheckboxItem className={cn(item, 'pl-8', className)} {...props}>
      <ItemIndicator />
      {children}
    </Menu.CheckboxItem>
  );
}

export function DropdownMenuRadioItem({
  className,
  children,
  ...props
}: ComponentProps<typeof Menu.RadioItem>) {
  return (
    <Menu.RadioItem className={cn(item, 'w-full pl-8', className)} {...props}>
      <ItemIndicator />
      {children}
    </Menu.RadioItem>
  );
}

export function DropdownMenuLabel({
  className,
  inset,
  ...props
}: ComponentProps<typeof Menu.Label> & Inset) {
  return (
    <Menu.Label
      className={cn('px-2 py-2 text-sm font-semibold', inset && 'pl-8', className)}
      {...props}
    />
  );
}

export function DropdownMenuSeparator({
  className,
  ...props
}: ComponentProps<typeof Menu.Separator>) {
  return <Menu.Separator className={cn('bg-border mx-1 my-1 h-px', className)} {...props} />;
}

export function DropdownMenuShortcut({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span className={cn('ml-auto text-xs tracking-widest opacity-60', className)} {...props} />
  );
}
