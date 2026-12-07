import type { DetailedHTMLProps, HTMLAttributes } from 'react';

type CustomElement<T = HTMLElement> = DetailedHTMLProps<HTMLAttributes<T>, T> & {
  [key: string]: unknown;
};

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'md-filled-button': CustomElement;
      'md-outlined-button': CustomElement;
      'md-text-button': CustomElement;
      'md-filled-tonal-button': CustomElement;
      'md-elevated-button': CustomElement;
      'md-icon-button': CustomElement;
      'md-filled-icon-button': CustomElement;
      'md-filled-tonal-icon-button': CustomElement;
      'md-outlined-icon-button': CustomElement;
      'md-outlined-text-field': CustomElement;
      'md-filled-text-field': CustomElement;
      'md-outlined-select': CustomElement;
      'md-filled-select': CustomElement;
      'md-select-option': CustomElement;
      'md-switch': CustomElement;
      'md-slider': CustomElement;
      'md-checkbox': CustomElement;
      'md-dialog': CustomElement;
      'md-divider': CustomElement;
      'md-circular-progress': CustomElement;
      'md-linear-progress': CustomElement;
      'md-filter-chip': CustomElement;
      'md-assist-chip': CustomElement;
      'md-suggestion-chip': CustomElement;
      'md-chip-set': CustomElement;
      'md-tabs': CustomElement;
      'md-primary-tab': CustomElement;
      'md-secondary-tab': CustomElement;
      'md-icon': CustomElement;
      'md-list': CustomElement;
      'md-list-item': CustomElement;
      'md-elevation': CustomElement;
      'md-ripple': CustomElement;
    }
  }
}

export {};
