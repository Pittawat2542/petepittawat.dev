import type { MouseEvent } from 'react';
export function focusField(event: MouseEvent<HTMLDivElement>) {
  if (event.target !== event.currentTarget) return;
  const field = event.currentTarget.querySelector<HTMLInputElement | HTMLTextAreaElement>(
    'input, textarea'
  );
  if (field && !field.disabled && !field.readOnly) field.focus({ preventScroll: true });
}
