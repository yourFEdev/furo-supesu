import { Component, input } from '@angular/core';

export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

export type CardVariant = 'default' | 'outlined' | 'elevated';

@Component({
  selector: 'app-base-card',
  standalone: true,
  templateUrl: './base-card.component.html',
})
export class BaseCardComponent {
  padding = input<CardPadding>('md');
  variant = input<CardVariant>('default');

  hoverable = input(false);
  clickable = input(false);
  fullWidth = input(true);

  get cardClasses(): string {
    const base = 'rounded-xl transition-all duration-200';

    const paddings: Record<CardPadding, string> = {
      none: 'p-0',
      sm: 'p-3',
      md: 'p-4',
      lg: 'p-6',
    };

    const variants: Record<CardVariant, string> = {
      default: 'border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900',
      outlined: 'border border-slate-300 bg-transparent dark:border-slate-700',
      elevated:
        'border border-slate-100 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:shadow-none',
    };

    const interactions = [
      this.hoverable()
        ? 'hover:border-indigo-300 hover:shadow-md dark:hover:border-indigo-500/40'
        : '',
      this.clickable()
        ? 'cursor-pointer active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500'
        : '',
    ];

    return [
      base,
      paddings[this.padding()],
      variants[this.variant()],
      ...interactions,
      this.fullWidth() ? 'w-full' : '',
    ]
      .filter(Boolean)
      .join(' ');
  }
}
