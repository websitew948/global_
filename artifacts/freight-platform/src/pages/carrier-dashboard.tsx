import { Link } from "wouter";
import { useGetAdminStats, useGetRecentActivity, useGetRevenueStats, useListLoads, useListDrivers, useListVehicles } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import {
  Truck, Users, Package, TrendingUp, MapPin, Plus, MessageSquare, Gauge,
  CreditCard, Container, Radio, ShieldCheck, Wrench, DollarSign, ArrowRight,
  Clock, Activity, Zap, Route, UserCheck,
} from "lucide-react";

const STATUS_CFG: Record<string, { label: string; cls: string }> = {
  pending:    { label: "Pending",    cls: "bg-amber-500/15 text-amber-400 border-amber-500/25"   },
  assigned:   { label: "Assigned",   cls: "bg-blue-500/15 text-blue-400 border-blue-500/25"     },
  in_transit: { label: "In Transit", cls: "bg-violet-500/15 text-violet-400 border-violet-500/25" },
  delivered:  { label: "Delivered",  cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25" },
  cancelled:  { label: "Cancelled",  cls: "bg-white/5 text-white/30 border-white/10"             },
};

const KPI_STYLES = [
  { color: "text-blue-400",    glow: "shadow-blue-500/20",   grad: "from-blue-500/10 to-transparent",    border: "border-blue-500/15" },
  { color: "text-violet-400",  glow: "shadow-violet-500/20", grad: "from-violet-500/10 to-transparent",  border: "border-violet-500/15" },
  { color: "text-emerald-400", glow: "shadow-emerald-500/20",grad: "from-emerald-500/10 to-transparent", border: "border-emerald-500/15" },
  { color: "text-orange-400",  glow: "shadow-orange-500/20", grad: "from-orange-500/10 to-transparent",  border: "border-orange-500/15" },
  { color: "text-teal-400",    glow: "shadow-teal-500/20",   grad: "from-teal-500/10 to-transparent",    border: "border-teal-500/15" },
  { color: "text-indigo-400",  glow: "shadow-indigo-500/20", grad: "from-indigo-500/10 to-transparent",  border: "border-indigo-500/15" },
];

export default function CarrierDashboard() {
  const { user } = useAuth();
  const { data: stats,    isLoading: statsLoading }    = useGetAdminStats();
  const { data: activity, isLoading: activityLoading } = useGetRecentActivity();
  const { data: revenue }  = useGetRevenueStats();
  const { data: loads }    = useListLoads();
  const { data: drivers }  = useListDrivers();
  const { data: vehicles } = useListVehicles();

  const s           = stats as any;
  const recentActivity = Array.isArray(activity) ? activity : [];
  const recentLoads    = ((loads    as any)?.data || []).slice(0, 6);
  const driverList     = (drivers  as any)?.data || [];
  const vehicleList    = (vehicles as any)?.data || [];
  const revenueData    = (revenue  as any)?.monthly || [];

  const kpis = [
    { label: "Total Loads",   value: s?.totalLoads          ?? "—", delta: "+12%",  icon: Package,    idx: 0 },
    { label: "Active Loads",  value: s?.activeLoads         ?? "—", delta: "+3",    icon: TrendingUp, idx: 1 },
    { label: "Drivers",       value: s?.totalDrivers        ?? driverList.length,  delta: null, icon: Users,  idx: 2 },
    { label: "Fleet Size",    value: s?.totalVehicles       ?? vehicleList.length, delta: null, icon: Truck,  idx: 3 },
    { label: "Online Units",  value: s?.onlineVehicles      ?? "—", delta: null,    icon: MapPin,     idx: 4 },
    { label: "Subscriptions", value: s?.activeSubscriptions ?? "—", delta: null,    icon: CreditCard, idx: 5 },
  ];

  const quickLinks = [
    { label: "New Load",       href: "/loads/new",          icon: Package,      cls: "bg-blue-500/15 hover:bg-blue-500/25 text-blue-400 border border-blue-500/20"     },
    { label: "Dispatch Board", href: "/dispatch",           icon: Radio,        cls: "bg-violet-500/15 hover:bg-violet-500/25 text-violet-400 border border-violet-500/20" },
    { label: "Compliance",     href: "/compliance",         icon: ShieldCheck,  cls: "bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/20" },
    { label: "Settlements",    href: "/settlements",        icon: DollarSign,   cls: "bg-amber-500/15 hover:bg-amber-500/25 text-amber-400 border border-amber-500/20"  },
    { label: "Route Calc",     href: "/route-calculator",   icon: Route,        cls: "bg-teal-500/15 hover:bg-teal-500/25 text-teal-400 border border-teal-500/20"      },
    { label: "AI Assistant",   href: "/ai",                 icon: MessageSquare,cls: "bg-white/5 hover:bg-white/10 text-white/60 border border-white/10"                },
  ];

  const modules = [
    { title: "Dispatch Board",   desc: "Assign loads to drivers",     href: "/dispatch",         icon: Radio,       color: "text-violet-400",  glow: "bg-violet-500/10 border-violet-500/20" },
    { title: "HOS / ELD",        desc: "Hours of service logs",       href: "/hos",              icon: Clock,       color: "text-blue-400",    glow: "bg-blue-500/10 border-blue-500/20"   },
    { title: "Fleet Maintenance", desc: "Work orders & scheduling",   href: "/maintenance",      icon: Wrench,      color: "text-orange-400",  glow: "bg-orange-500/10 border-orange-500/20" },
    { title: "IFTA Reports",     desc: "Quarterly fuel tax filing",   href: "/ifta",             icon: Activity,    color: "text-emerald-400", glow: "bg-emerald-500/10 border-emerald-500/20" },
    { title: "Customer CRM",     desc: "Shippers & brokers",         href: "/customers",        icon: UserCheck,   color: "text-pink-400",    glow: "bg-pink-500/10 border-pink-500/20"   },
    { title: "Documents",        desc: "BOL, invoices & PODs",       href: "/documents",        icon: Package,     color: "text-cyan-400",    glow: "bg-cyan-500/10 border-cyan-500/20"   },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-bold text-foreground">Operations Dashboard</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Welcome back, <span className="text-blue-400 font-medium">{user?.firstName} {user?.lastName}</span>
          </p>
        </div>
        <Button asChild size="sm" className="bg-blue-500 hover:bg-blue-600 text-white gap-1.5 text-xs h-8 px-4 shadow-lg shadow-blue-500/25">
          <Link href="/loads/new"><Plus className="h-3.5 w-3.5" /> New Load</Link>
        </Button>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
        {kpis.map((k) => {
          const style = KPI_STYLES[k.idx];
          return (
            <div key={k.label} className={`relative rounded-xl border ${style.border} bg-gradient-to-br ${style.grad} p-3.5 overflow-hidden`}>
              <div className="relative z-10">
                <div className={`flex h-7 w-7 items-center justify-center rounded-lg bg-white/5 mb-2.5`}>
                  <k.icon className={`h-3.5 w-3.5 ${style.color}`} />
                </div>
                <p className="text-[10px] text-muted-foreground">{k.label}</p>
                {statsLoading
                  ? <Skeleton className="h-6 w-10 mt-1 bg-white/10" />
                  : <p className="text-xl font-black text-foreground mt-0.5">{k.value}</p>
                }
                {k.delta && <p className="text-[10px] text-emerald-400 font-medium mt-1 flex items-center gap-0.5"><Zap className="h-2.5 w-2.5" />{k.delta} this week</p>}
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Revenue Chart */}
        <div className="rounded-xl border border-border bg-card lg:col-span-2 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm font-semibold text-foreground">Monthly Revenue</p>
              <p className="text-[11px] text-muted-foreground">Last 6 months</p>
            </div>
            {revenueData.length > 0 && (
              <Badge className="text-[10px] bg-blue-500/15 text-blue-400 border-blue-500/25">
                ${((revenueData as any[]).reduce((s: number, d: any) => s + (Number(d.revenue) || 0), 0) / 1000).toFixed(0)}k total
              </Badge>
            )}
          </div>
          {revenueData.length > 0 ? (
            <ResponsiveContainer width="100%" height={170}>
              <AreaChart data={revenueData} margin={{ top: 4, right: 0, bottom: 0, left: -20 }}>
                <defs>
                  <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#3b82f6" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: "rgba(255,255,255,0.35)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "rgba(255,255,255,0.35)" }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ fontSize: 11, borderRadius: 10, border: "1px solid rgba(255,255,255,0.08)", background: "hsl(222 45% 9%)", color: "#e2e8f0", boxShadow: "0 8px 24px rgba(0,0,0,.4)" }}
                  formatter={(v: any) => [`$${Number(v).toLocaleString()}`, "Revenue"]}
                />
                <Area type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2} fill="url(#revenueGrad)" dot={false} activeDot={{ r: 4, fill: "#3b82f6" }} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-44 flex-col items-center justify-center gap-2">
              <Activity className="h-7 w-7 text-white/10" />
              <p className="text-xs text-muted-foreground">No revenue data yet — post your first load</p>
            </div>
          )}
        </div>

        {/* Quick Links */}
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-sm font-semibold text-foreground mb-3">Quick Actions</p>
          <div className="grid grid-cols-2 gap-2">
            {quickLinks.map((q) => (
              <Button key={q.label} asChild size="sm" className={`${q.cls} text-[11px] h-9 gap-1.5 rounded-lg font-medium`} variant="ghost">
                <Link href={q.href}>
                  <q.icon className="h-3.5 w-3.5 shrink-0" />
                  {q.label}
                </Link>
              </Button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Recent Loads */}
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <p className="text-sm font-semibold text-foreground">Recent Loads</p>
            <Link href="/loads" className="flex items-center gap-1 text-[11px] text-blue-400 hover:text-blue-300 font-medium transition-colors">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {recentLoads.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 gap-2">
              <Package className="h-8 w-8 text-white/10" />
              <p className="text-xs text-muted-foreground">No loads yet — create your first load</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {recentLoads.map((l: any) => {
                const cfg = STATUS_CFG[l.status] || STATUS_CFG.cancelled;
                return (
                  <Link key={l.id} href="/loads">
                    <div className="flex items-center justify-between px-5 py-3 hover:bg-white/3 transition-colors cursor-pointer group">
                      <div className="min-w-0">
                        <p className="text-xs font-mono font-bold text-blue-400">{l.loadNumber}</p>
                        <p className="text-[11px] text-muted-foreground mt-0.5">
                          {l.originCity}, {l.originState} → {l.destinationCity}, {l.destinationState}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 ml-3">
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

        {/* Activity Feed */}
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="px-5 py-4 border-b border-border">
            <p className="text-sm font-semibold text-foreground">Activity Feed</p>
          </div>
          <div className="px-5 py-4">
            {activityLoading ? (
              <div className="space-y-2.5">{[1,2,3,4,5].map(i => <Skeleton key={i} className="h-8 w-full bg-white/5" />)}</div>
            ) : recentActivity.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 gap-2">
                <Clock className="h-7 w-7 text-white/10" />
                <p className="text-xs text-muted-foreground">No activity yet</p>
              </div>
            ) : (
              <div className="space-y-0.5">
                {recentActivity.slice(0, 8).map((item: any, i: number) => (
                  <div key={i} className="flex items-start gap-3 rounded-lg px-2.5 py-2.5 hover:bg-white/3 transition-colors">
                    <div className="mt-1.5 h-1.5 w-1.5 rounded-full bg-blue-500 shrink-0 ring-2 ring-blue-500/20" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-foreground/80 leading-snug">{item.description || item.action}</p>
                    </div>
                    <span className="text-[10px] text-muted-foreground/60 shrink-0 tabular-nums">
                      {item.createdAt ? new Date(item.createdAt).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }) : ""}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Module Cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {modules.map((item) => (
          <Link key={item.title} href={item.href}>
            <div className={`group flex items-center gap-4 rounded-xl border ${item.glow} p-4 hover:bg-white/3 transition-all cursor-pointer`}>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/5 group-hover:scale-105 transition-transform">
                <item.icon className={`h-5 w-5 ${item.color}`} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-foreground">{item.title}</p>
                <p className="text-[11px] text-muted-foreground truncate mt-0.5">{item.desc}</p>
              </div>
              <ArrowRight className="h-3.5 w-3.5 text-white/20 shrink-0 group-hover:text-white/60 group-hover:translate-x-0.5 transition-all" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
