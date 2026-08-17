import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { render, type RenderOptions } from "@testing-library/react";
import type { ReactNode } from "react";

export function createTestRouter(ui: ReactNode, initialEntry = "/", routePath = "/") {
  const rootRoute = createRootRoute();
  const pageRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: routePath,
    component: () => <>{ui}</>,
  });
  const homeRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/",
    component: () => <div>Home</div>,
  });
  const routeTree = rootRoute.addChildren(routePath === "/" ? [pageRoute] : [homeRoute, pageRoute]);
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  const router = createRouter({
    routeTree,
    context: { queryClient },
    history: createMemoryHistory({ initialEntries: [initialEntry] }),
  });

  return { router, queryClient };
}

export function renderWithRouter(
  ui: ReactNode,
  initialEntry = "/",
  options?: Omit<RenderOptions, "wrapper">,
  routePath = "/",
) {
  const { router, queryClient } = createTestRouter(ui, initialEntry, routePath);
  const result = render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
    options,
  );

  return { ...result, router, queryClient };
}
