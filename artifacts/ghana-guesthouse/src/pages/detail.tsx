import { useState } from "react";
import { useParams, Link } from "wouter";
import { useGetGuesthouse, getGetGuesthouseQueryKey } from "@workspace/api-client-react";
import StarRating from "@/components/StarRating";

export default function DetailPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const [activeImg, setActiveImg] = useState(0);

  const { data: g, isLoading } = useGetGuesthouse(id, {
    query: { enabled: !!id, queryKey: getGetGuesthouseQueryKey(id) },
  });

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 animate-pulse">
        <div className="h-80 bg-muted rounded-xl mb-6" />
        <div className="h-8 bg-muted rounded w-1/2 mb-3" />
        <div className="h-4 bg-muted rounded w-1/4 mb-6" />
        <div className="space-y-2">
          <div className="h-3 bg-muted rounded" />
          <div className="h-3 bg-muted rounded" />
          <div className="h-3 bg-muted rounded w-3/4" />
        </div>
      </div>
    );
  }

  if (!g) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold text-foreground">Guesthouse not found</h2>
        <Link href="/guesthouses" className="mt-4 inline-block text-[hsl(43,74%,42%)] text-sm font-semibold">
          Back to browse
        </Link>
      </div>
    );
  }

  const images = g.images.length > 0 ? g.images : ["https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800"];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link href="/guesthouses" className="text-[hsl(43,74%,42%)] text-sm font-semibold hover:underline mb-6 inline-block">
        &larr; Back to all guesthouses
      </Link>

      {/* Image gallery */}
      <div className="mb-8">
        <div className="rounded-2xl overflow-hidden h-80 md:h-96 relative">
          <img
            src={images[activeImg]}
            alt={g.name}
            className="w-full h-full object-cover"
            data-testid="img-main"
          />
          {g.featured && (
            <span className="absolute top-4 left-4 bg-[hsl(43,74%,42%)] text-white text-sm font-semibold px-3 py-1 rounded-full">
              Featured
            </span>
          )}
        </div>
        {images.length > 1 && (
          <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
            {images.map((img, i) => (
              <button
                key={i}
                onClick={() => setActiveImg(i)}
                className={`shrink-0 w-20 h-14 rounded-lg overflow-hidden border-2 transition-all ${
                  activeImg === i ? "border-[hsl(43,74%,42%)]" : "border-transparent opacity-60 hover:opacity-100"
                }`}
                data-testid={`button-thumb-${i}`}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main info */}
        <div className="lg:col-span-2 space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-foreground">{g.name}</h1>
            <p className="text-muted-foreground mt-1">{g.city}, {g.region}</p>
            <div className="mt-2">
              <StarRating rating={g.rating} />
            </div>
          </div>

          <div className="border-t border-border pt-6">
            <h2 className="font-bold text-foreground mb-3">About this Guesthouse</h2>
            <p className="text-foreground/80 leading-relaxed">{g.description}</p>
          </div>

          {g.amenities.length > 0 && (
            <div className="border-t border-border pt-6">
              <h2 className="font-bold text-foreground mb-3">Amenities</h2>
              <div className="flex flex-wrap gap-2">
                {g.amenities.map((amenity) => (
                  <span
                    key={amenity}
                    className="bg-[hsl(152,46%,20%)]/10 text-[hsl(152,46%,20%)] border border-[hsl(152,46%,20%)]/20 text-sm px-3 py-1 rounded-full"
                    data-testid={`badge-amenity-${amenity}`}
                  >
                    {amenity}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Google Maps placeholder */}
          {g.latitude && g.longitude && (
            <div className="border-t border-border pt-6">
              <h2 className="font-bold text-foreground mb-3">Location</h2>
              <div className="rounded-xl overflow-hidden border border-border h-56 bg-muted flex items-center justify-center">
                <a
                  href={`https://maps.google.com/?q=${g.latitude},${g.longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[hsl(43,74%,42%)] font-semibold text-sm hover:underline"
                  data-testid="link-maps"
                >
                  View on Google Maps: {g.city}, {g.region}
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Contact sidebar */}
        <aside className="space-y-4">
          <div className="bg-card border border-card-border rounded-2xl p-6 sticky top-20 shadow-sm">
            <div className="text-center mb-5">
              <span className="text-3xl font-bold text-[hsl(152,46%,20%)]">
                GHS {g.pricePerNight.toLocaleString()}
              </span>
              <span className="text-muted-foreground text-sm"> / night</span>
            </div>

            <div className="space-y-3">
              <a
                href={`tel:${g.phone}`}
                className="flex items-center justify-center gap-2 w-full bg-[hsl(152,46%,20%)] hover:bg-[hsl(152,46%,16%)] text-white font-bold py-3 rounded-xl transition-colors"
                data-testid="button-call"
              >
                Call Now
              </a>

              {g.whatsapp && (
                <a
                  href={`https://wa.me/${g.whatsapp.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full border-2 border-[hsl(152,46%,20%)] text-[hsl(152,46%,20%)] hover:bg-[hsl(152,46%,20%)] hover:text-white font-bold py-3 rounded-xl transition-colors"
                  data-testid="button-whatsapp"
                >
                  WhatsApp
                </a>
              )}
            </div>

            <div className="mt-5 border-t border-border pt-5 space-y-2">
              <h3 className="font-semibold text-sm text-foreground">Contact Information</h3>
              <div className="text-sm text-muted-foreground">
                <p className="font-medium text-foreground">{g.name}</p>
                <p>{g.city}, {g.region}</p>
                <p className="mt-1">{g.phone}</p>
                {g.whatsapp && <p className="text-xs">WhatsApp: {g.whatsapp}</p>}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
