import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { of, throwError } from 'rxjs';
import { vi, describe, it, expect, beforeEach } from 'vitest';

import { ProjectFormComponent } from './project-form';
import { ProjectService } from '../../../core/services/project.service';
import { Project } from '../../../core/models/project.model';

describe('ProjectFormComponent', () => {
  let serviceMock: {
    getProjectById: ReturnType<typeof vi.fn>;
    createProject: ReturnType<typeof vi.fn>;
    updateProject: ReturnType<typeof vi.fn>;
  };

  let snackBarMock: {
    open: ReturnType<typeof vi.fn>;
  };

  let routeId: string | null = null;
  let router: Router;

  const mockProject: Project = {
    id: 'project-1',
    name: 'Website Redesign',
    description: 'Redesign company website',
    status: 'active',
    ownerId: 'user-1',
    createdAt: '2026-11-26T04:01:02.045Z',
    updatedAt: '2026-11-26T04:01:02.045Z',
  };

  beforeEach(async () => {
    routeId = null;

    serviceMock = {
      getProjectById: vi.fn(),
      createProject: vi.fn(),
      updateProject: vi.fn(),
    };

    snackBarMock = {
      open: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [ProjectFormComponent, RouterTestingModule],
      providers: [
        {
          provide: ProjectService,
          useValue: serviceMock,
        },
        {
          provide: MatSnackBar,
          useValue: snackBarMock,
        },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: {
                get: vi.fn(() => routeId),
              },
            },
          },
        },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
  });

  function createComponent() {
    return TestBed.createComponent(ProjectFormComponent);
  }

  function fillValidForm(fixture: ReturnType<typeof createComponent>) {
    fixture.componentInstance.projectForm.setValue({
      name: 'Website Redesign',
      description: 'Redesign company website',
      status: 'active',
    });
  }

  it('should create component', () => {
    const fixture = createComponent();
    fixture.detectChanges();

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should initialize in create mode when there is no project ID', () => {
    const fixture = createComponent();
    fixture.detectChanges();

    expect(fixture.componentInstance.isEditMode()).toBe(false);
    expect(fixture.componentInstance.projectId()).toBeNull();
    expect(serviceMock.getProjectById).not.toHaveBeenCalled();
  });

  it('should initialize in edit mode when project ID exists', () => {
    routeId = 'project-1';
    serviceMock.getProjectById.mockReturnValue(of(mockProject));

    const fixture = createComponent();
    fixture.detectChanges();

    expect(fixture.componentInstance.isEditMode()).toBe(true);
    expect(fixture.componentInstance.projectId()).toBe('project-1');
    expect(serviceMock.getProjectById).toHaveBeenCalledWith('project-1');
  });

  it('should load project data into the form in edit mode', () => {
    routeId = 'project-1';
    serviceMock.getProjectById.mockReturnValue(of(mockProject));

    const fixture = createComponent();
    fixture.detectChanges();

    expect(fixture.componentInstance.projectForm.getRawValue()).toEqual({
      name: 'Website Redesign',
      description: 'Redesign company website',
      status: 'active',
    });
  });

  it('should handle project detail loading error', () => {
    routeId = 'project-1';

    serviceMock.getProjectById.mockReturnValue(
      throwError(() => ({
        error: {
          error: {
            message: 'Project not found',
          },
        },
      })),
    );

    const fixture = createComponent();
    fixture.detectChanges();

    expect(fixture.componentInstance.errorMessage()).toBe('Project not found');
    expect(fixture.componentInstance.isLoading()).toBe(false);
  });

  it('should validate required project name', () => {
    const fixture = createComponent();
    fixture.detectChanges();

    const nameControl = fixture.componentInstance.nameControl;

    nameControl.setValue('');
    nameControl.markAsTouched();

    expect(nameControl.hasError('required')).toBe(true);
    expect(fixture.componentInstance.projectForm.invalid).toBe(true);
  });

  it('should validate project name maximum length', () => {
    const fixture = createComponent();
    fixture.detectChanges();

    const nameControl = fixture.componentInstance.nameControl;

    nameControl.setValue('A'.repeat(101));

    expect(nameControl.hasError('maxlength')).toBe(true);
  });

  it('should validate description maximum length', () => {
    const fixture = createComponent();
    fixture.detectChanges();

    const descriptionControl = fixture.componentInstance.descriptionControl;

    descriptionControl.setValue('A'.repeat(501));

    expect(descriptionControl.hasError('maxlength')).toBe(true);
  });

  it('should create project successfully', () => {
    serviceMock.createProject.mockReturnValue(of(mockProject));

    const fixture = createComponent();
    fixture.detectChanges();

    fillValidForm(fixture);
    fixture.componentInstance.onSubmit();

    expect(serviceMock.createProject).toHaveBeenCalledWith({
      name: 'Website Redesign',
      description: 'Redesign company website',
      status: 'active',
    });

    expect(serviceMock.updateProject).not.toHaveBeenCalled();

    expect(snackBarMock.open).toHaveBeenCalledWith(
      'Project created successfully!',
      'Close',
      expect.objectContaining({
        duration: 3000,
      }),
    );
  });

  it('should update project successfully', () => {
    routeId = 'project-1';
    serviceMock.getProjectById.mockReturnValue(of(mockProject));
    serviceMock.updateProject.mockReturnValue(of(mockProject));

    const fixture = createComponent();
    fixture.detectChanges();

    fillValidForm(fixture);
    fixture.componentInstance.onSubmit();

    expect(serviceMock.updateProject).toHaveBeenCalledWith('project-1', {
      name: 'Website Redesign',
      description: 'Redesign company website',
      status: 'active',
    });

    expect(serviceMock.createProject).not.toHaveBeenCalled();

    expect(snackBarMock.open).toHaveBeenCalledWith(
      'Project updated successfully!',
      'Close',
      expect.objectContaining({
        duration: 3000,
      }),
    );
  });

  it('should not submit invalid form', () => {
    serviceMock.createProject.mockReturnValue(of(mockProject));

    const fixture = createComponent();
    fixture.detectChanges();

    fixture.componentInstance.onSubmit();

    expect(serviceMock.createProject).not.toHaveBeenCalled();
    expect(fixture.componentInstance.projectForm.touched).toBe(true);
  });

  it('should handle create project error', () => {
    serviceMock.createProject.mockReturnValue(
      throwError(() => ({
        error: {
          error: {
            message: 'Unable to create project',
          },
        },
      })),
    );

    const fixture = createComponent();
    fixture.detectChanges();

    fillValidForm(fixture);
    fixture.componentInstance.onSubmit();

    expect(fixture.componentInstance.errorMessage()).toBe('Unable to create project');
    expect(fixture.componentInstance.isSubmitting()).toBe(false);
  });

  it('should handle update project error', () => {
    routeId = 'project-1';
    serviceMock.getProjectById.mockReturnValue(of(mockProject));

    serviceMock.updateProject.mockReturnValue(
      throwError(() => ({
        error: {
          error: {
            message: 'Unable to update project',
          },
        },
      })),
    );

    const fixture = createComponent();
    fixture.detectChanges();

    fillValidForm(fixture);
    fixture.componentInstance.onSubmit();

    expect(fixture.componentInstance.errorMessage()).toBe('Unable to update project');
    expect(fixture.componentInstance.isSubmitting()).toBe(false);
  });

  it('should navigate to projects after successful create', () => {
    const navigateSpy = vi.spyOn(router, 'navigate');

    serviceMock.createProject.mockReturnValue(of(mockProject));

    const fixture = createComponent();
    fixture.detectChanges();

    fillValidForm(fixture);
    fixture.componentInstance.onSubmit();

    expect(navigateSpy).toHaveBeenCalledWith(['/projects']);
  });

  it('should navigate to projects after successful update', () => {
    routeId = 'project-1';
    serviceMock.getProjectById.mockReturnValue(of(mockProject));
    serviceMock.updateProject.mockReturnValue(of(mockProject));

    const navigateSpy = vi.spyOn(router, 'navigate');

    const fixture = createComponent();
    fixture.detectChanges();

    fillValidForm(fixture);
    fixture.componentInstance.onSubmit();

    expect(navigateSpy).toHaveBeenCalledWith(['/projects']);
  });
});
