import { Component, computed, input, signal } from '@angular/core';

export type AvatarSize = 'sm' | 'md' | 'lg' | 'xl';

@Component({
  selector: 'app-base-avatar',
  standalone: true,
  templateUrl: './base-avatar.component.html',
})
export class BaseAvatarComponent {
  src = input<string | null>(null);
  name = input<string>('');
  alt = input<string>('User avatar');
  size = input<AvatarSize>('md');

  imageFailed = signal(false);

  imageSrc = computed(() => {
    return this.src() && !this.imageFailed() ? this.src() : null;
  });

  initials = computed(() => {
    const name = this.name().trim();

    if (!name) return '?';

    return name
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word.charAt(0).toUpperCase())
      .join('');
  });

  get avatarClasses(): string {
    const base =
      'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-indigo-100 font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300';

    const sizes: Record<AvatarSize, string> = {
      sm: 'h-8 w-8 text-xs',
      md: 'h-10 w-10 text-sm',
      lg: 'h-12 w-12 text-base',
      xl: 'h-16 w-16 text-lg',
    };

    return `${base} ${sizes[this.size()]}`;
  }

  onImageError(): void {
    this.imageFailed.set(true);
  }
}
