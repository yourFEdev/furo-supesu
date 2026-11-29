import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { AuthService } from './auth.service';
import { TokenStorageService } from './token-storage.service';
import { environment } from '../../../environments/environment';

import {
  AuthResponse,
  MeResponse,
  User,
  LoginRequest,
  RegisterRequest,
  GoogleLoginRequest,
} from '../models/auth.model';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  const mockUser: User = {
    _id: 'user-001',
    id: 'user-001',
    name: 'Test User',
    email: 'test@example.com',
    avatar: 'https://example.com/avatar.png',
    createdAt: '2026-11-29T10:00:00.000Z',
  };

  const mockToken = 'mock-access-token';

  const tokenState = signal<string | null>(null);

  const mockTokenStorage = {
    token: tokenState.asReadonly(),
    setToken: jasmine.createSpy('setToken').and.callFake((token: string) => tokenState.set(token)),
    clearToken: jasmine.createSpy('clearToken').and.callFake(() => tokenState.set(null)),
  };

  const mockAuthResponse: AuthResponse = {
    success: true,
    data: {
      user: mockUser,
      accessToken: mockToken,
    },
  };

  const apiUrl = `${environment.apiUrl}/auth`;

  beforeEach(() => {
    tokenState.set(null);

    mockTokenStorage.setToken.calls.reset();
    mockTokenStorage.clearToken.calls.reset();

    TestBed.configureTestingModule({
      providers: [
        AuthService,
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: TokenStorageService,
          useValue: mockTokenStorage,
        },
      ],
    });

    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);

    spyOn(console, 'log');
  });

  afterEach(() => {
    httpMock.verify();
  });

  describe('Initial State', () => {
    it('should be created', () => {
      expect(service).toBeTruthy();
    });

    it('should have null user initially', () => {
      expect(service.user()).toBeNull();
    });

    it('should not be authenticated initially', () => {
      expect(service.isAuthenticated()).toBeFalse();
    });

    it('should have null token initially', () => {
      expect(service.token()).toBeNull();
    });
  });

  describe('login', () => {
    const payload: LoginRequest = {
      email: 'test@example.com',
      password: 'password123',
    };

    it('should login successfully', async () => {
      const resultPromise = firstValueFrom(service.login(payload));

      const req = httpMock.expectOne(`${apiUrl}/login`);

      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(payload);

      req.flush(mockAuthResponse);

      const result = await resultPromise;

      expect(result).toEqual(mockUser);
      expect(service.user()).toEqual(mockUser);
      expect(service.token()).toBe(mockToken);
      expect(service.isAuthenticated()).toBeTrue();

      expect(mockTokenStorage.setToken).toHaveBeenCalledWith(mockToken);
    });

    it('should handle login API error', async () => {
      const resultPromise = firstValueFrom(service.login(payload));

      const req = httpMock.expectOne(`${apiUrl}/login`);

      req.flush(
        {
          success: false,
          error: {
            code: 'INVALID_CREDENTIALS',
            message: 'Invalid email or password',
          },
        },
        {
          status: 401,
          statusText: 'Unauthorized',
        },
      );

      await expectAsync(resultPromise).toBeRejected();

      expect(service.user()).toBeNull();
      expect(service.token()).toBeNull();
    });

    it('should handle unsuccessful response', async () => {
      const resultPromise = firstValueFrom(service.login(payload));

      const req = httpMock.expectOne(`${apiUrl}/login`);

      req.flush({
        success: false,
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Invalid credentials',
        },
      });

      await expectAsync(resultPromise).toBeRejected();

      expect(service.isAuthenticated()).toBeFalse();
    });
  });

  describe('loginWithGoogle', () => {
    const payload: GoogleLoginRequest = {
      idToken: 'google-id-token',
    };

    it('should login with Google successfully', async () => {
      const resultPromise = firstValueFrom(service.loginWithGoogle(payload));

      const req = httpMock.expectOne(`${apiUrl}/google`);

      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(payload);

      req.flush(mockAuthResponse);

      const result = await resultPromise;

      expect(result).toEqual(mockUser);
      expect(service.user()).toEqual(mockUser);
      expect(service.token()).toBe(mockToken);
      expect(service.isAuthenticated()).toBeTrue();
    });

    it('should handle Google login failure', async () => {
      const resultPromise = firstValueFrom(service.loginWithGoogle(payload));

      const req = httpMock.expectOne(`${apiUrl}/google`);

      req.flush(
        {
          success: false,
          error: {
            code: 'GOOGLE_AUTH_FAILED',
            message: 'Google authentication failed',
          },
        },
        {
          status: 401,
          statusText: 'Unauthorized',
        },
      );

      await expectAsync(resultPromise).toBeRejected();

      expect(service.isAuthenticated()).toBeFalse();
    });
  });

  describe('register', () => {
    const payload: RegisterRequest = {
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
    };

    it('should register successfully', async () => {
      const resultPromise = firstValueFrom(service.register(payload));

      const req = httpMock.expectOne(`${apiUrl}/register`);

      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(payload);

      req.flush(mockAuthResponse);

      const result = await resultPromise;

      expect(result).toEqual(mockUser);
      expect(service.user()).toEqual(mockUser);
      expect(service.token()).toBe(mockToken);
      expect(service.isAuthenticated()).toBeTrue();
    });

    it('should handle register failure', async () => {
      const resultPromise = firstValueFrom(service.register(payload));

      const req = httpMock.expectOne(`${apiUrl}/register`);

      req.flush(
        {
          success: false,
          error: {
            code: 'EMAIL_ALREADY_EXISTS',
            message: 'Email already registered',
          },
        },
        {
          status: 409,
          statusText: 'Conflict',
        },
      );

      await expectAsync(resultPromise).toBeRejected();

      expect(service.isAuthenticated()).toBeFalse();
    });
  });

  describe('getCurrentUser', () => {
    it('should get current user successfully', async () => {
      const response: MeResponse = {
        success: true,
        data: {
          user: mockUser,
        },
      };

      const resultPromise = firstValueFrom(service.getCurrentUser());

      const req = httpMock.expectOne(`${apiUrl}/me`);

      expect(req.request.method).toBe('GET');

      req.flush(response);

      const result = await resultPromise;

      expect(result).toEqual(mockUser);
      expect(service.user()).toEqual(mockUser);
      expect(service.isAuthenticated()).toBeTrue();
    });

    it('should handle unsuccessful response', async () => {
      const resultPromise = firstValueFrom(service.getCurrentUser());

      const req = httpMock.expectOne(`${apiUrl}/me`);

      req.flush({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Unauthorized',
        },
      });

      await expectAsync(resultPromise).toBeRejected();

      expect(service.user()).toBeNull();
    });

    it('should handle server error', async () => {
      const resultPromise = firstValueFrom(service.getCurrentUser());

      const req = httpMock.expectOne(`${apiUrl}/me`);

      req.flush(
        { message: 'Internal Server Error' },
        {
          status: 500,
          statusText: 'Internal Server Error',
        },
      );

      await expectAsync(resultPromise).toBeRejected();

      expect(service.user()).toBeNull();
    });
  });

  describe('initializeSession', () => {
    it('should return null when no token exists', async () => {
      const result = await firstValueFrom(service.initializeSession());

      expect(result).toBeNull();
      expect(service.user()).toBeNull();
      expect(service.isAuthenticated()).toBeFalse();
      expect(httpMock.match(`${apiUrl}/me`).length).toBe(0);
    });

    it('should restore session when token is valid', async () => {
      tokenState.set(mockToken);

      const resultPromise = firstValueFrom(service.initializeSession());

      const req = httpMock.expectOne(`${apiUrl}/me`);

      expect(req.request.method).toBe('GET');

      req.flush({
        success: true,
        data: {
          user: mockUser,
        },
      } satisfies MeResponse);

      const result = await resultPromise;

      expect(result).toEqual(mockUser);
      expect(service.user()).toEqual(mockUser);
      expect(service.isAuthenticated()).toBeTrue();
    });

    it('should clear session when token is expired', async () => {
      tokenState.set(mockToken);

      const resultPromise = firstValueFrom(service.initializeSession());

      const req = httpMock.expectOne(`${apiUrl}/me`);

      req.flush(
        {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Token expired',
          },
        },
        {
          status: 401,
          statusText: 'Unauthorized',
        },
      );

      const result = await resultPromise;

      expect(result).toBeNull();
      expect(service.user()).toBeNull();
      expect(service.token()).toBeNull();
      expect(service.isAuthenticated()).toBeFalse();

      expect(mockTokenStorage.clearToken).toHaveBeenCalled();
    });

    it('should not clear session when server returns 500', async () => {
      tokenState.set(mockToken);

      const resultPromise = firstValueFrom(service.initializeSession());

      const req = httpMock.expectOne(`${apiUrl}/me`);

      req.flush(
        { message: 'Internal Server Error' },
        {
          status: 500,
          statusText: 'Internal Server Error',
        },
      );

      await expectAsync(resultPromise).toBeRejected();

      expect(service.token()).toBe(mockToken);
      expect(mockTokenStorage.clearToken).not.toHaveBeenCalled();
    });

    it('should not request API again after initialization', async () => {
      const firstResult = await firstValueFrom(service.initializeSession());

      expect(firstResult).toBeNull();

      const secondResult = await firstValueFrom(service.initializeSession());

      expect(secondResult).toBeNull();

      expect(httpMock.match(`${apiUrl}/me`).length).toBe(0);
    });
  });

  describe('logout', () => {
    beforeEach(() => {
      tokenState.set(mockToken);
    });

    it('should logout successfully', async () => {
      const resultPromise = firstValueFrom(service.logout());

      const req = httpMock.expectOne(`${apiUrl}/logout`);

      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({});

      req.flush(null);

      await resultPromise;

      expect(service.user()).toBeNull();
      expect(service.token()).toBeNull();
      expect(service.isAuthenticated()).toBeFalse();

      expect(mockTokenStorage.clearToken).toHaveBeenCalled();
    });

    it('should clear local session even when logout API fails', async () => {
      const resultPromise = firstValueFrom(service.logout());

      const req = httpMock.expectOne(`${apiUrl}/logout`);

      req.flush(
        { message: 'Internal Server Error' },
        {
          status: 500,
          statusText: 'Internal Server Error',
        },
      );

      await resultPromise;

      expect(service.user()).toBeNull();
      expect(service.token()).toBeNull();
      expect(service.isAuthenticated()).toBeFalse();

      expect(mockTokenStorage.clearToken).toHaveBeenCalled();
    });
  });

  describe('Session Management', () => {
    it('should set session correctly', async () => {
      const resultPromise = firstValueFrom(
        service.login({
          email: 'test@example.com',
          password: 'password123',
        }),
      );

      const req = httpMock.expectOne(`${apiUrl}/login`);

      req.flush(mockAuthResponse);

      await resultPromise;

      expect(service.token()).toBe(mockToken);
      expect(service.user()).toEqual(mockUser);
      expect(service.isAuthenticated()).toBeTrue();
    });

    it('should clear session correctly', async () => {
      const resultPromise = firstValueFrom(
        service.login({
          email: 'test@example.com',
          password: 'password123',
        }),
      );

      const req = httpMock.expectOne(`${apiUrl}/login`);

      req.flush(mockAuthResponse);

      await resultPromise;

      service.clearSession();

      expect(service.token()).toBeNull();
      expect(service.user()).toBeNull();
      expect(service.isAuthenticated()).toBeFalse();
      expect(mockTokenStorage.clearToken).toHaveBeenCalled();
    });
  });
});
