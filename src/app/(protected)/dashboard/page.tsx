import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function DashboardPage() {
  const supabase = await createClient();

  const [
    { count: totalCustomers },
    { count: activeDeals },
    { data: dealValueData },
    { count: totalActivities },
  ] = await Promise.all([
    supabase.from("customers").select("*", { count: "exact", head: true }),
    supabase
      .from("deals")
      .select("*", { count: "exact", head: true })
      .not("stage", "in", '("Closed Won","Closed Lost")'),
    supabase.from("deals").select("value"),
    supabase.from("activities").select("*", { count: "exact", head: true }),
  ]);

  const totalDealValue = (dealValueData ?? []).reduce(
    (sum: number, d: { value: number }) => sum + (d.value ?? 0),
    0
  );

  const stats = [
    { title: "Total Customers", value: totalCustomers ?? 0 },
    { title: "Active Deals", value: activeDeals ?? 0 },
    {
      title: "Total Deal Value",
      value: `$${totalDealValue.toLocaleString()}`,
    },
    { title: "Activities", value: totalActivities ?? 0 },
  ];

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-8">Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
