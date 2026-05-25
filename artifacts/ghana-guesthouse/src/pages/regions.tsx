import { useListRegions } from "@workspace/api-client-react";
import { Link } from "wouter";

export default function RegionsPage() {
  const { data: regions, isLoading } = useListRegions();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-foreground">Browse by Region</h1>
        <p className="text-muted-foreground mt-2">
          Ghana has beautiful guesthouses in every region. Choose a region to explore.
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-card border border-card-border rounded-xl p-4 sm:p-6 animate-pulse">
              <div className="h-5 bg-muted rounded w-2/3 mb-3" />
              <div className="h-3 bg-muted rounded w-1/3 mb-4" />
              <div className="flex flex-wrap gap-2">
                <div className="h-6 bg-muted rounded-full w-16" />
                <div className="h-6 bg-muted rounded-full w-20" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
          {regions?.map((r) => (
            <div
              key={r.name}
              className="bg-card border border-card-border rounded-xl p-4 sm:p-6 hover:shadow-md transition-shadow"
              data-testid={`card-region-${r.name}`}
            >
              <Link href={`/guesthouses?region=${encodeURIComponent(r.name)}`}>
                <h2 className="text-base sm:text-xl font-bold text-foreground hover:text-[hsl(43,74%,42%)] transition-colors mb-1">
                  {r.name}
                </h2>
              </Link>
              <p className="text-muted-foreground text-sm mb-4">
                {r.count} {r.count === 1 ? "guesthouse" : "guesthouses"} available
              </p>

              {r.cities && r.cities.length > 0 && (
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-2">Cities</p>
                  <div className="flex flex-wrap gap-2">
                    {r.cities.map((city) => (
                      <Link
                        key={city}
                        href={`/guesthouses?region=${encodeURIComponent(r.name)}&city=${encodeURIComponent(city)}`}
                        className="bg-muted hover:bg-[hsl(43,74%,42%)] hover:text-white text-muted-foreground text-xs px-3 py-1 rounded-full transition-colors"
                        data-testid={`link-city-${city}`}
                      >
                        {city}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              <Link
                href={`/guesthouses?region=${encodeURIComponent(r.name)}`}
                className="inline-block mt-4 text-[hsl(43,74%,42%)] text-sm font-semibold hover:underline"
                data-testid={`link-region-browse-${r.name}`}
              >
                Browse {r.name} &rarr;
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
