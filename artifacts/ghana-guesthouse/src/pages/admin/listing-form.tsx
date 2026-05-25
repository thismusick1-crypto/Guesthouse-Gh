import { useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  useCreateGuesthouse,
  useUpdateGuesthouse,
  useGetGuesthouse,
  getGetGuesthouseQueryKey,
  getListGuesthousesQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

const REGIONS = [
  "Greater Accra", "Ashanti", "Central", "Western", "Eastern", "Volta",
  "Northern", "Upper East", "Upper West", "Bono", "Bono East", "Ahafo",
  "Savannah", "North East", "Oti", "Western North",
];

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  region: z.string().min(1, "Region is required"),
  city: z.string().min(1, "City is required"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  phone: z.string().min(1, "Phone is required"),
  whatsapp: z.string().optional(),
  pricePerNight: z.coerce.number().min(0, "Price must be positive"),
  rating: z.coerce.number().min(0).max(5),
  featured: z.boolean(),
  imagesRaw: z.string().optional(),
  amenitiesRaw: z.string().optional(),
  latitude: z.coerce.number().optional().or(z.literal("")),
  longitude: z.coerce.number().optional().or(z.literal("")),
});
type FormData = z.infer<typeof schema>;

interface Props {
  mode: "create" | "edit";
}

