import { useEffect, useState, useRef } from "react";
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
import { getToken } from "@/lib/auth";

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

interface UploadedImage {
  objectPath: string;
  preview: string;
  name: string;
}

function ImageUploader({ onImagesUploaded }: { onImagesUploaded: (paths: string[]) => void }) {
  const [uploading, setUploading] = useState(false);
  const [uploads, setUploads] = useState<UploadedImage[]>([]);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFiles(files: FileList) {
    setError(null);
    setUploading(true);
    const newPaths: string[] = [];

    for (const file of Array.from(files)) {
      if (!file.type.startsWith("image/")) continue;
      try {
        const token = getToken();
        const res = await fetch("/api/storage/uploads/request-url", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({ name: file.name, size: file.size, contentType: file.type }),
        });
        if (!res.ok) throw new Error("Failed to get upload URL");
        const { uploadURL, objectPath } = await res.json() as { uploadURL: string; objectPath: string };

        const putRes = await fetch(uploadURL, {
          method: "PUT",
          headers: { "Content-Type": file.type },
          body: file,
        });
        if (!putRes.ok) throw new Error("Upload failed");

        const preview = URL.createObjectURL(file);
        setUploads((prev) => [...prev, { objectPath, preview, name: file.name }]);
        newPaths.push(`/api/storage${objectPath}`);
      } catch (e) {
        setError(`Upload failed for ${file.name}`);
      }
    }

    if (newPaths.length > 0) {
      onImagesUploaded(newPaths);
    }
    setUploading(false);
  }

  function removeUpload(index: number) {
    setUploads((prev) => {
      const next = [...prev];
      next.splice(index, 1);
      return next;
    });
  }

  return (
    <div className="space-y-3">
      <div
        className="border-2 border-dashed border-border rounded-xl p-6 text-center cursor-pointer hover:border-[hsl(214,89%,52%)] hover:bg-[hsl(214,89%,52%)]/5 transition-colors"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const files = e.dataTransfer.files;
          if (files.length > 0) handleFiles(files);
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => e.target.files && handleFiles(e.target.files)}
        />
        <div className="text-muted-foreground text-sm">
          {uploading ? (
            <span className="text-[hsl(214,89%,52%)] font-medium">Uploading...</span>
          ) : (
            <>
              <span className="font-semibold text-[hsl(214,89%,52%)]">Click to upload</span> or drag and drop
              <p className="text-xs mt-1">PNG, JPG, WebP supported</p>
            </>
          )}
        </div>
      </div>

      {error && (
        <p className="text-destructive text-xs">{error}</p>
      )}

      {uploads.length > 0 && (
        <div className="flex gap-2 flex-wrap">
          {uploads.map((u, i) => (
            <div key={i} className="relative w-20 h-20 rounded-lg overflow-hidden border border-border group">
              <img src={u.preview} alt={u.name} className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => removeUpload(i)}
                className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-semibold"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ListingFormPage({ mode }: Props) {
  const params = useParams<{ id?: string }>();
  const id = params.id ? Number(params.id) : undefined;
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const [uploadedImagePaths, setUploadedImagePaths] = useState<string[]>([]);

  const { data: existing } = useGetGuesthouse(id!, {
    query: { enabled: mode === "edit" && !!id, queryKey: getGetGuesthouseQueryKey(id!) },
  });

  const createMutation = useCreateGuesthouse();
  const updateMutation = useUpdateGuesthouse();

  const {
    register,
    handleSubmit,
    reset,
    getValues,
    setValue,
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

  function handleNewUploads(paths: string[]) {
    setUploadedImagePaths((prev) => [...prev, ...paths]);
    const current = getValues("imagesRaw") ?? "";
    const newVal = [...current.split("\n").filter(Boolean), ...paths].join("\n");
    setValue("imagesRaw", newVal);
  }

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

  const isLoading = createMutation.isPending || updateMutation.isPending || isSubmitting;
  const ring = "focus:outline-none focus:ring-2 focus:ring-[hsl(214,89%,52%)]";
  const inputCls = `w-full border border-border rounded-lg px-3 py-2.5 text-sm ${ring}`;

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
        {/* Basic info */}
        <div className="bg-card border border-card-border rounded-xl p-6 space-y-4">
          <h2 className="font-semibold text-muted-foreground text-xs uppercase tracking-wider">Basic Info</h2>
          <div>
            <label className="block text-sm font-semibold text-foreground mb-1.5">Guesthouse Name *</label>
            <input {...register("name")} className={inputCls} data-testid="input-name" />
            {errors.name && <p className="text-destructive text-xs mt-1">{errors.name.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">Region *</label>
              <select {...register("region")} className={`${inputCls} bg-background`} data-testid="select-region">
                <option value="">Select region</option>
                {REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
              {errors.region && <p className="text-destructive text-xs mt-1">{errors.region.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">City *</label>
              <input {...register("city")} className={inputCls} data-testid="input-city" />
              {errors.city && <p className="text-destructive text-xs mt-1">{errors.city.message}</p>}
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-foreground mb-1.5">Description *</label>
            <textarea {...register("description")} rows={4} className={`${inputCls} resize-none`} data-testid="textarea-description" />
            {errors.description && <p className="text-destructive text-xs mt-1">{errors.description.message}</p>}
          </div>
        </div>

        {/* Contact & pricing */}
        <div className="bg-card border border-card-border rounded-xl p-6 space-y-4">
          <h2 className="font-semibold text-muted-foreground text-xs uppercase tracking-wider">Contact & Pricing</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">Phone *</label>
              <input {...register("phone")} type="tel" className={inputCls} data-testid="input-phone" />
              {errors.phone && <p className="text-destructive text-xs mt-1">{errors.phone.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">WhatsApp</label>
              <input {...register("whatsapp")} type="tel" placeholder="+233..." className={inputCls} data-testid="input-whatsapp" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">Price per Night (GHS) *</label>
              <input {...register("pricePerNight")} type="number" min="0" step="0.01" className={inputCls} data-testid="input-price" />
              {errors.pricePerNight && <p className="text-destructive text-xs mt-1">{errors.pricePerNight.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">Rating (0–5)</label>
              <input {...register("rating")} type="number" min="0" max="5" step="0.1" className={inputCls} data-testid="input-rating" />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <input {...register("featured")} type="checkbox" id="featured" className="w-4 h-4 accent-[hsl(214,89%,52%)]" data-testid="checkbox-featured" />
            <label htmlFor="featured" className="text-sm font-semibold text-foreground">Mark as Featured</label>
          </div>
        </div>

        {/* Images */}
        <div className="bg-card border border-card-border rounded-xl p-6 space-y-4">
          <h2 className="font-semibold text-muted-foreground text-xs uppercase tracking-wider">Images</h2>

          <div>
            <label className="block text-sm font-semibold text-foreground mb-2">Upload Photos</label>
            <ImageUploader onImagesUploaded={handleNewUploads} />
            {uploadedImagePaths.length > 0 && (
              <p className="text-xs text-muted-foreground mt-2">{uploadedImagePaths.length} photo{uploadedImagePaths.length !== 1 ? "s" : ""} uploaded</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-foreground mb-1.5">
              Image URLs <span className="text-muted-foreground font-normal text-xs">(one per line — uploaded photos are added automatically)</span>
            </label>
            <textarea
              {...register("imagesRaw")}
              rows={3}
              placeholder="https://example.com/image.jpg"
              className={`${inputCls} font-mono resize-none`}
              data-testid="textarea-images"
            />
          </div>
        </div>

        {/* Amenities */}
        <div className="bg-card border border-card-border rounded-xl p-6 space-y-4">
          <h2 className="font-semibold text-muted-foreground text-xs uppercase tracking-wider">Amenities</h2>
          <div>
            <label className="block text-sm font-semibold text-foreground mb-1.5">Amenities (one per line)</label>
            <textarea {...register("amenitiesRaw")} rows={4} placeholder="Free WiFi&#10;Air Conditioning&#10;Breakfast Included" className={`${inputCls} resize-none`} data-testid="textarea-amenities" />
          </div>
        </div>

        {/* Location */}
        <div className="bg-card border border-card-border rounded-xl p-6 space-y-4">
          <h2 className="font-semibold text-muted-foreground text-xs uppercase tracking-wider">Location (optional)</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">Latitude</label>
              <input {...register("latitude")} type="number" step="any" placeholder="e.g. 5.6037" className={inputCls} data-testid="input-latitude" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">Longitude</label>
              <input {...register("longitude")} type="number" step="any" placeholder="e.g. -0.1870" className={inputCls} data-testid="input-longitude" />
            </div>
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={isLoading}
            className="bg-[hsl(214,89%,52%)] hover:bg-[hsl(214,89%,45%)] disabled:opacity-60 text-white font-bold px-8 py-3 rounded-xl transition-colors"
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
