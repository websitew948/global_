import { useState } from "react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListLoads, useCreateLoad, useListVehicleLocations,
  getListLoadsQueryKey,
} from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import {
  Package, MapPin, TrendingUp, Clock, CheckCircle2, Plus, ArrowRight,
  Navigation, Truck, Globe, FileText, DollarSign, Wallet,
} from "lucide-react";

const STATUS_CFG: Record<string, { label: string; cls: string }> = {
  pending:    { label: "Pending",    cls: "bg-amber-500/15 text-amber-400 border-amber-500/25"    },
  assigned:   { label: "Assigned",   cls: "bg-blue-500/15 text-blue-400 border-blue-500/25"      },
  in_transit: { label: "In Transit", cls: "bg-violet-500/15 text-violet-400 border-violet-500/25" },
  delivered:  { label: "Delivered",  cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25" },
  cancelled:  { label: "Cancelled",  cls: "bg-white/5 text-white/30 border-white/10"              },
};

function WorldMap({ vehicles }: { vehicles: any[] }) {
  const pins = vehicles.slice(0, 8).map((v, i) => ({
    x: 80 + (i * 73) % 460,
    y: 60 + (i * 47) % 160,
    moving: v.status === "in_transit",
    label: `V${v.vehicleId || i + 1}`,
  }));
  return (
    <svg viewBox="0 0 600 260" className="w-full rounded-xl" style={{ minHeight: 160 }}>
      <rect width="600" height="260" rx="12" fill="hsl(222 45% 7%)" />
      {[0,1,2,3,4,5].map(i => (
        <line key={`h${i}`} x1="0" y1={40 + i * 36} x2="600" y2={40 + i * 36} stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
      ))}
      {[0,1,2,3,4,5,6,7].map(i => (
        <line key={`v${i}`} x1={70 + i * 68} y1="0" x2={70 + i * 68} y2="260" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
      ))}
      <text x="300" y="140" textAnchor="middle" fontSize="11" fill="rgba(255,255,255,0.06)" fontWeight="700" letterSpacing="4">WORLD MAP</text>
      {pins.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r={p.moving ? 7 : 5} fill={p.moving ? "#3b82f6" : "#6b7280"} opacity={0.9} />
          <circle cx={p.x} cy={p.y} r={p.moving ? 13 : 10} fill={p.moving ? "#3b82f6" : "#6b7280"} opacity={0.12} />
          <text x={p.x} y={p.y - 13} textAnchor="middle" fontSize="8" fill="rgba(255,255,255,0.5)" fontWeight="600">{p.label}</text>
        </g>
      ))}
      {vehicles.length === 0 && (
        <text x="300" y="135" textAnchor="middle" fontSize="11" fill="rgba(255,255,255,0.2)">No active vehicles</text>
      )}
    </svg>
  );
}

