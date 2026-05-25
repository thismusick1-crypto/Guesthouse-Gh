import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AdminLayout from "@/components/AdminLayout";
import NotFound from "@/pages/not-found";
import HomePage from "@/pages/home";
import BrowsePage from "@/pages/browse";
import DetailPage from "@/pages/detail";
import RegionsPage from "@/pages/regions";
import ContactPage from "@/pages/contact";
import AdminLoginPage from "@/pages/admin/login";
import AdminDashboardPage from "@/pages/admin/dashboard";
import AdminListingsPage from "@/pages/admin/listings";
import ListingFormPage from "@/pages/admin/listing-form";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});

function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={() => <PublicLayout><HomePage /></PublicLayout>} />
      <Route path="/guesthouses" component={() => <PublicLayout><BrowsePage /></PublicLayout>} />
      <Route path="/guesthouses/:id" component={() => <PublicLayout><DetailPage /></PublicLayout>} />
      <Route path="/regions" component={() => <PublicLayout><RegionsPage /></PublicLayout>} />
      <Route path="/contact" component={() => <PublicLayout><ContactPage /></PublicLayout>} />

      <Route path="/admin/login" component={AdminLoginPage} />
      <Route path="/admin" component={() => <AdminLayout><AdminDashboardPage /></AdminLayout>} />
      <Route path="/admin/listings" component={() => <AdminLayout><AdminListingsPage /></AdminLayout>} />
      <Route path="/admin/listings/new" component={() => <AdminLayout><ListingFormPage mode="create" /></AdminLayout>} />
      <Route path="/admin/listings/:id/edit" component={() => <AdminLayout><ListingFormPage mode="edit" /></AdminLayout>} />

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
