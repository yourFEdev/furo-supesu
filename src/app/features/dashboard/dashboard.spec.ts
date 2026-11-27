import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { DatePipe } from '@angular/common';
import { of, throwError } from 'rxjs';
import { vi, describe, it, expect, beforeEach } from 'vitest';

import { DashboardComponent } from './dashboard';
import { DashboardService } from '../../core/services/dashboard.service';
import { DashboardData } from '../../core/models/dashboard.model';

describe('DashboardComponent', () => {
  let dashboardService: {
    getDashboard: ReturnType<typeof vi.fn>;
  };

  const mockDashboard: DashboardData = {
    totalProjects: 5,
    activeProjects: 3,
    totalTasks: 10,
    completedTasks: 4,
    overdueTasks: 2,
    recentProjects: [
      {
        id: 'project-1',
        name: 'Website Redesign',
        description: 'Redesign company website',
        status: 'active',
        ownerId: 'user-1',
        createdAt: '2026-11-26T04:01:02.045Z',
        updatedAt: '2026-11-26T04:01:02.045Z',
      },
    ],
  };

  beforeEach(async () => {
    dashboardService = {
      getDashboard: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [DashboardComponent, RouterTestingModule],
      providers: [
        {
          provide: DashboardService,
          useValue: dashboardService,
        },
      ],
    }).compileComponents();
  });

  function createComponent() {
    return TestBed.createComponent(DashboardComponent);
  }

  it('should create component', () => {
    dashboardService.getDashboard.mockReturnValue(of(mockDashboard));

    const fixture = createComponent();
    fixture.detectChanges();

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should load dashboard data on initialization', () => {
    dashboardService.getDashboard.mockReturnValue(of(mockDashboard));

    const fixture = createComponent();
    fixture.detectChanges();

    expect(dashboardService.getDashboard).toHaveBeenCalledOnce();
    expect(fixture.componentInstance.dashboard()).toEqual(mockDashboard);
  });

  it('should calculate completion rate correctly', () => {
    dashboardService.getDashboard.mockReturnValue(of(mockDashboard));

    const fixture = createComponent();
    fixture.detectChanges();

    expect(fixture.componentInstance.completionRate()).toBe(40);
  });

  it('should calculate pending tasks correctly', () => {
    dashboardService.getDashboard.mockReturnValue(of(mockDashboard));

    const fixture = createComponent();
    fixture.detectChanges();

    expect(fixture.componentInstance.pendingTasks()).toBe(6);
  });

  it('should return zero completion rate when there are no tasks', () => {
    dashboardService.getDashboard.mockReturnValue(
      of({
        ...mockDashboard,
        totalTasks: 0,
        completedTasks: 0,
      }),
    );

    const fixture = createComponent();
    fixture.detectChanges();

    expect(fixture.componentInstance.completionRate()).toBe(0);
  });

  it('should show loading state while dashboard is loading', () => {
    dashboardService.getDashboard.mockReturnValue(of(mockDashboard));

    const fixture = createComponent();

    // Sebelum ngOnInit dipanggil melalui detectChanges
    expect(fixture.componentInstance.isLoading()).toBe(true);
  });

  it('should stop loading after successful response', () => {
    dashboardService.getDashboard.mockReturnValue(of(mockDashboard));

    const fixture = createComponent();
    fixture.detectChanges();

    expect(fixture.componentInstance.isLoading()).toBe(false);
  });

  it('should handle dashboard loading error', () => {
    dashboardService.getDashboard.mockReturnValue(
      throwError(() => ({
        error: {
          error: {
            message: 'Failed to load dashboard',
          },
        },
      })),
    );

    const fixture = createComponent();
    fixture.detectChanges();

    expect(fixture.componentInstance.errorMessage()).toBe('Failed to load dashboard');
    expect(fixture.componentInstance.isLoading()).toBe(false);
    expect(fixture.componentInstance.dashboard()).toBeNull();
  });

  it('should use fallback error message when API error has no message', () => {
    dashboardService.getDashboard.mockReturnValue(throwError(() => new Error('Unknown error')));

    const fixture = createComponent();
    fixture.detectChanges();

    expect(fixture.componentInstance.errorMessage()).toBe(
      'Unable to load dashboard. Please try again.',
    );
  });

  it('should retry loading dashboard when loadDashboard is called again', () => {
    dashboardService.getDashboard
      .mockReturnValueOnce(throwError(() => new Error('Network error')))
      .mockReturnValueOnce(of(mockDashboard));

    const fixture = createComponent();
    fixture.detectChanges();

    expect(fixture.componentInstance.dashboard()).toBeNull();

    fixture.componentInstance.loadDashboard();

    expect(dashboardService.getDashboard).toHaveBeenCalledTimes(2);
    expect(fixture.componentInstance.dashboard()).toEqual(mockDashboard);
    expect(fixture.componentInstance.errorMessage()).toBe('');
    expect(fixture.componentInstance.isLoading()).toBe(false);
  });
});