export default function ShipperDashboard() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<any>();

  const { data: loads, isLoading } = useListLoads();
  const { data: locations } = useListVehicleLocations();

  const createMutation = useCreateLoad({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListLoadsQueryKey() });
        toast({ title: "Shipment created", description: "Your load has been posted to the network." });
        setOpen(false);
        reset();
      },
      onError: (err: any) => toast({ title: "Error", description: err?.message, variant: "destructive" }),
    },
  });

  const allLoads = (loads as any)?.data || [];
  const locationList = Array.isArray(locations) ? locations : [];

  const stats = {
    total:     allLoads.length,
    pending:   allLoads.filter((l: any) => l.status === "pending").length,
    inTransit: allLoads.filter((l: any) => l.status === "in_transit").length,
    delivered: allLoads.filter((l: any) => l.status === "delivered").length,
  };

  const totalSpend = allLoads.reduce((s: number, l: any) => s + (Number(l.rate) || 0), 0);

  const onSubmit = (values: any) => {
    createMutation.mutate({
      data: {
        originCity: values.originCity,
        originState: values.originState || "TX",
        destinationCity: values.destinationCity,
        destinationState: values.destinationState || "TX",
        commodity: values.commodity,
        weight: values.weight ? Number(values.weight) : undefined,
        rate: values.rate ? Number(values.rate) : undefined,
        pickupDate: values.pickupDate || undefined,
        deliveryDate: values.deliveryDate || undefined,
        notes: values.specialInstructions || undefined,
      },
    });
  };

  const KPI_STYLES = [
    { color: "text-blue-400",    grad: "from-blue-500/10 to-transparent",    border: "border-blue-500/15"    },
    { color: "text-amber-400",   grad: "from-amber-500/10 to-transparent",   border: "border-amber-500/15"   },
    { color: "text-violet-400",  grad: "from-violet-500/10 to-transparent",  border: "border-violet-500/15"  },
    { color: "text-emerald-400", grad: "from-emerald-500/10 to-transparent", border: "border-emerald-500/15" },
  ];

  const kpis = [
    { label: "Total Shipments", value: stats.total,     icon: Package,      idx: 0 },
    { label: "Pending",         value: stats.pending,   icon: Clock,        idx: 1 },
    { label: "In Transit",      value: stats.inTransit, icon: TrendingUp,   idx: 2 },
    { label: "Delivered",       value: stats.delivered, icon: CheckCircle2, idx: 3 },
  ];

  const quickActions = [
    { label: "Track Shipment",  href: "/shipment-tracking", icon: Navigation, cls: "bg-blue-500/15 hover:bg-blue-500/25 text-blue-400 border border-blue-500/20"     },
    { label: "Live Map",        href: "/tracking",          icon: MapPin,     cls: "bg-violet-500/15 hover:bg-violet-500/25 text-violet-400 border border-violet-500/20" },
    { label: "Documents",       href: "/documents",         icon: FileText,   cls: "bg-teal-500/15 hover:bg-teal-500/25 text-teal-400 border border-teal-500/20"      },
    { label: "Banking",         href: "/banking",           icon: Wallet,     cls: "bg-amber-500/15 hover:bg-amber-500/25 text-amber-400 border border-amber-500/20"  },
    { label: "Live Rates",      href: "/currency",          icon: Globe,      cls: "bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/20" },
    { label: "All Loads",       href: "/loads",             icon: Package,    cls: "bg-white/5 hover:bg-white/10 text-white/60 border border-white/10"                },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-bold text-foreground">Shipper Portal</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Welcome back, <span className="text-blue-400 font-semibold">{user?.firstName} {user?.lastName}</span>
            {totalSpend > 0 && <span className="ml-2 text-emerald-400">${totalSpend.toLocaleString()} total spent</span>}
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-blue-500 hover:bg-blue-600 text-white gap-1.5 text-xs h-8 px-4 shadow-lg shadow-blue-500/25">
              <Plus className="h-3.5 w-3.5" /> New Shipment
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-sm font-bold">Create New Shipment</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3 mt-2">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs">Origin City *</Label>
                  <Input {...register("originCity", { required: true })} placeholder="Houston" className="h-8 text-xs" />
                  {errors.originCity && <p className="text-[10px] text-red-400">Required</p>}
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Origin State</Label>
                  <Input {...register("originState")} placeholder="TX" className="h-8 text-xs" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs">Destination City *</Label>
                  <Input {...register("destinationCity", { required: true })} placeholder="Dallas" className="h-8 text-xs" />
                  {errors.destinationCity && <p className="text-[10px] text-red-400">Required</p>}
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Destination State</Label>
                  <Input {...register("destinationState")} placeholder="TX" className="h-8 text-xs" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs">Commodity *</Label>
                  <Input {...register("commodity", { required: true })} placeholder="Electronics, Food..." className="h-8 text-xs" />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Weight (lbs)</Label>
                  <Input {...register("weight")} type="number" placeholder="40000" className="h-8 text-xs" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs">Offered Rate ($)</Label>
                  <Input {...register("rate")} type="number" placeholder="2500" className="h-8 text-xs" />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Pickup Date</Label>
                  <Input {...register("pickupDate")} type="date" className="h-8 text-xs" />
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Delivery Date</Label>
                <Input {...register("deliveryDate")} type="date" className="h-8 text-xs" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Special Instructions</Label>
                <Input {...register("specialInstructions")} placeholder="Fragile, temperature controlled..." className="h-8 text-xs" />
              </div>
              <Button type="submit" size="sm" className="w-full bg-blue-500 hover:bg-blue-600 text-white text-xs shadow-lg shadow-blue-500/25" disabled={createMutation.isPending}>
                {createMutation.isPending ? "Creating..." : "Create Shipment"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* KPI */}
      <div className="grid gap-3 grid-cols-2 sm:grid-cols-4">
        {kpis.map((k) => {
          const s = KPI_STYLES[k.idx];
          return (
            <div key={k.label} className={`rounded-xl border ${s.border} bg-gradient-to-br ${s.grad} p-3.5`}>
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/5 mb-2.5">
                <k.icon className={`h-3.5 w-3.5 ${s.color}`} />
              </div>
              <p className="text-[10px] text-muted-foreground">{k.label}</p>
              {isLoading
                ? <Skeleton className="h-6 w-10 mt-1 bg-white/10" />
                : <p className="text-xl font-black text-foreground mt-0.5">{k.value}</p>}
            </div>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Shipments Table */}
        <div className="lg:col-span-2 rounded-xl border border-border bg-card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <p className="text-sm font-semibold text-foreground">My Shipments</p>
            <Link href="/loads" className="flex items-center gap-1 text-[11px] text-blue-400 hover:text-blue-300 font-medium transition-colors">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {isLoading ? (
            <div className="space-y-2 p-4">{[1,2,3].map(i => <Skeleton key={i} className="h-12 w-full bg-white/5" />)}</div>
          ) : allLoads.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 gap-3">
              <Package className="h-10 w-10 text-white/10" />
              <p className="text-xs text-muted-foreground">No shipments yet</p>
              <Button size="sm" className="bg-blue-500 hover:bg-blue-600 text-white text-xs" onClick={() => setOpen(true)}>
                Create Your First Shipment
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {allLoads.slice(0, 8).map((l: any) => {
                const cfg = STATUS_CFG[l.status] || STATUS_CFG.cancelled;
                return (
                  <Link key={l.id} href="/loads">
                    <div className="flex items-center gap-3 px-5 py-3 hover:bg-white/3 transition-colors cursor-pointer group">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-mono font-bold text-blue-400">{l.loadNumber}</p>
                        <div className="flex items-center gap-1 mt-0.5">
                          <MapPin className="h-2.5 w-2.5 text-muted-foreground/50 shrink-0" />
                          <p className="text-[11px] text-muted-foreground">
                            {l.originCity}, {l.originState} → {l.destinationCity}, {l.destinationState}
                          </p>
                        </div>
                        {l.commodity && <p className="text-[10px] text-muted-foreground/50 mt-0.5">{l.commodity}</p>}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {l.rate && <span className="text-xs font-bold text-emerald-400">${Number(l.rate).toLocaleString()}</span>}
                        <Badge className={`text-[10px] border ${cfg.cls}`}>{cfg.label}</Badge>
                        <ArrowRight className="h-3 w-3 text-white/20 group-hover:text-white/50 transition-colors" />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Right panel */}
        <div className="space-y-4">
          {/* Quick Actions */}
          <div className="rounded-xl border border-border bg-card p-5">
            <p className="text-sm font-semibold text-foreground mb-3">Quick Actions</p>
            <div className="grid grid-cols-2 gap-2">
              {quickActions.map((q) => (
                <Button key={q.label} asChild size="sm" className={`${q.cls} text-[11px] h-9 gap-1.5 rounded-lg font-medium`} variant="ghost">
                  <Link href={q.href}>
                    <q.icon className="h-3.5 w-3.5 shrink-0" />
                    {q.label}
                  </Link>
                </Button>
              ))}
            </div>
          </div>

          {/* Spend summary */}
          <div className="rounded-xl border border-emerald-500/15 bg-gradient-to-br from-emerald-500/8 to-transparent p-4">
            <div className="flex items-center gap-2 mb-3">
              <DollarSign className="h-4 w-4 text-emerald-400" />
              <p className="text-xs font-semibold text-foreground">Freight Spend</p>
            </div>
            <p className="text-2xl font-black text-foreground">${totalSpend.toLocaleString()}</p>
            <p className="text-[11px] text-muted-foreground mt-1">Across {stats.total} shipment{stats.total !== 1 ? "s" : ""}</p>
            <div className="mt-3 space-y-1.5">
              <div className="flex justify-between text-[11px]">
                <span className="text-muted-foreground">Active</span>
                <span className="font-semibold text-violet-400">{stats.inTransit} loads</span>
              </div>
              <div className="flex justify-between text-[11px]">
                <span className="text-muted-foreground">Completed</span>
                <span className="font-semibold text-emerald-400">{stats.delivered} delivered</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Live Map */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div className="flex items-center gap-2">
            <Navigation className="h-4 w-4 text-blue-400" />
            <p className="text-sm font-semibold text-foreground">Live Fleet Map</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <span className="h-2 w-2 rounded-full bg-blue-500 animate-pulse" /> In Transit ({locationList.filter((v: any) => v.status === "in_transit").length})
            </span>
            <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <span className="h-2 w-2 rounded-full bg-muted" /> Idle
            </span>
            <Link href="/tracking" className="text-[11px] text-blue-400 hover:text-blue-300 font-medium transition-colors">
              Full Map →
            </Link>
          </div>
        </div>
        <div className="p-4">
          <WorldMap vehicles={locationList} />
        </div>
      </div>
    </div>
  );
}
