/** ZAVERRE — The Atelier Ledger design system: a dark, editorial public catalogue shell. */
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { lazy, Suspense, useEffect, useState } from "react";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { FloatingContactRail } from "./components/FloatingContactRail";
import RouteSeo from "./components/RouteSeo";
import { ThemeProvider, type Theme } from "./contexts/ThemeContext";
import { LanguageProvider } from "./contexts/LanguageContext";
import FleetBrowse from "./pages/FleetBrowse";
import Home from "./pages/Home";
import JournalArticle from "./pages/JournalArticle";
import NotFound from "./pages/NotFound";
import VehicleDetail from "./pages/VehicleDetail";
const AdminVehicles = lazy(() => import("./pages/AdminVehicles"));
const AdminContent = lazy(() => import("./pages/AdminContent"));
const AdminBookings = lazy(() => import("./pages/AdminBookings"));
const AdminFoundation = lazy(() => import("./pages/AdminFoundation"));
const AdminOperations = lazy(() => import("./pages/AdminOperations"));
const AdminNotifications = lazy(() => import("./pages/AdminNotifications"));
function RouteScrollReset() {
  const [location] = useLocation();
  useEffect(() => {
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    return () => { window.history.scrollRestoration = previous; };
  }, []);
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [location]);
  return null;
}

function PublicSkipLink() {
  const [location] = useLocation();
  if (location.startsWith("/admin")) return null;
  return <a className="zaverre-skip-link" href="#main-content">Skip to main content</a>;
}

function PublicFloatingContact() {
  const [location] = useLocation();
  const [isUiReady, setIsUiReady] = useState(false);
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setIsUiReady(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);
  if (location.startsWith("/admin")) return null;
  if (!isUiReady) return null;
  return <FloatingContactRail variant={location === "/" ? "home" : "default"} />;
}

function Router() {
  // make sure to consider if you need authentication for certain routes
      return <Switch><Route path="/" component={Home} /><Route path="/cars" component={FleetBrowse} /><Route path="/cars/category/:categorySlug" component={FleetBrowse} /><Route path="/cars/:brandSlug" component={FleetBrowse} /><Route path="/fleet/:slug" component={VehicleDetail} /><Route path="/journal/:slug" component={JournalArticle} /><Route path="/admin" component={AdminOperations} /><Route path="/admin/foundation" component={AdminFoundation} /><Route path="/admin/content" component={AdminContent} /><Route path="/admin/vehicles" component={AdminVehicles} /><Route path="/admin/pricing" component={AdminVehicles} /><Route path="/admin/import" component={AdminVehicles} /><Route path="/admin/brands" component={AdminVehicles} /><Route path="/admin/bookings" component={AdminBookings} /><Route path="/admin/notifications" component={AdminNotifications} /><Route path="/404" component={NotFound} /><Route component={NotFound} /></Switch>;
}

export default function App(_props: { initialTheme?: Theme } = {}) {
  return <ErrorBoundary><ThemeProvider defaultTheme="dark" initialTheme="dark" switchable={false}><LanguageProvider><TooltipProvider><RouteScrollReset /><RouteSeo /><PublicSkipLink /><PublicFloatingContact /><Toaster /><Suspense fallback={<span className="sr-only" aria-live="polite">Loading page</span>}><Router /></Suspense></TooltipProvider></LanguageProvider></ThemeProvider></ErrorBoundary>;
}
