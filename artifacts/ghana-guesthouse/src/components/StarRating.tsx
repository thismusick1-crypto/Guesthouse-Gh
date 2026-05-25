interface StarRatingProps {
  rating: number;
  max?: number;
  size?: "sm" | "md";
}

export default function StarRating({ rating, max = 5, size = "md" }: StarRatingProps) {
  const sizeClass = size === "sm" ? "text-xs" : "text-sm";
  return (
    <span className={`inline-flex items-center gap-0.5 ${sizeClass}`} aria-label={`${rating} out of ${max} stars`}>
      {Array.from({ length: max }).map((_, i) => {
        const filled = i < Math.floor(rating);
        const partial = !filled && i < rating;
        return (
          <span
            key={i}
            className={
              filled
                ? "text-[hsl(43,74%,42%)]"
                : partial
                ? "text-[hsl(43,74%,65%)]"
                : "text-gray-300"
            }
          >
            {filled ? "★" : partial ? "★" : "☆"}
          </span>
        );
      })}
      <span className="ml-1 text-muted-foreground font-medium">{rating.toFixed(1)}</span>
    </span>
  );
}
