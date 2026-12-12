import './button.css';
import { isValidElement, type ComponentProps, type ReactNode } from 'react';
import { Download, ExternalLink } from 'lucide-react';
import { Slot } from '@radix-ui/react-slot';
import { buttonVariants } from './buttonVariants';
import type { VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

type LinkProps = ComponentProps<'a'> & {
  href: string;
  autoIcon?: boolean;
  asChild?: never;
};

export type ButtonProps = VariantProps<typeof buttonVariants> &
  (LinkProps | (ComponentProps<'button'> & { href?: never; asChild?: boolean }));

function linkIcon({ href, download, target }: LinkProps) {
  if (
    download === true ||
    typeof download === 'string' ||
    /\.(pdf|zip|dmg|pkg|exe|apk|ipa|csv|xlsx?)(?:[?#]|$)/i.test(href)
  ) {
    return 'download';
  }
  if (target === '_blank' || /^(https?:)?\/\//i.test(href)) return 'external';
  return undefined;
}

export function Button({
  className,
  variant = 'default',
  size = 'default',
  ...props
}: ButtonProps) {
  // CSS :only-child ignores text nodes. Check the content before testing for a sole SVG.
  const content =
    props.asChild && isValidElement<{ children?: ReactNode }>(props.children)
      ? props.children.props.children
      : props.children;
  const shared = {
    'data-single-child': content == null || isValidElement(content) || undefined,
    'data-slot': 'button',
    'data-variant': variant,
    'data-size': size,
    className: cn(buttonVariants({ variant, size, className })),
  };

  if (props.href !== undefined) {
    const { autoIcon = true, children, ...link } = props;
    const icon = autoIcon ? linkIcon(props) : undefined;
    return (
      <a {...shared} {...link}>
        {icon === 'download' && <Download aria-hidden="true" className="size-4" />}
        {children}
        {icon === 'external' && <ExternalLink aria-hidden="true" className="size-4" />}
      </a>
    );
  }

  const { asChild, ...button } = props;
  const Comp = asChild ? Slot : 'button';
  return <Comp {...shared} {...button} />;
}

export { buttonVariants };
