import { Routes } from '@angular/router';
import { adminGuard } from './core/admin.guard';
import { Layout } from './layout/layout';
import { HomePage } from './pages/home-page/home-page';
import { ProjectsPage } from './pages/projects-page/projects-page';
import { ArticlesPage } from './pages/articles-page/articles-page';
import { ContactPage } from './pages/contact-page/contact-page';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'admin', loadComponent: () => import('./pages/admin-login/admin-login').then((m) => m.AdminLoginPage), title: 'Admin · Vinicius Lopes' },
  { path: 'admin/cases', loadComponent: () => import('./pages/admin-cases/admin-cases').then((m) => m.AdminCasesPage), canActivate: [adminGuard], title: 'Cases · Vinicius Lopes' },
  { path: 'admin/categories', loadComponent: () => import('./pages/admin-categories/admin-categories').then((m) => m.AdminCategoriesPage), canActivate: [adminGuard], title: 'Categorias · Vinicius Lopes' },
  {
    path: '',
    component: Layout,
    children: [
      { path: 'home', component: HomePage, pathMatch: 'full', title: 'Vinicius Lopes' },
      { path: 'projects', component: ProjectsPage, title: 'Projetos · Vinicius Lopes' },
      { path: 'projects/:slug', loadComponent: () => import('./pages/case-page/case-page').then((m) => m.CasePage), title: 'Projeto · Vinicius Lopes' },
      { path: 'games', loadComponent: () => import('./pages/games-page/games-page').then((m) => m.GamesPage), title: 'Jogos · Vinicius Lopes' },
      { path: 'articles', component: ArticlesPage, title: 'Artigos · Vinicius Lopes' },
      { path: 'contact', component: ContactPage, title: 'Contato · Vinicius Lopes' },
      { path: 'game', loadComponent: () => import('./pages/game-page/game-page').then((m) => m.GamePage), title: 'Jogar Snake · Vinicius Lopes' },
    ],
  },
  { path: '**', redirectTo: 'home' },
];
