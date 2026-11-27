import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BaseDropdownComponent } from './base-dropdown.component';

describe('BaseDropdownComponent', () => {
  let fixture: ComponentFixture<BaseDropdownComponent>;
  let component: BaseDropdownComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BaseDropdownComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BaseDropdownComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should be closed by default', () => {
    expect(component.isOpen()).toBe(false);
  });

  it('should open when toggle is called', () => {
    component.toggle();

    expect(component.isOpen()).toBe(true);
  });

  it('should close when toggle is called twice', () => {
    component.toggle();
    component.toggle();

    expect(component.isOpen()).toBe(false);
  });

  it('should emit openChange when opened', () => {
    let emittedValue: boolean | undefined;

    component.openChange.subscribe((value) => {
      emittedValue = value;
    });

    component.openMenu();

    expect(emittedValue).toBe(true);
  });

  it('should close when closeMenu is called', () => {
    component.openMenu();
    component.closeMenu();

    expect(component.isOpen()).toBe(false);
  });

  it('should close on outside click by default', () => {
    component.openMenu();
    component.onOutsideClick();

    expect(component.isOpen()).toBe(false);
  });

  it('should remain open when outside click is disabled', () => {
    fixture.componentRef.setInput('closeOnOutsideClick', false);

    component.openMenu();
    component.onOutsideClick();

    expect(component.isOpen()).toBe(true);
  });
});
