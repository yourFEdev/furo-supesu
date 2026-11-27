import { Routes } from '@angular/router';

export const PROJECT_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./project-list/project-list').then((m) => m.ProjectListComponent),
  },
  {
    path: 'new',
    loadComponent: () => import('./project-form/project-form').then((m) => m.ProjectFormComponent),
  },
  {
    path: ':id/edit',
    loadComponent: () => import('./project-form/project-form').then((m) => m.ProjectFormComponent),
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./project-detail/project-detail').then((m) => m.ProjectDetailComponent),
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'board',
      },
      {
        path: 'board',
        loadComponent: () =>
          import('./project-detail/tabs/project-board/project-board').then(
            (m) => m.ProjectBoardComponent,
          ),
      },
      {
        path: 'members',
        loadComponent: () =>
          import('./project-detail/tabs/project-members/project-members').then(
            (m) => m.ProjectMembersComponent,
          ),
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./project-detail/tabs/project-settings/project-settings').then(
            (m) => m.ProjectSettingsComponent,
          ),
      },
    ],
  },
];
