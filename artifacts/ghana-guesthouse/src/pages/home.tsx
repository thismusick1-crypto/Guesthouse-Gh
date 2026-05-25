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
        className="relative min-h-[540px] flex items-center justify-center overflow-hidden"
        style={{
          background: "linear-gradient(135deg, hsl(220,80%,12%) 0%, hsl(220,80%,20%) 55%, hsl(214,89%,38%) 100%)",
        }}
      >
        <div
          className="absolute inset-0 opacity-8"
          style={{
            backgroundImage: `url("https://images.unsplash.com/photo-1589825369496-09ec0dca3e50?w=1600")`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        {/* Decorative overlay pattern */}
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: `radial-gradient(circle at 25% 25%, white 1px, transparent 1px), radial-gradient(circle at 75% 75%, white 1px, transparent 1px)`,
            backgroundSize: "60px 60px",
          }}
        />
        <div className="relative z-10 text-center px-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-[hsl(38,92%,60%)]"></span>
            <span className="text-white/80 text-xs font-medium tracking-wide uppercase">Ghana's #1 Guesthouse Directory</span>
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white leading-tight mb-4">
            Find Your Perfect{" "}
            <span className="text-[hsl(38,92%,65%)]">Guesthouse</span>
            <br />with Guesthouse Gh
          </h1>
          <p className="text-white/70 text-lg mb-10 max-w-xl mx-auto leading-relaxed">
            Browse trusted guesthouses across all regions of Ghana. Call directly or chat on WhatsApp — no booking fees.
          </p>

          <form
            onSubmit={handleSearch}
            className="bg-white rounded-2xl shadow-2xl p-3 flex flex-col sm:flex-row gap-2.5 max-w-2xl mx-auto"
            data-testid="form-hero-search"
          >
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by city or area..."
              className="flex-1 px-4 py-3 rounded-xl border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(214,89%,52%)]"
              data-testid="input-hero-search"
            />
            <select
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="px-4 py-3 rounded-xl border border-border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(214,89%,52%)] bg-white"
              data-testid="select-hero-region"
            >
              <option value="">All Regions</option>
              {regions?.map((r) => (
                <option key={r.name} value={r.name}>{r.name}</option>
              ))}
            </select>
            <button
              type="submit"
              className="bg-[hsl(214,89%,52%)] hover:bg-[hsl(214,89%,45%)] text-white font-semibold px-7 py-3 rounded-xl transition-colors whitespace-nowrap shadow-md"
              data-testid="button-hero-search"
            >
              Search
            </button>
          </form>

          {/* Trust badges */}
          <div className="flex items-center justify-center gap-6 mt-8 text-white/50 text-xs">
            <span>No booking fees</span>
            <span className="w-1 h-1 rounded-full bg-white/30"></span>
            <span>Direct contact</span>
            <span className="w-1 h-1 rounded-full bg-white/30"></span>
            <span>Verified listings</span>
          </div>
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
            className="text-[hsl(214,89%,52%)] hover:text-[hsl(214,89%,40%)] text-sm font-semibold transition-colors"
            data-testid="link-view-all"
          >
            View all &rarr;
          </Link>
        </div>

        {loadingFeatured ? (
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-card border border-card-border rounded-xl overflow-hidden animate-pulse">
                <div className="h-32 sm:h-52 bg-muted" />
                <div className="p-2.5 sm:p-4 space-y-2">
                  <div className="h-3 sm:h-4 bg-muted rounded w-3/4" />
                  <div className="h-2.5 sm:h-3 bg-muted rounded w-1/2" />
                  <div className="h-2.5 sm:h-3 bg-muted rounded w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
            {featured?.map((g) => (
              <GuesthouseCard key={g.id} guesthouse={g} />
            ))}
          </div>
        )}
      </section>

      {/* Browse by region */}
      <section className="bg-[hsl(220,80%,15%)] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-white">Browse by Region</h2>
              <p className="text-white/55 text-sm mt-1">Discover guesthouses in every corner of Ghana</p>
            </div>
            <Link
              href="/regions"
              className="text-[hsl(38,92%,65%)] hover:text-[hsl(38,92%,75%)] text-sm font-semibold transition-colors"
            >
              All regions &rarr;
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {regions?.map((r) => (
              <Link
                key={r.name}
                href={`/guesthouses?region=${encodeURIComponent(r.name)}`}
                className="bg-white/8 hover:bg-[hsl(214,89%,52%)] border border-white/15 rounded-xl p-4 transition-all group"
                data-testid={`card-region-${r.name}`}
              >
                <div className="text-white font-semibold text-sm">{r.name}</div>
                <div className="text-white/50 text-xs mt-1 group-hover:text-white/80">
                  {r.count} {r.count === 1 ? "guesthouse" : "guesthouses"}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Why choose us */}
      <section className="py-16 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-2xl font-bold text-foreground">Why Use Our Directory?</h2>
            <p className="text-muted-foreground mt-2 max-w-xl mx-auto">We make finding the right guesthouse in Ghana simple and free.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { title: "Direct Contact", desc: "Call or WhatsApp the guesthouse directly — no intermediaries, no hidden fees." },
              { title: "Verified Listings", desc: "Every listing is reviewed with real contact details and accurate pricing." },
              { title: "All Regions Covered", desc: "From Greater Accra to Upper East — we cover guesthouses across all of Ghana." },
            ].map((item) => (
              <div key={item.title} className="bg-card border border-card-border rounded-2xl p-6 text-center">
                <div className="w-10 h-10 rounded-xl bg-[hsl(214,89%,52%)] mx-auto mb-4 flex items-center justify-center">
                  <div className="w-3 h-3 rounded-sm bg-white"></div>
                </div>
                <h3 className="font-bold text-foreground mb-2">{item.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 text-center bg-[hsl(210,25%,96%)]">
        <div className="max-w-2xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-foreground mb-3">Ready to Explore Ghana?</h2>
          <p className="text-muted-foreground mb-6">Browse our full directory of verified guesthouses with direct contact details.</p>
          <Link
            href="/guesthouses"
            className="inline-block bg-[hsl(214,89%,52%)] hover:bg-[hsl(214,89%,45%)] text-white font-bold px-8 py-3.5 rounded-xl transition-colors shadow-md"
            data-testid="link-browse-all"
          >
            Browse All Guesthouses
          </Link>
        </div>
      </section>
    </div>
  );
}
