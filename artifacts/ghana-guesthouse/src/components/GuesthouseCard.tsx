import { Link } from "wouter";
import StarRating from "./StarRating";

interface Guesthouse {
  id: number;
  name: string;
  region: string;
  city: string;
  phone: string;
  whatsapp?: string | null;
  pricePerNight: number;
  rating: number;
  featured: boolean;
  images: string[];
  description: string;
}

interface GuesthouseCardProps {
  guesthouse: Guesthouse;
}

export default function GuesthouseCard({ guesthouse }: GuesthouseCardProps) {
  const img = guesthouse.images[0] ?? "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600";

  return (
    <article
      className="bg-card border border-card-border rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 group"
      data-testid={`card-guesthouse-${guesthouse.id}`}
    >
      <Link href={`/guesthouses/${guesthouse.id}`} className="block">
        <div className="relative overflow-hidden h-52">
          <img
            src={img}
            alt={guesthouse.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
          {guesthouse.featured && (
            <span className="absolute top-3 left-3 bg-[hsl(38,92%,50%)] text-white text-xs font-semibold px-2.5 py-1 rounded-full shadow">
              Featured
            </span>
          )}
          <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/50 to-transparent h-16" />
        </div>
        <div className="p-4">
          <h3 className="font-bold text-foreground text-base leading-snug group-hover:text-[hsl(214,89%,52%)] transition-colors">
            {guesthouse.name}
          </h3>
          <p className="text-muted-foreground text-sm mt-1">
            {guesthouse.city}, {guesthouse.region}
          </p>
          <div className="mt-2">
            <StarRating rating={guesthouse.rating} size="sm" />
          </div>
          <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{guesthouse.description}</p>
          <div className="mt-3 flex items-center justify-between">
            <span className="text-[hsl(214,89%,45%)] font-bold text-base">
              GHS {guesthouse.pricePerNight.toLocaleString()}
              <span className="text-xs font-normal text-muted-foreground"> / night</span>
            </span>
          </div>
        </div>
      </Link>
      <div className="px-4 pb-4 flex gap-2">
        <a
          href={`tel:${guesthouse.phone}`}
          className="flex-1 bg-[hsl(214,89%,52%)] hover:bg-[hsl(214,89%,45%)] text-white text-sm font-semibold text-center py-2 rounded-lg transition-colors"
          data-testid={`button-call-${guesthouse.id}`}
        >
          Call Now
        </a>
        {guesthouse.whatsapp && (
          <a
            href={`https://wa.me/${guesthouse.whatsapp.replace(/\D/g, "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 border border-[hsl(214,89%,52%)] text-[hsl(214,89%,52%)] hover:bg-[hsl(214,89%,52%)] hover:text-white text-sm font-semibold text-center py-2 rounded-lg transition-colors"
            data-testid={`button-whatsapp-${guesthouse.id}`}
          >
            WhatsApp
          </a>
        )}
      </div>
    </article>
  );
}
