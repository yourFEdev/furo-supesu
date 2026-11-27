import { Component, input, output, signal } from '@angular/core';

@Component({
  selector: 'app-base-dropdown',
  standalone: true,
  templateUrl: './base-dropdown.component.html',
})
export class BaseDropdownComponent {
  closeOnSelect = input(true);
  closeOnOutsideClick = input(true);

  openChange = output<boolean>();

  isOpen = signal(false);

  toggle(): void {
    this.setOpen(!this.isOpen());
  }

  openMenu(): void {
    this.setOpen(true);
  }

  closeMenu(): void {
    this.setOpen(false);
  }

  onOutsideClick(): void {
    if (this.closeOnOutsideClick()) {
      this.closeMenu();
    }
  }

  onSelect(): void {
    if (this.closeOnSelect()) {
      this.closeMenu();
    }
  }

  private setOpen(value: boolean): void {
    this.isOpen.set(value);
    this.openChange.emit(value);
  }
}
