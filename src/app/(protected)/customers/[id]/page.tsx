import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface Deal {
  id: string;
  title: string;
  value: number;
  stage: string;
  created_at: string;
}

interface Activity {
  id: string;
  type: string;
  description: string;
  activity_date: string;
  created_at: string;
}

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  status: string;
  created_at: string;
  deals: Deal[];
  activities: Activity[];
}

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: customer, error } = await supabase
    .from("customers")
    .select("*, deals(*), activities(*)")
    .eq("id", id)
    .single();

  if (error || !customer) {
    notFound();
  }

  const c = customer as Customer;

  return (
    <div className="p-8 space-y-6">
      <h1 className="text-3xl font-bold">{c.name}</h1>

      {/* Info Card */}
      <Card>
        <CardHeader>
          <CardTitle>Contact Information</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Email</p>
            <p>{c.email ?? "—"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Phone</p>
            <p>{c.phone ?? "—"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Company</p>
            <p>{c.company ?? "—"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Status</p>
            <Badge variant="outline">{c.status}</Badge>
          </div>
        </CardContent>
      </Card>

      {/* Deals */}
      <Card>
        <CardHeader>
          <CardTitle>Deals ({c.deals?.length ?? 0})</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Stage</TableHead>
                <TableHead>Value</TableHead>
                <TableHead>Created</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(c.deals ?? []).map((d) => (
                <TableRow key={d.id}>
                  <TableCell>{d.title}</TableCell>
                  <TableCell>{d.stage}</TableCell>
                  <TableCell>${d.value?.toLocaleString()}</TableCell>
                  <TableCell>
                    {new Date(d.created_at).toLocaleDateString()}
                  </TableCell>
                </TableRow>
              ))}
              {(!c.deals || c.deals.length === 0) && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground">
                    No deals.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Activities Timeline */}
      <Card>
        <CardHeader>
          <CardTitle>Activities ({c.activities?.length ?? 0})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {(c.activities ?? [])
              .sort(
                (a, b) =>
                  new Date(b.activity_date).getTime() -
                  new Date(a.activity_date).getTime()
              )
              .map((act) => (
                <div key={act.id} className="flex gap-4 border-l-2 pl-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="outline">{act.type}</Badge>
                      <span className="text-xs text-muted-foreground">
                        {new Date(act.activity_date).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-sm">{act.description}</p>
                  </div>
                </div>
              ))}
            {(!c.activities || c.activities.length === 0) && (
              <p className="text-muted-foreground text-sm">No activities.</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
