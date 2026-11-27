import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BaseAvatarComponent } from './base-avatar.component';

describe('BaseAvatarComponent', () => {
  let component: BaseAvatarComponent;
  let fixture: ComponentFixture<BaseAvatarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BaseAvatarComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BaseAvatarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should generate initials from full name', () => {
    fixture.componentRef.setInput('name', 'John Doe');
    fixture.detectChanges();

    expect(component.initials()).toBe('JD');
  });

  it('should generate single initial', () => {
    fixture.componentRef.setInput('name', 'John');
    fixture.detectChanges();

    expect(component.initials()).toBe('J');
  });

  it('should return question mark when name is empty', () => {
    expect(component.initials()).toBe('?');
  });

  it('should fallback when image fails', () => {
    component.onImageError();

    expect(component.imageFailed()).toBe(true);
    expect(component.imageSrc()).toBeNull();
  });

  it('should apply large size', () => {
    fixture.componentRef.setInput('size', 'lg');
    fixture.detectChanges();

    expect(component.avatarClasses).toContain('h-12 w-12');
  });

  it('should display image when src is provided', () => {
    fixture.componentRef.setInput('src', 'https://example.com/avatar.png');
    fixture.detectChanges();

    const img = fixture.nativeElement.querySelector('img');

    expect(img).not.toBeNull();
  });
});
