import React from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize    = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:  ButtonVariant;
  size?:     ButtonSize;
  loading?:  boolean;
  iconOnly?: boolean;
  as?:       'button' | 'a';
  href?:     string;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant  = 'secondary',
      size     = 'md',
      loading  = false,
      iconOnly = false,
      disabled,
      className = '',
      children,
      as: Tag = 'button',
      ...rest
    },
    ref
  ) => {
    const cls = [
      'ds-btn',
      `ds-btn--${variant}`,
      size !== 'md' ? `ds-btn--${size}` : '',
      iconOnly       ? 'ds-btn--icon'     : '',
      loading        ? 'ds-btn--loading'  : '',
      disabled       ? 'ds-btn--disabled' : '',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <button
        ref={ref}
        className={cls}
        disabled={disabled || loading}
        aria-disabled={disabled || loading}
        {...(rest as React.ButtonHTMLAttributes<HTMLButtonElement>)}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
