import { Outlet, ScrollRestoration, type RouteObject } from 'react-router';
import { NotFoundPage } from './NotFoundPage';
import { ShapeListPage } from './ShapeListPage';
import { ShapePage } from './ShapePage';

function Layout() {
  return (
    <main>
      <Outlet />
      <ScrollRestoration />
    </main>
  );
}

export const routes: RouteObject[] = [
  {
    element: <Layout />,
    children: [
      { path: '/', element: <ShapeListPage /> },
      { path: '/shapes/:shapeId', element: <ShapePage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];
