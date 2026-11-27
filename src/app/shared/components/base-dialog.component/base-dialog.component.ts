import { Component, input, output } from '@angular/core';

export type DialogSize = 'sm' | 'md' | 'lg' | 'xl';

@Component({
  selector: 'app-base-dialog',
  standalone: true,
  templateUrl: './base-dialog.component.html',
})
export class BaseDialogComponent {
  open = input(false);

  title = input('');
  description = input('');

  size = input<DialogSize>('md');

  showCloseButton = input(true);
  closeOnBackdrop = input(true);

  closeRequested = output<void>();

  get dialogClasses(): string {
    const sizes: Record<DialogSize, string> = {
      sm: 'max-w-sm',
      md: 'max-w-lg',
      lg: 'max-w-2xl',
      xl: 'max-w-4xl',
    };

    return [
      'relative w-full rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900',
      sizes[this.size()],
    ].join(' ');
  }

  requestClose(): void {
    this.closeRequested.emit();
  }

  onBackdropClick(event: MouseEvent): void {
    if (this.closeOnBackdrop() && event.target === event.currentTarget) {
      this.requestClose();
    }
  }
}
