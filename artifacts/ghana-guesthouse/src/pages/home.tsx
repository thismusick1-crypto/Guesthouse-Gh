import { useState } from "react";
import { useLocation } from "wouter";
import { useListFeaturedGuesthouses, useListRegions } from "@workspace/api-client-react";
import GuesthouseCard from "@/components/GuesthouseCard";
import { Link } from "wouter";

export default function HomePage() {
  const [search, setSearch] = useState("");
  const [region, setRegion] = useState("");
  const [, setLocation] = useLocation();

  const { data: featured, isLoading: loadingFeatured } = useListFeaturedGuesthouses();
  const { data: regions } = useListRegions();

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (region) params.set("region", region);
    if (search) params.set("city", search);
    setLocation(`/guesthouses?${params.toString()}`);
  }

  return (
    <div>
      {/* Hero */}
      <section
        className="relative min-h-[520px] flex items-center justify-center overflow-hidden"
        style={{
          background: "linear-gradient(135deg, hsl(152,46%,14%) 0%, hsl(152,46%,22%) 60%, hsl(43,74%,35%) 100%)",
        }}
      >
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `url("https://images.unsplash.com/photo-1589825369496-09ec0dca3e50?w=1600")`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div className="relative z-10 text-center px-4 max-w-3xl mx-auto">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white leading-tight mb-4">
            Find Your Perfect{" "}
            <span className="text-[hsl(43,74%,60%)]">Guesthouse</span>
            <br />in Ghana
          </h1>
          <p className="text-white/75 text-lg mb-10 max-w-xl mx-auto leading-relaxed">
            Browse hundreds of trusted guesthouses across all regions of Ghana. Book your stay, call directly, or chat on WhatsApp.
          </p>

          <form
            onSubmit={handleSearch}
            className="bg-white rounded-xl shadow-xl p-3 flex flex-col sm:flex-row gap-3 max-w-2xl mx-auto"
            data-testid="form-hero-search"
          >
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by city..."
              className="flex-1 px-4 py-2.5 rounded-lg border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(43,74%,42%)]"
              data-testid="input-hero-search"
            />
            <select
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="px-4 py-2.5 rounded-lg border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(43,74%,42%)] bg-white"
              data-testid="select-hero-region"
            >
              <option value="">All Regions</option>
              {regions?.map((r) => (
                <option key={r.name} value={r.name}>{r.name}</option>
              ))}
            </select>
            <button
              type="submit"
              className="bg-[hsl(43,74%,42%)] hover:bg-[hsl(43,74%,36%)] text-white font-semibold px-6 py-2.5 rounded-lg transition-colors whitespace-nowrap"
              data-testid="button-hero-search"
            >
              Search
            </button>
          </form>
        </div>
      </section>

      {/* Featured */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Featured Guesthouses</h2>
            <p className="text-muted-foreground text-sm mt-1">Handpicked top-rated stays across Ghana</p>
          </div>
          <Link
            href="/guesthouses"
            className="text-[hsl(43,74%,42%)] hover:text-[hsl(43,74%,32%)] text-sm font-semibold transition-colors"
            data-testid="link-view-all"
          >
            View all &rarr;
          </Link>
        </div>

        {loadingFeatured ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-card border border-card-border rounded-xl overflow-hidden animate-pulse">
                <div className="h-52 bg-muted" />
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-muted rounded w-3/4" />
                  <div className="h-3 bg-muted rounded w-1/2" />
                  <div className="h-3 bg-muted rounded w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {featured?.map((g) => (
              <GuesthouseCard key={g.id} guesthouse={g} />
            ))}
          </div>
        )}
      </section>

      {/* Regions */}
      <section className="bg-[hsl(152,46%,18%)] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-white mb-2">Browse by Region</h2>
          <p className="text-white/60 text-sm mb-8">Discover guesthouses in every corner of Ghana</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {regions?.map((r) => (
              <Link
                key={r.name}
                href={`/guesthouses?region=${encodeURIComponent(r.name)}`}
                className="bg-white/10 hover:bg-[hsl(43,74%,42%)] border border-white/20 rounded-xl p-4 transition-all group"
                data-testid={`card-region-${r.name}`}
              >
                <div className="text-white font-semibold text-sm group-hover:text-white">{r.name}</div>
                <div className="text-white/60 text-xs mt-1 group-hover:text-white/80">
                  {r.count} {r.count === 1 ? "guesthouse" : "guesthouses"}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 text-center bg-[hsl(48,20%,97%)]">
        <div className="max-w-2xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-foreground mb-3">Ready to Explore Ghana?</h2>
          <p className="text-muted-foreground mb-6">Browse our full directory of verified guesthouses with direct contact details.</p>
          <Link
            href="/guesthouses"
            className="inline-block bg-[hsl(43,74%,42%)] hover:bg-[hsl(43,74%,36%)] text-white font-bold px-8 py-3 rounded-xl transition-colors shadow-md"
            data-testid="link-browse-all"
          >
            Browse All Guesthouses
          </Link>
        </div>
      </section>
    </div>
  );
}
