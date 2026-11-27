import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { of, throwError } from 'rxjs';
import { vi, describe, it, expect, beforeEach } from 'vitest';

import { ProjectListComponent } from './project-list';
import { ProjectService } from '../../../core/services/project.service';
import { Project } from '../../../core/models/project.model';

describe('ProjectListComponent', () => {
  let serviceMock: {
    getProjects: ReturnType<typeof vi.fn>;
  };

  const mockProjects: Project[] = [
    {
      id: 'project-1',
      name: 'Website Redesign',
      description: 'Redesign company website',
      status: 'active',
      ownerId: 'user-1',
      createdAt: '2026-11-26T04:01:02.045Z',
      updatedAt: '2026-11-26T04:01:02.045Z',
    },
    {
      id: 'project-2',
      name: 'Mobile Application',
      description: 'Build mobile application',
      status: 'active',
      ownerId: 'user-1',
      createdAt: '2026-11-26T04:01:02.045Z',
      updatedAt: '2026-11-26T04:01:02.045Z',
    },
  ];

  const mockResponse = {
    success: true,
    data: mockProjects,
    meta: {
      pagination: {
        page: 1,
        limit: 20,
        total: 2,
        totalPages: 1,
        hasNextPage: false,
        hasPrevPage: false,
      },
    },
  };

  beforeEach(async () => {
    serviceMock = {
      getProjects: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [ProjectListComponent, RouterTestingModule],
      providers: [
        {
          provide: ProjectService,
          useValue: serviceMock,
        },
      ],
    }).compileComponents();
  });

  function createComponent() {
    return TestBed.createComponent(ProjectListComponent);
  }

  it('should create component', () => {
    serviceMock.getProjects.mockReturnValue(of(mockResponse));

    const fixture = createComponent();
    fixture.detectChanges();

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should load projects on initialization', () => {
    serviceMock.getProjects.mockReturnValue(of(mockResponse));

    const fixture = createComponent();
    fixture.detectChanges();

    expect(serviceMock.getProjects).toHaveBeenCalledWith(1, 20);
    expect(fixture.componentInstance.projects()).toEqual(mockProjects);
  });

  it('should update pagination information', () => {
    serviceMock.getProjects.mockReturnValue(of(mockResponse));

    const fixture = createComponent();
    fixture.detectChanges();

    expect(fixture.componentInstance.currentPage()).toBe(1);
    expect(fixture.componentInstance.totalPages()).toBe(1);
    expect(fixture.componentInstance.totalProjects()).toBe(2);
  });

  it('should filter projects by search query', () => {
    serviceMock.getProjects.mockReturnValue(of(mockResponse));

    const fixture = createComponent();
    fixture.detectChanges();

    fixture.componentInstance.onSearchChange('website');

    expect(fixture.componentInstance.filteredProjects()).toHaveLength(1);
    expect(fixture.componentInstance.filteredProjects()[0].name).toBe('Website Redesign');
  });

  it('should filter projects by status', () => {
    const response = {
      ...mockResponse,
      data: [
        ...mockProjects,
        {
          ...mockProjects[0],
          id: 'project-3',
          name: 'Archived Project',
          status: 'archived',
        },
      ],
    };

    serviceMock.getProjects.mockReturnValue(of(response));

    const fixture = createComponent();
    fixture.detectChanges();

    fixture.componentInstance.onStatusChange('archived');

    expect(fixture.componentInstance.filteredProjects()).toHaveLength(1);
    expect(fixture.componentInstance.filteredProjects()[0].name).toBe('Archived Project');
  });

  it('should return empty filtered projects when search has no match', () => {
    serviceMock.getProjects.mockReturnValue(of(mockResponse));

    const fixture = createComponent();
    fixture.detectChanges();

    fixture.componentInstance.onSearchChange('unknown project');

    expect(fixture.componentInstance.filteredProjects()).toHaveLength(0);
  });

  it('should handle loading error', () => {
    serviceMock.getProjects.mockReturnValue(
      throwError(() => ({
        error: {
          error: {
            message: 'Failed to load projects',
          },
        },
      })),
    );

    const fixture = createComponent();
    fixture.detectChanges();

    expect(fixture.componentInstance.errorMessage()).toBe('Failed to load projects');

    expect(fixture.componentInstance.isLoading()).toBe(false);
    expect(fixture.componentInstance.projects()).toEqual([]);
  });

  it('should use fallback error message', () => {
    serviceMock.getProjects.mockReturnValue(throwError(() => new Error('Unknown error')));

    const fixture = createComponent();
    fixture.detectChanges();

    expect(fixture.componentInstance.errorMessage()).toBe(
      'Unable to load projects. Please try again.',
    );
  });

  it('should retry loading projects', () => {
    serviceMock.getProjects
      .mockReturnValueOnce(throwError(() => new Error('Network error')))
      .mockReturnValueOnce(of(mockResponse));

    const fixture = createComponent();
    fixture.detectChanges();

    expect(fixture.componentInstance.projects()).toEqual([]);

    fixture.componentInstance.loadProjects();

    expect(serviceMock.getProjects).toHaveBeenCalledTimes(2);
    expect(fixture.componentInstance.projects()).toEqual(mockProjects);
    expect(fixture.componentInstance.errorMessage()).toBe('');
    expect(fixture.componentInstance.isLoading()).toBe(false);
  });

  it('should change page and reload projects', () => {
    const pageTwoResponse = {
      ...mockResponse,
      meta: {
        pagination: {
          ...mockResponse.meta.pagination,
          page: 2,
          totalPages: 3,
          hasPrevPage: true,
          hasNextPage: true,
        },
      },
    };

    serviceMock.getProjects
      .mockReturnValueOnce(of(pageTwoResponse))
      .mockReturnValueOnce(of(pageTwoResponse));

    const fixture = createComponent();
    fixture.detectChanges();

    fixture.componentInstance.changePage(2);

    expect(serviceMock.getProjects).toHaveBeenLastCalledWith(2, 20);
    expect(fixture.componentInstance.currentPage()).toBe(2);
  });

  it('should not change page outside valid pagination range', () => {
    serviceMock.getProjects.mockReturnValue(of(mockResponse));

    const fixture = createComponent();
    fixture.detectChanges();

    fixture.componentInstance.changePage(0);

    expect(serviceMock.getProjects).toHaveBeenCalledTimes(1);
    expect(fixture.componentInstance.currentPage()).toBe(1);
  });

  it('should show loading state initially', () => {
    serviceMock.getProjects.mockReturnValue(of(mockResponse));

    const fixture = createComponent();

    expect(fixture.componentInstance.isLoading()).toBe(true);
  });
});
