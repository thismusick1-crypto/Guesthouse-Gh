import { useState } from "react";
import { Link } from "wouter";
import {
  useListGuesthouses,
  getListGuesthousesQueryKey,
  useDeleteGuesthouse,
  useToggleFeatured,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

export default function AdminListingsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const { data, isLoading } = useListGuesthouses({ page, limit: 15 });
  const deleteMutation = useDeleteGuesthouse();
  const toggleFeatured = useToggleFeatured();
  const [deletingId, setDeletingId] = useState<number | null>(null);

  function handleDelete(id: number, name: string) {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    setDeletingId(id);
    deleteMutation.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListGuesthousesQueryKey({ page, limit: 15 }) });
          setDeletingId(null);
        },
        onError: () => setDeletingId(null),
      }
    );
  }

  function handleToggleFeatured(id: number, current: boolean) {
    toggleFeatured.mutate(
      { id, data: { featured: !current } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListGuesthousesQueryKey({ page, limit: 15 }) });
        },
      }
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Manage Listings</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {data ? `${data.total} total guesthouses` : "Loading..."}
          </p>
        </div>
        <Link
          href="/admin/listings/new"
          className="bg-[hsl(43,74%,42%)] hover:bg-[hsl(43,74%,36%)] text-white font-semibold px-5 py-2.5 rounded-lg transition-colors text-sm"
          data-testid="link-add-new"
        >
          Add New Listing
        </Link>
      </div>

      <div className="bg-card border border-card-border rounded-xl shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-muted-foreground">Loading listings...</div>
        ) : data?.data.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-muted-foreground mb-4">No listings yet.</p>
            <Link href="/admin/listings/new" className="text-[hsl(43,74%,42%)] font-semibold text-sm">
              Add your first listing
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 border-b border-border">
                <tr>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Name</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden md:table-cell">Location</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden lg:table-cell">Price/Night</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Featured</th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data?.data.map((g) => (
                  <tr key={g.id} className="hover:bg-muted/30 transition-colors" data-testid={`row-listing-${g.id}`}>
                    <td className="px-5 py-3">
                      <div className="font-medium text-foreground">{g.name}</div>
                      <div className="text-xs text-muted-foreground md:hidden">{g.city}, {g.region}</div>
                    </td>
                    <td className="px-5 py-3 text-muted-foreground hidden md:table-cell">
                      {g.city}, {g.region}
                    </td>
                    <td className="px-5 py-3 text-foreground hidden lg:table-cell">
                      GHS {g.pricePerNight.toLocaleString()}
                    </td>
                    <td className="px-5 py-3">
                      <button
                        onClick={() => handleToggleFeatured(g.id, g.featured)}
                        className={`text-xs font-semibold px-2.5 py-1 rounded-full transition-colors ${
                          g.featured
                            ? "bg-[hsl(43,74%,42%)]/15 text-[hsl(43,74%,35%)] hover:bg-[hsl(43,74%,42%)]/25"
                            : "bg-muted text-muted-foreground hover:bg-muted/80"
                        }`}
                        data-testid={`button-toggle-featured-${g.id}`}
                      >
                        {g.featured ? "Featured" : "Set Featured"}
                      </button>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/admin/listings/${g.id}/edit`}
                          className="text-[hsl(43,74%,42%)] hover:underline text-xs font-semibold"
                          data-testid={`link-edit-${g.id}`}
                        >
                          Edit
                        </Link>
                        <button
                          onClick={() => handleDelete(g.id, g.name)}
                          disabled={deletingId === g.id}
                          className="text-destructive hover:underline text-xs font-semibold disabled:opacity-50"
                          data-testid={`button-delete-${g.id}`}
                        >
                          {deletingId === g.id ? "Deleting..." : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {data && data.totalPages > 1 && (
          <div className="px-5 py-4 border-t border-border flex items-center justify-between">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="text-sm text-muted-foreground hover:text-foreground disabled:opacity-40"
            >
              Previous
            </button>
            <span className="text-sm text-muted-foreground">Page {page} of {data.totalPages}</span>
            <button
              onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
              disabled={page === data.totalPages}
              className="text-sm text-muted-foreground hover:text-foreground disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
