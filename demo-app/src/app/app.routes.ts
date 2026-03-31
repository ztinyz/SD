import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'people',
  },
  {
    path: 'people',
    loadComponent: () =>
      import('./features/person-list/person-list-page.component').then(
        (m) => m.PersonListPageComponent,
      ),
  },
  {
    path: 'machinery',
    loadComponent: () =>
      import('./features/machinery-list/machinery-list-page.component').then(
        (m) => m.MachineryListPageComponent,
      ),
  },
  {
    path: 'connections',
    loadComponent: () =>
      import('./features/connections/connections-page.component').then(
        (m) => m.ConnectionsPageComponent,
      ),
  },
  {
    path: 'meeting',
    loadComponent: () =>
      import('./features/meeting-list/meeting-list-page.component').then(
        (m) => m.MeetingListPageComponent,
      ),
  },
  {
    path: 'm-connections',
    loadComponent: () =>
      import('./features/m-connections/m-connections-page.component').then(
        (m) => m.MConnectionsPageComponent,
      ),
  },
  {
    path: 'error',
    loadComponent: () =>
      import('./features/not-found/not-found-page.component').then(
        (m) => m.NotFoundPageComponent,
      ),
  },
  {
    path: '**',
    redirectTo: 'error',
  },
];
