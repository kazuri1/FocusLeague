import { createRootRoute, createRoute, createRouter } from '@tanstack/react-router';
import { AppShell } from './components/layout/AppShell';
import { CrashPage, NotFoundPage } from './components/layout/StatusPage';
import { parseSearch } from './helpers/search';

const rootRoute = createRootRoute({ notFoundComponent: NotFoundPage });

// The tabs are one page with a ?tab= parameter, so the timer keeps running when you switch.
const appRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  validateSearch: parseSearch,
  component: AppShell,
});

export const router = createRouter({
  routeTree: rootRoute.addChildren([appRoute]),
  defaultErrorComponent: CrashPage,
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
