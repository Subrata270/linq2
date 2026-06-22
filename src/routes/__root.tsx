import { Outlet, Link, createRootRoute } from "@tanstack/react-router";
import { ThemeProvider } from "@/lib/theme";
import { StoreProvider } from "@/lib/store";
import { AuthProvider } from "@/lib/auth-provider";
import { QueryProvider } from "@/lib/query-provider";
import { TopNav } from "@/components/top-nav";
import { LinqAssist } from "@/components/chatbot/LinqAssist";

import appCss from "../styles.css?url";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
});

function RootComponent() {
  return (
    <ThemeProvider>
      <QueryProvider>
        <AuthProvider>
          <StoreProvider>
            <div className="min-h-screen bg-background relative">
              <TopNav />
              
              {/* Development Routing Toolbar for Local Testing */}
              <div className="fixed bottom-2 left-2 z-50 bg-slate-900/90 text-white text-[10px] p-2 rounded-md flex gap-2 border border-slate-700">
                <span className="font-bold text-emerald-400">DEV NAVIGATION:</span>
                <Link to="/" className="hover:underline">Home</Link> |
                <Link to="/pricing" className="hover:underline">Pricing</Link> |
                <Link to="/trips" className="hover:underline">Trips</Link> |
                <Link to="/career" className="hover:underline">Career</Link>
              </div>

              <main>
                <Outlet />
              </main>

              {/* Floating Support Automation Widget */}
              <LinqAssist />
            </div>
          </StoreProvider>
        </AuthProvider>
      </QueryProvider>
    </ThemeProvider>
  );
}