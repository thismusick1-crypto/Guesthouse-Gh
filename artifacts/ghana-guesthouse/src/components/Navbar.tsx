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
    <header className="bg-[hsl(220,80%,15%)] text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-[hsl(214,89%,52%)] flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
              GH
            </div>
            <div className="flex flex-col leading-none">
              <span className="text-white font-bold text-base tracking-tight group-hover:text-[hsl(38,92%,65%)] transition-colors">
                Guesthouse Gh
              </span>
              <span className="text-white/45 text-[10px] font-normal tracking-wider uppercase">Ghana Directory</span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-0.5" aria-label="Main navigation">
            {links.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  location === href
                    ? "bg-[hsl(214,89%,52%)] text-white"
                    : "text-white/75 hover:bg-white/10 hover:text-white"
                }`}
                data-testid={`nav-link-${label.toLowerCase()}`}
              >
                {label}
              </Link>
            ))}
          </nav>

          <Link
            href="/admin"
            className="text-xs text-white/35 hover:text-white/65 transition-colors"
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
                  ? "bg-[hsl(214,89%,52%)] text-white"
                  : "text-white/65 hover:bg-white/10"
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
