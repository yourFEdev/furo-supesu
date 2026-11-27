import { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';


export const routes: Routes = [
  // Auth pages
  {
    path: '',
    loadComponent: () =>
      import('./layouts/auth-layout/auth-layout').then((m) => m.AuthLayoutComponent),
    canActivate: [guestGuard],
    children: [
      {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full',
      },
      {
        path: 'login',
        loadComponent: () => import('./features/auth/login/login').then((m) => m.LoginComponent),
      },
      {
        path: 'register',
        loadComponent: () =>
          import('./features/auth/register/register').then((m) => m.RegisterComponent),
      },
    ],
  },

  // Protected pages
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./layouts/dashboard-layout/dashboard-layout').then((m) => m.DashboardLayoutComponent),
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard').then((m) => m.DashboardComponent),
      },
      {
        path: 'projects',
        loadChildren: () =>
          import('./features/project/project.routes').then((m) => m.PROJECT_ROUTES),
      },
      {
        path: 'tasks',
        loadChildren: () => import('./features/task/task.route').then((m) => m.TASK_ROUTES),
      },
      {
        path: 'kanban',
        loadChildren: () => import('./features/kanban/kanban.routes').then((m) => m.KANBAN_ROUTES),
      },


    ],
  },

  // Wildcard
  {
    path: '**',
    redirectTo: 'dashboard',
  },
];
