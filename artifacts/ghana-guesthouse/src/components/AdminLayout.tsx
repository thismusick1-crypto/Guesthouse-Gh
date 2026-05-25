import { useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useGetAdminSession, getGetAdminSessionQueryKey, useAdminLogout } from "@workspace/api-client-react";
import { clearToken } from "@/lib/auth";
import { useQueryClient } from "@tanstack/react-query";

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const [location, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const { data: session, isLoading } = useGetAdminSession({
    query: { queryKey: getGetAdminSessionQueryKey(), retry: false },
  });

  const logout = useAdminLogout();

  useEffect(() => {
    if (!isLoading && !session?.authenticated) {
      setLocation("/admin/login");
    }
  }, [session, isLoading, setLocation]);

  function handleLogout() {
    logout.mutate(undefined, {
      onSuccess: () => {
        clearToken();
        queryClient.invalidateQueries({ queryKey: getGetAdminSessionQueryKey() });
        setLocation("/admin/login");
      },
    });
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-muted-foreground text-sm">Loading admin...</div>
      </div>
    );
  }

  if (!session?.authenticated) return null;

  const navItems = [
    { href: "/admin", label: "Dashboard" },
    { href: "/admin/listings", label: "Manage Listings" },
    { href: "/admin/listings/new", label: "Add New Listing" },
  ];

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="w-56 bg-[hsl(152,46%,18%)] text-white flex flex-col shrink-0">
        <div className="px-5 py-5 border-b border-white/10">
          <Link href="/" className="text-[hsl(43,74%,55%)] font-bold text-base block leading-tight">
            Ghana Guesthouse
          </Link>
          <p className="text-white/40 text-xs mt-0.5">Admin Panel</p>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={`block px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                location === href
                  ? "bg-[hsl(43,74%,42%)] text-white"
                  : "text-white/70 hover:bg-white/10 hover:text-white"
              }`}
              data-testid={`nav-admin-${label.toLowerCase().replace(/\s+/g, "-")}`}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="px-3 py-4 border-t border-white/10">
          <div className="text-xs text-white/40 mb-2 px-3">Signed in as {session.username}</div>
          <button
            onClick={handleLogout}
            className="w-full text-left px-3 py-2 text-sm text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
            data-testid="button-logout"
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 min-w-0 bg-[hsl(48,20%,97%)]">
        <div className="max-w-5xl mx-auto px-6 py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