export default function ListingFormPage({ mode }: Props) {
  const params = useParams<{ id?: string }>();
  const id = params.id ? Number(params.id) : undefined;
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const { data: existing } = useGetGuesthouse(id!, {
    query: { enabled: mode === "edit" && !!id, queryKey: getGetGuesthouseQueryKey(id!) },
  });

  const createMutation = useCreateGuesthouse();
  const updateMutation = useUpdateGuesthouse();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      rating: 0,
      featured: false,
    },
  });

  useEffect(() => {
    if (existing && mode === "edit") {
      reset({
        name: existing.name,
        region: existing.region,
        city: existing.city,
        description: existing.description,
        phone: existing.phone,
        whatsapp: existing.whatsapp ?? "",
        pricePerNight: existing.pricePerNight,
        rating: existing.rating,
        featured: existing.featured,
        imagesRaw: existing.images.join("\n"),
        amenitiesRaw: existing.amenities.join("\n"),
        latitude: existing.latitude ?? undefined,
        longitude: existing.longitude ?? undefined,
      });
    }
  }, [existing, mode, reset]);

  function onSubmit(data: FormData) {
    const images = data.imagesRaw
      ? data.imagesRaw.split("\n").map((s) => s.trim()).filter(Boolean)
      : [];
    const amenities = data.amenitiesRaw
      ? data.amenitiesRaw.split("\n").map((s) => s.trim()).filter(Boolean)
      : [];

    const payload = {
      name: data.name,
      region: data.region,
      city: data.city,
      description: data.description,
      phone: data.phone,
      whatsapp: data.whatsapp || undefined,
      pricePerNight: data.pricePerNight,
      rating: data.rating,
      featured: data.featured,
      images,
      amenities,
      latitude: data.latitude ? Number(data.latitude) : undefined,
      longitude: data.longitude ? Number(data.longitude) : undefined,
    };

    if (mode === "create") {
      createMutation.mutate(
        { data: payload },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListGuesthousesQueryKey() });
            setLocation("/admin/listings");
          },
        }
      );
    } else if (id) {
      updateMutation.mutate(
        { id, data: payload },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListGuesthousesQueryKey() });
            queryClient.invalidateQueries({ queryKey: getGetGuesthouseQueryKey(id) });
            setLocation("/admin/listings");
          },
        }
      );
    }
  }

  const isLoading = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">
          {mode === "create" ? "Add New Listing" : "Edit Listing"}
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          {mode === "create" ? "Add a new guesthouse to the directory" : `Editing: ${existing?.name ?? ""}`}
        </p>
      </div>

      {(createMutation.isError || updateMutation.isError) && (
        <div className="bg-destructive/10 border border-destructive/30 text-destructive text-sm px-4 py-3 rounded-lg mb-6">
          An error occurred. Please check the form and try again.
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" data-testid="form-listing">
        <div className="bg-card border border-card-border rounded-xl p-6 space-y-4">
          <h2 className="font-semibold text-foreground text-sm uppercase tracking-wider text-muted-foreground">Basic Info</h2>

          <div>
            <label className="block text-sm font-semibold text-foreground mb-1.5">Guesthouse Name *</label>
            <input {...register("name")} className="w-full border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(43,74%,42%)]" data-testid="input-name" />
            {errors.name && <p className="text-destructive text-xs mt-1">{errors.name.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">Region *</label>
              <select {...register("region")} className="w-full border border-border rounded-lg px-3 py-2.5 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-[hsl(43,74%,42%)]" data-testid="select-region">
                <option value="">Select region</option>
                {REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
              {errors.region && <p className="text-destructive text-xs mt-1">{errors.region.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">City *</label>
              <input {...register("city")} className="w-full border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(43,74%,42%)]" data-testid="input-city" />
              {errors.city && <p className="text-destructive text-xs mt-1">{errors.city.message}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-foreground mb-1.5">Description *</label>
            <textarea {...register("description")} rows={4} className="w-full border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(43,74%,42%)] resize-none" data-testid="textarea-description" />
            {errors.description && <p className="text-destructive text-xs mt-1">{errors.description.message}</p>}
          </div>
        </div>

        <div className="bg-card border border-card-border rounded-xl p-6 space-y-4">
          <h2 className="font-semibold text-foreground text-sm uppercase tracking-wider text-muted-foreground">Contact & Pricing</h2>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">Phone *</label>
              <input {...register("phone")} type="tel" className="w-full border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(43,74%,42%)]" data-testid="input-phone" />
              {errors.phone && <p className="text-destructive text-xs mt-1">{errors.phone.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">WhatsApp</label>
              <input {...register("whatsapp")} type="tel" placeholder="+233..." className="w-full border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(43,74%,42%)]" data-testid="input-whatsapp" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">Price per Night (GHS) *</label>
              <input {...register("pricePerNight")} type="number" min="0" step="0.01" className="w-full border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(43,74%,42%)]" data-testid="input-price" />
              {errors.pricePerNight && <p className="text-destructive text-xs mt-1">{errors.pricePerNight.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">Rating (0–5)</label>
              <input {...register("rating")} type="number" min="0" max="5" step="0.1" className="w-full border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(43,74%,42%)]" data-testid="input-rating" />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <input {...register("featured")} type="checkbox" id="featured" className="w-4 h-4 accent-[hsl(43,74%,42%)]" data-testid="checkbox-featured" />
            <label htmlFor="featured" className="text-sm font-semibold text-foreground">Mark as Featured</label>
          </div>
        </div>

        <div className="bg-card border border-card-border rounded-xl p-6 space-y-4">
          <h2 className="font-semibold text-foreground text-sm uppercase tracking-wider text-muted-foreground">Images & Amenities</h2>

          <div>
            <label className="block text-sm font-semibold text-foreground mb-1.5">Image URLs (one per line)</label>
            <textarea {...register("imagesRaw")} rows={3} placeholder="https://example.com/image1.jpg&#10;https://example.com/image2.jpg" className="w-full border border-border rounded-lg px-3 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[hsl(43,74%,42%)] resize-none" data-testid="textarea-images" />
          </div>

          <div>
            <label className="block text-sm font-semibold text-foreground mb-1.5">Amenities (one per line)</label>
            <textarea {...register("amenitiesRaw")} rows={4} placeholder="Free WiFi&#10;Air Conditioning&#10;Breakfast Included" className="w-full border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(43,74%,42%)] resize-none" data-testid="textarea-amenities" />
          </div>
        </div>

        <div className="bg-card border border-card-border rounded-xl p-6 space-y-4">
          <h2 className="font-semibold text-foreground text-sm uppercase tracking-wider text-muted-foreground">Location (optional)</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">Latitude</label>
              <input {...register("latitude")} type="number" step="any" placeholder="e.g. 5.6037" className="w-full border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(43,74%,42%)]" data-testid="input-latitude" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">Longitude</label>
              <input {...register("longitude")} type="number" step="any" placeholder="e.g. -0.1870" className="w-full border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(43,74%,42%)]" data-testid="input-longitude" />
            </div>
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={isLoading}
            className="bg-[hsl(43,74%,42%)] hover:bg-[hsl(43,74%,36%)] disabled:opacity-60 text-white font-bold px-8 py-3 rounded-xl transition-colors"
            data-testid="button-submit"
          >
            {isLoading ? "Saving..." : mode === "create" ? "Add Listing" : "Save Changes"}
          </button>
          <button
            type="button"
            onClick={() => setLocation("/admin/listings")}
            className="border border-border text-muted-foreground hover:text-foreground px-6 py-3 rounded-xl transition-colors"
            data-testid="button-cancel"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
