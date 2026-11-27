import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-base-empty-state',
  standalone: true,
  templateUrl: './base-empty-state.component.html',
})
export class BaseEmptyStateComponent {
  title = input('No data found');

  description = input('There is nothing to display here yet.');

  actionLabel = input('');

  actionClick = output<void>();

  onActionClick(): void {
    this.actionClick.emit();
  }
}
