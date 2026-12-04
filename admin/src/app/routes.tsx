import type { RouteObject } from 'react-router';
import { AccountPage } from '../features/account/AccountPage';
import { CareerPage } from '../features/career/CareerPage';
import { BuildsPage } from '../features/builds/BuildsPage';
import { PortfolioPage } from '../features/portfolio/PortfolioPage';
import { PostEditorPage } from '../features/posts/PostEditorPage';
import { PostsPage } from '../features/posts/PostsPage';
import { StatsPage } from '../features/stats/StatsPage';
import { TaxonomyPage } from '../features/taxonomy/TaxonomyPage';
import { UsersPage } from '../features/users/UsersPage';
import { Layout } from './Layout';

export const routes: RouteObject[] = [
  {
    element: <Layout />,
    children: [
      { path: '/', element: <PostsPage /> },
      { path: '/posts/nuevo', element: <PostEditorPage /> },
      { path: '/posts/:id', element: <PostEditorPage /> },
      { path: '/catalogos', element: <TaxonomyPage /> },
      { path: '/portafolio', element: <PortfolioPage /> },
      { path: '/carrera', element: <CareerPage /> },
      { path: '/estadisticas', element: <StatsPage /> },
      { path: '/despliegues', element: <BuildsPage /> },
      { path: '/usuarios', element: <UsersPage /> },
      { path: '/cuenta', element: <AccountPage /> },
      { path: '*', element: <p className="empty">Esta página no existe.</p> },
    ],
  },
];
