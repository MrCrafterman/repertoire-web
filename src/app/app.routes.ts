import { Routes } from '@angular/router'
import { canActivateAuthRole } from './guards/canActiveAuthRole.guard'

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'songs'
  },
  {
    path: 'songs',
    loadComponent: () => import('./pages/home/home.component').then(m => m.HomeComponent)
  },
  {
    path: 'create-song',
    // canActivate: [canActivateAuthRole],
    // data: { role: 'songs:write' },
    loadComponent: () => import('./pages/create-song/create-song.component').then(m => m.CreateSongComponent)
  },
  {
    path: '**',
    loadComponent: () => import('./pages/not-found/not-found.component').then(m => m.NotFoundComponent)
  }
]
