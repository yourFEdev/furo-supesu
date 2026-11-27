import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';

import { DashboardService } from './dashboard.service';
import { environment } from '../../../environments/environment';

describe('DashboardService', () => {
  let service: DashboardService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(DashboardService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should fetch dashboard data', () => {
    const mockResponse = {
      success: true,
      data: {
        totalProjects: 1,
        activeProjects: 1,
        totalTasks: 1,
        completedTasks: 0,
        overdueTasks: 0,
        recentProjects: [],
      },
    };

    service.getDashboard().subscribe((data) => {
      expect(data.totalProjects).toBe(1);
      expect(data.activeProjects).toBe(1);
      expect(data.totalTasks).toBe(1);
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/dashboard`);

    expect(req.request.method).toBe('GET');

    req.flush(mockResponse);
  });

  it('should handle server errors', () => {
    let errorResponse: unknown;

    service.getDashboard().subscribe({
      error: (error) => {
        errorResponse = error;
      },
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/dashboard`);

    req.flush('Server error', {
      status: 500,
      statusText: 'Internal Server Error',
    });

    expect(errorResponse).toBeTruthy();
  });
});
