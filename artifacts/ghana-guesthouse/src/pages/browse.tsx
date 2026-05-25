import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useListGuesthouses, useListRegions } from "@workspace/api-client-react";
import GuesthouseCard from "@/components/GuesthouseCard";

function parseSearch() {
  const params = new URLSearchParams(window.location.search);
  return {
    region: params.get("region") ?? "",
    city: params.get("city") ?? "",
    minPrice: params.get("minPrice") ? Number(params.get("minPrice")) : undefined,
    maxPrice: params.get("maxPrice") ? Number(params.get("maxPrice")) : undefined,
    minRating: params.get("minRating") ? Number(params.get("minRating")) : undefined,
  };
}

export default function BrowsePage() {
  const [, setLocation] = useLocation();
  const initial = parseSearch();
  const [region, setRegion] = useState(initial.region);
  const [city, setCity] = useState(initial.city);
  const [minPrice, setMinPrice] = useState(initial.minPrice?.toString() ?? "");
  const [maxPrice, setMaxPrice] = useState(initial.maxPrice?.toString() ?? "");
  const [minRating, setMinRating] = useState(initial.minRating?.toString() ?? "");
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const { data: regions } = useListRegions();
  const { data, isLoading } = useListGuesthouses({
    region: region || undefined,
    city: city || undefined,
    minPrice: minPrice ? Number(minPrice) : undefined,
    maxPrice: maxPrice ? Number(maxPrice) : undefined,
    minRating: minRating ? Number(minRating) : undefined,
    page,
    limit: 12,
  });

  const activeFilterCount = [region, city, minPrice, maxPrice, minRating].filter(Boolean).length;

  function applyFilters() {
    setPage(1);
    setFiltersOpen(false);
  }

  function clearFilters() {
    setRegion("");
    setCity("");
    setMinPrice("");
    setMaxPrice("");
    setMinRating("");
    setPage(1);
    setLocation("/guesthouses");
    setFiltersOpen(false);
  }

  const filterPanel = (
    <div className="space-y-4">
      <h2 className="font-bold text-foreground mb-1 hidden lg:block">Filter Results</h2>
      <div>
        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5">Region</label>
        <select
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-[hsl(214,89%,52%)]"
          data-testid="select-region"
        >
          <option value="">All Regions</option>
          {regions?.map((r) => (
            <option key={r.name} value={r.name}>{r.name}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5">City</label>
        <input
          type="text"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="e.g. Accra"
          className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-[hsl(214,89%,52%)]"
          data-testid="input-city"
        />
      </div>

      <div>
        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5">Price per Night (GHS)</label>
        <div className="flex gap-2">
          <input
            type="number"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="Min"
            className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-[hsl(214,89%,52%)]"
            data-testid="input-min-price"
          />
          <input
            type="number"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Max"
            className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-[hsl(214,89%,52%)]"
            data-testid="input-max-price"
          />
        </div>
      </div>

      <div>
        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5">Minimum Rating</label>
        <select
          value={minRating}
          onChange={(e) => setMinRating(e.target.value)}
          className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-[hsl(214,89%,52%)]"
          data-testid="select-min-rating"
        >
          <option value="">Any Rating</option>
          <option value="3">3+ Stars</option>
          <option value="3.5">3.5+ Stars</option>
          <option value="4">4+ Stars</option>
          <option value="4.5">4.5+ Stars</option>
        </select>
      </div>

      <button
        onClick={applyFilters}
        className="w-full bg-[hsl(214,89%,52%)] hover:bg-[hsl(214,89%,45%)] text-white font-semibold py-2.5 rounded-lg transition-colors text-sm"
        data-testid="button-apply-filters"
      >
        Apply Filters
      </button>
      <button
        onClick={clearFilters}
        className="w-full border border-border text-muted-foreground hover:text-foreground py-2.5 rounded-lg transition-colors text-sm"
        data-testid="button-clear-filters"
      >
        Clear All
      </button>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10">
      <div className="mb-5 sm:mb-8 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-3xl font-bold text-foreground">Browse Guesthouses</h1>
          <p className="text-muted-foreground text-xs sm:text-sm mt-0.5">
            {data ? `${data.total} guesthouse${data.total !== 1 ? "s" : ""} found` : "Finding guesthouses..."}
          </p>
        </div>

        {/* Mobile filter toggle */}
        <button
          onClick={() => setFiltersOpen((v) => !v)}
          className="lg:hidden flex items-center gap-1.5 border border-border rounded-xl px-3 py-2 text-sm font-semibold text-foreground hover:bg-muted transition-colors relative shrink-0"
          data-testid="button-toggle-filters"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 4h18M7 12h10M11 20h2" />
          </svg>
          Filters
          {activeFilterCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[hsl(214,89%,52%)] text-white text-[10px] font-bold flex items-center justify-center">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* Mobile filter drawer */}
      {filtersOpen && (
        <div className="lg:hidden mb-5 bg-card border border-card-border rounded-2xl p-4 shadow-lg">
          {filterPanel}
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
        {/* Desktop filter sidebar */}
        <aside className="hidden lg:block lg:w-64 shrink-0">
          <div className="bg-card border border-card-border rounded-xl p-5 sticky top-20">
            {filterPanel}
          </div>
        </aside>

        {/* Results grid */}
        <div className="flex-1 min-w-0">
          {isLoading ? (
            <div className="grid grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-6">
              {Array.from({ length: 9 }).map((_, i) => (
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
          ) : data?.data.length === 0 ? (
            <div className="text-center py-16 sm:py-20">
              <div className="text-4xl mb-4 text-muted-foreground">&#9978;</div>
              <h3 className="font-bold text-foreground text-lg">No guesthouses found</h3>
              <p className="text-muted-foreground text-sm mt-2">Try adjusting your filters</p>
              <button onClick={clearFilters} className="mt-4 text-[hsl(214,89%,52%)] text-sm font-semibold">
                Clear filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-6">
                {data?.data.map((g) => (
                  <GuesthouseCard key={g.id} guesthouse={g} />
                ))}
              </div>

              {/* Pagination */}
              {data && data.totalPages > 1 && (
                <div className="mt-8 sm:mt-10 flex items-center justify-center gap-2" data-testid="pagination">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="px-3 sm:px-4 py-2 border border-border rounded-lg text-sm disabled:opacity-40 hover:bg-muted transition-colors"
                    data-testid="button-prev-page"
                  >
                    Previous
                  </button>
                  <span className="text-sm text-muted-foreground">
                    Page {page} of {data.totalPages}
                  </span>
                  <button
                    onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
                    disabled={page === data.totalPages}
                    className="px-3 sm:px-4 py-2 border border-border rounded-lg text-sm disabled:opacity-40 hover:bg-muted transition-colors"
                    data-testid="button-next-page"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
