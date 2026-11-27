import { Routes } from '@angular/router';

export const TASK_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./task-list/task-list').then((m) => m.TaskListComponent),
  },
  {
    path: 'new',
    loadComponent: () => import('./task-form/task-form').then((m) => m.TaskFormComponent),
  },
  {
    path: ':id/edit',
    loadComponent: () => import('./task-form/task-form').then((m) => m.TaskFormComponent),
  },
];
