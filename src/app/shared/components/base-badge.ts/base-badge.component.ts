import { Component, input } from '@angular/core';

export type BadgeVariant = 'success' | 'info' | 'warning' | 'danger' | 'neutral';

export type BadgeSize = 'sm' | 'md';

@Component({
  selector: 'app-base-badge',
  standalone: true,
  templateUrl: './base-badge.component.html',
})
export class BaseBadgeComponent {
  variant = input<BadgeVariant>('neutral');
  size = input<BadgeSize>('sm');
  dot = input(false);

  get badgeClasses(): string {
    const base = 'inline-flex items-center gap-1.5 rounded-full font-medium whitespace-nowrap';

    const sizes: Record<BadgeSize, string> = {
      sm: 'px-2 py-0.5 text-xs',
      md: 'px-2.5 py-1 text-sm',
    };

    const variants: Record<BadgeVariant, string> = {
      success: 'bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400',

      info: 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400',

      warning: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400',

      danger: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400',

      neutral: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    };

    return [base, sizes[this.size()], variants[this.variant()]].join(' ');
  }

  get dotClasses(): string {
    const colors: Record<BadgeVariant, string> = {
      success: 'bg-green-500',
      info: 'bg-blue-500',
      warning: 'bg-amber-500',
      danger: 'bg-red-500',
      neutral: 'bg-slate-500',
    };

    return `h-1.5 w-1.5 rounded-full ${colors[this.variant()]}`;
  }
}
