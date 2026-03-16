"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

interface Customer {
  id: string;
  name: string;
}

interface Deal {
  id: string;
  title: string;
  customer_id: string;
  value: number;
  stage: string;
  customers?: { name: string } | null;
  created_at: string;
}

const STAGES = [
  "Lead",
  "Qualified",
  "Proposal",
  "Negotiation",
  "Closed Won",
  "Closed Lost",
];

const stageBadge: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  Lead: "secondary",
  Qualified: "outline",
  Proposal: "outline",
  Negotiation: "outline",
  "Closed Won": "default",
  "Closed Lost": "destructive",
};

const emptyForm = {
  title: "",
  customer_id: "",
  value: "0",
  stage: "Lead",
};

export default function DealsPage() {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const fetchAll = async () => {
    setLoading(true);
    const [dealsRes, cusRes] = await Promise.all([
      fetch("/api/deals"),
      fetch("/api/customers"),
    ]);
    setDeals(await dealsRes.json());
    setCustomers(await cusRes.json());
    setLoading(false);
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const openAdd = () => {
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    await fetch("/api/deals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, value: parseFloat(form.value) || 0 }),
    });
    setSaving(false);
    setDialogOpen(false);
    fetchAll();
  };

  const dealsByStage = (stage: string) =>
    deals.filter((d) => d.stage === stage);

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Deals Pipeline</h1>
        <Button onClick={openAdd}>+ Add Deal</Button>
      </div>

      {loading ? (
        <p className="text-muted-foreground">Loading...</p>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {STAGES.map((stage) => (
            <div key={stage} className="min-w-[200px] flex-shrink-0">
              <div className="flex items-center gap-2 mb-3">
                <h2 className="font-semibold text-sm">{stage}</h2>
                <Badge variant="secondary">{dealsByStage(stage).length}</Badge>
              </div>
              <div className="space-y-2">
                {dealsByStage(stage).map((deal) => (
                  <Card key={deal.id} className="p-0">
                    <CardHeader className="p-3 pb-1">
                      <CardTitle className="text-sm">{deal.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="p-3 pt-0 text-xs text-muted-foreground space-y-1">
                      <p>{deal.customers?.name ?? "—"}</p>
                      <p className="font-medium text-foreground">
                        ${(deal.value ?? 0).toLocaleString()}
                      </p>
                      <Badge variant={stageBadge[deal.stage] ?? "outline"} className="text-xs">
                        {deal.stage}
                      </Badge>
                    </CardContent>
                  </Card>
                ))}
                {dealsByStage(stage).length === 0 && (
                  <p className="text-xs text-muted-foreground text-center py-4">
                    Empty
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Deal</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="customer_id">Customer</Label>
              <select
                id="customer_id"
                value={form.customer_id}
                onChange={(e) => setForm({ ...form, customer_id: e.target.value })}
                className="w-full border rounded-md px-3 py-2 text-sm bg-background"
              >
                <option value="">— Select customer —</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="value">Value ($)</Label>
              <Input
                id="value"
                type="number"
                min="0"
                value={form.value}
                onChange={(e) => setForm({ ...form, value: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="stage">Stage</Label>
              <select
                id="stage"
                value={form.stage}
                onChange={(e) => setForm({ ...form, stage: e.target.value })}
                className="w-full border rounded-md px-3 py-2 text-sm bg-background"
              >
                {STAGES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
