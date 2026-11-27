import { Component, input } from '@angular/core';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';

export type ButtonSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'app-base-button',
  standalone: true,
  templateUrl: './base-button.component.html',
})
export class BaseButtonComponent {
  variant = input<ButtonVariant>('primary');
  size = input<ButtonSize>('md');

  type = input<'button' | 'submit' | 'reset'>('button');

  disabled = input(false);
  loading = input(false);
  fullWidth = input(false);

  get buttonClasses(): string {
    const base =
      'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50';

    const sizes: Record<ButtonSize, string> = {
      sm: 'h-8 px-3 text-xs',
      md: 'h-10 px-4 text-sm',
      lg: 'h-12 px-6 text-base',
    };

    const variants: Record<ButtonVariant, string> = {
      primary: 'bg-indigo-600 text-white hover:bg-indigo-700 active:bg-indigo-800',

      secondary:
        'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700',

      outline:
        'border border-slate-300 bg-transparent text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800',

      danger: 'bg-red-600 text-white hover:bg-red-700 active:bg-red-800',

      ghost:
        'bg-transparent text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800',
    };

    return [base, sizes[this.size()], variants[this.variant()], this.fullWidth() ? 'w-full' : '']
      .filter(Boolean)
      .join(' ');
  }
}
