import { Link, useLocation } from "wouter";

export default function Navbar() {
  const [location] = useLocation();

  const links = [
    { href: "/", label: "Home" },
    { href: "/guesthouses", label: "Browse" },
    { href: "/regions", label: "Regions" },
    { href: "/contact", label: "About" },
  ];

  return (
    <header className="bg-[hsl(152,46%,18%)] text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2 group">
            <span className="text-[hsl(43,74%,55%)] font-bold text-xl tracking-tight group-hover:text-[hsl(43,74%,70%)] transition-colors">
              Ghana Guesthouse
            </span>
            <span className="hidden sm:inline text-white/60 text-sm font-normal">Directory</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            {links.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  location === href
                    ? "bg-[hsl(43,74%,42%)] text-white"
                    : "text-white/80 hover:bg-white/10 hover:text-white"
                }`}
                data-testid={`nav-link-${label.toLowerCase()}`}
              >
                {label}
              </Link>
            ))}
          </nav>

          <Link
            href="/admin"
            className="text-xs text-white/40 hover:text-white/70 transition-colors"
            data-testid="nav-admin"
          >
            Admin
          </Link>
        </div>

        {/* Mobile nav */}
        <div className="md:hidden flex gap-1 pb-2 overflow-x-auto">
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={`px-3 py-1.5 rounded text-xs font-medium whitespace-nowrap transition-colors ${
                location === href
                  ? "bg-[hsl(43,74%,42%)] text-white"
                  : "text-white/70 hover:bg-white/10"
              }`}
            >
              {label}
            </Link>
          ))}
        </div>
      </div>
    </header>
  );
}
