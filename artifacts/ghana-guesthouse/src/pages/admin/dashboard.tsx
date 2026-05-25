import { useGetAdminStats, getGetAdminStatsQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

export default function AdminDashboardPage() {
  const { data: stats, isLoading } = useGetAdminStats({
    query: { queryKey: getGetAdminStatsQueryKey() },
  });

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-muted h-28 rounded-xl" />
          ))}
        </div>
        <div className="bg-muted h-64 rounded-xl" />
      </div>
    );
  }

  const statCards = [
    { label: "Total Listings", value: stats?.totalListings ?? 0, color: "hsl(152,46%,20%)" },
    { label: "Featured", value: stats?.featuredCount ?? 0, color: "hsl(43,74%,42%)" },
    { label: "Avg. Price (GHS)", value: stats?.averagePrice ? `${stats.averagePrice.toFixed(0)}` : "—", color: "hsl(152,35%,35%)" },
    { label: "Avg. Rating", value: stats?.averageRating ? `${stats.averageRating.toFixed(1)} / 5` : "—", color: "hsl(43,60%,55%)" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">Overview of all guesthouse listings</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ label, value, color }) => (
          <div
            key={label}
            className="bg-card border border-card-border rounded-xl p-5 shadow-sm"
            data-testid={`stat-${label.toLowerCase().replace(/\s+/g, "-")}`}
          >
            <div className="text-sm text-muted-foreground font-medium">{label}</div>
            <div className="text-3xl font-bold mt-2" style={{ color }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Region chart */}
      {stats?.regionBreakdown && stats.regionBreakdown.length > 0 && (
        <div className="bg-card border border-card-border rounded-xl p-6 shadow-sm">
          <h2 className="font-bold text-foreground mb-5">Listings by Region</h2>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={stats.regionBreakdown} margin={{ top: 4, right: 16, left: 0, bottom: 40 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(45,20%,88%)" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: "hsl(150,10%,42%)" }}
                angle={-35}
                textAnchor="end"
                interval={0}
              />
              <YAxis tick={{ fontSize: 11, fill: "hsl(150,10%,42%)" }} allowDecimals={false} />
              <Tooltip
                contentStyle={{ borderRadius: 8, border: "1px solid hsl(45,20%,85%)", fontSize: 12 }}
                formatter={(v: number) => [v, "Listings"]}
              />
              <Bar dataKey="count" fill="hsl(43,74%,42%)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Recent listings */}
      {stats?.recentListings && stats.recentListings.length > 0 && (
        <div className="bg-card border border-card-border rounded-xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-border flex items-center justify-between">
            <h2 className="font-bold text-foreground">Recent Listings</h2>
            <Link href="/admin/listings" className="text-[hsl(43,74%,42%)] text-sm font-semibold">
              View all
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Name</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Location</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Price/Night</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Rating</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {stats.recentListings.map((g) => (
                  <tr key={g.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-3 font-medium text-foreground">
                      <Link href={`/admin/listings/${g.id}/edit`} className="hover:text-[hsl(43,74%,42%)]">
                        {g.name}
                      </Link>
                    </td>
                    <td className="px-6 py-3 text-muted-foreground">{g.city}, {g.region}</td>
                    <td className="px-6 py-3 text-foreground">GHS {g.pricePerNight.toLocaleString()}</td>
                    <td className="px-6 py-3 text-foreground">{g.rating.toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
