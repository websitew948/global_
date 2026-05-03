import { useState } from "react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListLoads, useListTachometerReadings, useCreateTachometerReading,
  useListVehicles, getListTachometerReadingsQueryKey,
} from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import {
  Truck, MapPin, Package, Gauge, Fuel, Plus, CheckCircle2, Clock,
  Navigation, ArrowRight, AlertTriangle, ShieldCheck, Thermometer, Activity,
} from "lucide-react";

const STATUS_CFG: Record<string, { label: string; cls: string }> = {
  pending:    { label: "Pending",    cls: "bg-amber-500/15 text-amber-400 border-amber-500/25"    },
  assigned:   { label: "Assigned",   cls: "bg-blue-500/15 text-blue-400 border-blue-500/25"      },
  in_transit: { label: "In Transit", cls: "bg-violet-500/15 text-violet-400 border-violet-500/25" },
  delivered:  { label: "Delivered",  cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25" },
};

function HosBar({ used, max, label, color }: { used: number; max: number; label: string; color: string }) {
  const pct = Math.min(100, (used / max) * 100);
  const remaining = Math.max(0, max - used);
  const toHM = (m: number) => `${Math.floor(m / 60)}h ${m % 60}m`;
  const barColor = pct >= 100 ? "bg-red-500" : pct >= 85 ? "bg-amber-500" : color;
  const textColor = pct >= 100 ? "text-red-400" : pct >= 85 ? "text-amber-400" : "text-foreground";
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-[11px] text-muted-foreground">{label}</span>
        <span className={`text-[11px] font-semibold ${textColor}`}>{toHM(remaining)} remaining</span>
      </div>
      <div className="h-2.5 w-full rounded-full bg-white/8 overflow-hidden">
        <div className={`h-2.5 rounded-full transition-all ${barColor}`} style={{ width: `${pct}%` }} />
      </div>
      <div className="flex justify-between text-[10px] text-muted-foreground/60">
        <span>Used: {toHM(used)}</span>
        <span>Max: {toHM(max)}</span>
      </div>
    </div>
  );
}

