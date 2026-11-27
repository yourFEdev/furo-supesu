import { Component, input } from '@angular/core';

export type SkeletonVariant = 'text' | 'circle' | 'rect';

@Component({
  selector: 'app-base-skeleton',
  standalone: true,
  templateUrl: './base-skeleton.component.html',
})
export class BaseSkeletonComponent {
  variant = input<SkeletonVariant>('text');

  width = input('100%');
  height = input('1rem');

  animate = input(true);

  get skeletonClasses(): string {
    const variants: Record<SkeletonVariant, string> = {
      text: 'rounded-md',
      circle: 'rounded-full',
      rect: 'rounded-xl',
    };

    return [
      'block bg-slate-200 dark:bg-slate-800',
      variants[this.variant()],
      this.animate() ? 'animate-pulse' : '',
    ]
      .filter(Boolean)
      .join(' ');
  }
}