export default function DriverDashboard() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const { register, handleSubmit, setValue, reset } = useForm<any>();

  const { data: loads, isLoading: loadsLoading } = useListLoads();
  const { data: tachReadings, isLoading: tachLoading } = useListTachometerReadings({});
  const { data: vehicles } = useListVehicles();

  const createTachMutation = useCreateTachometerReading({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListTachometerReadingsQueryKey() });
        toast({ title: "Reading saved", description: "Tachometer entry recorded." });
        setOpen(false);
        reset();
      },
      onError: (err: any) => toast({ title: "Error", description: err?.message, variant: "destructive" }),
    },
  });

  const allLoads = (loads as any)?.data || [];
  const myLoads = allLoads.filter((l: any) => l.status === "assigned" || l.status === "in_transit");
  const readings = (tachReadings as any)?.data || [];
  const vehicleList = (vehicles as any)?.data || [];
  const lastReading = readings[0];

  // Simulated HOS data (would come from /api/hos in production)
  const drivingMinutes = 420;
  const onDutyMinutes  = 540;

  const onSubmit = (values: any) => {
    const payload: any = { vehicleId: Number(values.vehicleId) };
    if (values.odometer)   payload.odometer   = Number(values.odometer);
    if (values.speed)      payload.speed      = Number(values.speed);
    if (values.rpm)        payload.rpm        = Number(values.rpm);
    if (values.fuelLevel)  payload.fuelLevel  = Number(values.fuelLevel);
    if (values.engineTemp) payload.engineTemp = Number(values.engineTemp);
    createTachMutation.mutate({ data: payload });
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-bold text-foreground">Driver Dashboard</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Welcome back, <span className="text-blue-400 font-semibold">{user?.firstName} {user?.lastName}</span>
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-blue-500 hover:bg-blue-600 text-white gap-1.5 text-xs h-8 px-4 shadow-lg shadow-blue-500/25">
              <Plus className="h-3.5 w-3.5" /> Log Reading
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-sm font-bold">Add Tachometer Reading</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3 mt-2">
              <div className="space-y-1">
                <Label className="text-xs">Vehicle *</Label>
                <Select onValueChange={(v) => setValue("vehicleId", v)}>
                  <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Select vehicle" /></SelectTrigger>
                  <SelectContent>
                    {vehicleList.map((v: any) => (
                      <SelectItem key={v.id} value={String(v.id)} className="text-xs">
                        {v.year} {v.make} {v.model} — {v.licensePlate}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs">Odometer (mi)</Label>
                  <Input {...register("odometer")} type="number" placeholder="245000" className="h-8 text-xs" />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Speed (mph)</Label>
                  <Input {...register("speed")} type="number" placeholder="65" className="h-8 text-xs" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs">RPM</Label>
                  <Input {...register("rpm")} type="number" placeholder="1800" className="h-8 text-xs" />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Fuel Level (%)</Label>
                  <Input {...register("fuelLevel")} type="number" min="0" max="100" placeholder="75" className="h-8 text-xs" />
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Engine Temp (°F)</Label>
                <Input {...register("engineTemp")} type="number" placeholder="195" className="h-8 text-xs" />
              </div>
              <Button type="submit" size="sm" className="w-full bg-blue-500 hover:bg-blue-600 text-white text-xs" disabled={createTachMutation.isPending}>
                {createTachMutation.isPending ? "Saving..." : "Save Reading"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* HOS Clock — Most important for driver */}
      <div className="rounded-xl border border-blue-500/20 bg-gradient-to-br from-blue-500/8 to-transparent p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-blue-400" />
            <p className="text-sm font-semibold text-foreground">Hours of Service (FMCSA)</p>
          </div>
          <div className="flex items-center gap-2">
            {drivingMinutes >= 600 && (
              <Badge className="text-[10px] bg-red-500/15 text-red-400 border-red-500/25 flex items-center gap-1">
                <AlertTriangle className="h-2.5 w-2.5" /> Near Limit
              </Badge>
            )}
            <Button asChild size="sm" variant="outline" className="h-7 text-[11px] border-blue-500/30 text-blue-400 hover:bg-blue-500/10">
              <Link href="/hos">Full HOS Log →</Link>
            </Button>
          </div>
        </div>
        <div className="space-y-4">
          <HosBar used={drivingMinutes} max={660}  label="Driving Time (11-hr rule)"      color="bg-blue-500"   />
          <HosBar used={onDutyMinutes}  max={840}  label="On-Duty Window (14-hr rule)"    color="bg-orange-500" />
          <HosBar used={drivingMinutes * 7} max={4200} label="Weekly Limit (60/70-hr rule)" color="bg-violet-500" />
        </div>
        <div className="mt-4 pt-4 border-t border-white/8 flex items-center gap-6">
          {[
            { label: "Restart available in",      value: "9h 45m", color: "text-emerald-400" },
            { label: "Current status",            value: "Driving",  color: "text-blue-400"   },
            { label: "Last 30-min break",         value: "2h ago",  color: "text-muted-foreground" },
          ].map(s => (
            <div key={s.label}>
              <p className="text-[10px] text-muted-foreground">{s.label}</p>
              <p className={`text-xs font-bold ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Last vehicle reading */}
      {lastReading && (
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Gauge className="h-4 w-4 text-violet-400" />
            <p className="text-sm font-semibold text-foreground">Last Vehicle Reading</p>
            <span className="text-[10px] text-muted-foreground ml-auto">
              {lastReading.recordedAt ? new Date(lastReading.recordedAt).toLocaleString() : ""}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Speed",        value: lastReading.speed ? `${lastReading.speed} mph` : "—",      icon: Navigation,  alert: lastReading.speed > 75   },
              { label: "Fuel",         value: lastReading.fuelLevel != null ? `${lastReading.fuelLevel}%` : "—", icon: Fuel, alert: lastReading.fuelLevel < 20 },
              { label: "Engine Temp",  value: lastReading.engineTemp ? `${lastReading.engineTemp}°F` : "—", icon: Thermometer, alert: lastReading.engineTemp > 220 },
              { label: "Odometer",     value: lastReading.odometer ? `${Number(lastReading.odometer).toLocaleString()} mi` : "—", icon: Gauge, alert: false },
            ].map((g) => (
              <div key={g.label} className={`rounded-xl border p-3 ${g.alert ? "border-red-500/30 bg-red-500/8" : "border-border bg-muted/30"}`}>
                <div className="flex items-center gap-1.5 mb-1.5">
                  <g.icon className={`h-3.5 w-3.5 ${g.alert ? "text-red-400" : "text-muted-foreground"}`} />
                  <span className="text-[11px] text-muted-foreground">{g.label}</span>
                </div>
                <p className={`text-sm font-bold ${g.alert ? "text-red-400" : "text-foreground"}`}>{g.value}</p>
                {g.alert && <p className="text-[9px] text-red-400 mt-1 flex items-center gap-0.5"><AlertTriangle className="h-2.5 w-2.5" /> Alert</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Active Assignments */}
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-violet-400" />
              <p className="text-sm font-semibold text-foreground">My Assignments</p>
            </div>
            <Link href="/loads" className="flex items-center gap-1 text-[11px] text-blue-400 hover:text-blue-300 font-medium transition-colors">
              All Loads <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {loadsLoading ? (
            <div className="space-y-2 p-4">{[1,2].map(i => <Skeleton key={i} className="h-16 w-full bg-white/5" />)}</div>
          ) : myLoads.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 gap-2">
              <CheckCircle2 className="h-8 w-8 text-emerald-500/30" />
              <p className="text-xs text-muted-foreground">No active assignments</p>
              <p className="text-[11px] text-muted-foreground/50">Check with your dispatcher</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {myLoads.map((l: any) => {
                const cfg = STATUS_CFG[l.status] || STATUS_CFG.cancelled;
                return (
                  <div key={l.id} className="px-5 py-4">
                    <div className="flex items-start justify-between">
                      <div className="min-w-0">
                        <p className="text-xs font-mono font-bold text-blue-400">{l.loadNumber}</p>
                        <div className="flex items-center gap-1 mt-1 text-xs text-foreground/80">
                          <MapPin className="h-3 w-3 text-muted-foreground/50 shrink-0" />
                          {l.originCity}, {l.originState} → {l.destinationCity}, {l.destinationState}
                        </div>
                        {l.commodity && <p className="text-[11px] text-muted-foreground mt-0.5">{l.commodity}</p>}
                      </div>
                      <Badge className={`text-[10px] border ${cfg.cls} shrink-0 ml-2`}>{cfg.label}</Badge>
                    </div>
                    <div className="flex items-center gap-4 mt-2.5">
                      {l.pickupDate && (
                        <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          Pickup: {new Date(l.pickupDate).toLocaleDateString()}
                        </div>
                      )}
                      {l.weight && (
                        <span className="text-[11px] text-muted-foreground">{Number(l.weight).toLocaleString()} lbs</span>
                      )}
                      {l.miles && (
                        <span className="text-[11px] text-muted-foreground">{Number(l.miles).toLocaleString()} mi</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* Quick Links */}
          <div className="rounded-xl border border-border bg-card p-5">
            <p className="text-sm font-semibold text-foreground mb-3">Driver Tools</p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: "HOS / ELD",     href: "/hos",         icon: Clock,       cls: "bg-blue-500/15 hover:bg-blue-500/25 text-blue-400 border border-blue-500/20"      },
                { label: "DVIR",          href: "/dvir",        icon: ShieldCheck, cls: "bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/20" },
                { label: "Tachometer",    href: "/tachometer",  icon: Gauge,       cls: "bg-violet-500/15 hover:bg-violet-500/25 text-violet-400 border border-violet-500/20" },
                { label: "Live Tracking", href: "/tracking",    icon: Navigation,  cls: "bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-400 border border-cyan-500/20"        },
                { label: "My Loads",      href: "/loads",       icon: Package,     cls: "bg-orange-500/15 hover:bg-orange-500/25 text-orange-400 border border-orange-500/20" },
                { label: "Banking",       href: "/banking",     icon: Activity,    cls: "bg-white/5 hover:bg-white/10 text-white/60 border border-white/10"                   },
              ].map((q) => (
                <Button key={q.label} asChild size="sm" className={`${q.cls} text-[11px] h-9 gap-1.5 rounded-lg font-medium`} variant="ghost">
                  <Link href={q.href}>
                    <q.icon className="h-3.5 w-3.5 shrink-0" />
                    {q.label}
                  </Link>
                </Button>
              ))}
            </div>
          </div>

          {/* My Vehicles */}
          <div className="rounded-xl border border-border bg-card overflow-hidden">
            <div className="px-5 py-4 border-b border-border flex items-center gap-2">
              <Truck className="h-4 w-4 text-orange-400" />
              <p className="text-sm font-semibold text-foreground">My Vehicles</p>
            </div>
            {vehicleList.length === 0 ? (
              <div className="py-8 text-center">
                <Truck className="h-7 w-7 text-white/10 mx-auto mb-2" />
                <p className="text-xs text-muted-foreground">No vehicles assigned</p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {vehicleList.slice(0, 4).map((v: any) => (
                  <div key={v.id} className="flex items-center gap-3 px-5 py-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500/10 shrink-0">
                      <Truck className="h-4 w-4 text-orange-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-foreground">{v.year} {v.make} {v.model}</p>
                      <p className="text-[11px] text-muted-foreground">{v.licensePlate} · {v.truckType || "Truck"}</p>
                    </div>
                    <Badge className={v.status === "active"
                      ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/25 text-[10px]"
                      : "bg-white/5 text-white/40 border-white/10 text-[10px]"}>
                      {v.status === "active" ? "Active" : v.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent tach readings */}
          {readings.length > 0 && (
            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="px-5 py-4 border-b border-border flex items-center gap-2">
                <Gauge className="h-4 w-4 text-violet-400" />
                <p className="text-sm font-semibold text-foreground">Recent Readings</p>
              </div>
              <div className="divide-y divide-border">
                {readings.slice(0, 4).map((r: any) => (
                  <div key={r.id} className="flex items-center justify-between px-5 py-2.5">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                        <Fuel className="h-3 w-3" />
                        {r.fuelLevel != null ? `${r.fuelLevel}%` : "—"}
                      </div>
                      <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                        <Thermometer className="h-3 w-3" />
                        {r.engineTemp ? `${r.engineTemp}°F` : "—"}
                      </div>
                      <span className="text-[11px] text-muted-foreground">
                        {r.speed ? `${r.speed} mph` : "Stopped"}
                      </span>
                    </div>
                    <span className="text-[10px] text-muted-foreground/50">
                      {r.recordedAt ? new Date(r.recordedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
