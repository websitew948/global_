import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Truck, Users, Package, TrendingUp, MapPin, Plus, MessageSquare, Gauge,
  CreditCard, Building2, Container, ArrowRight, Activity, Clock,
  Radio, ShieldCheck, Wrench, DollarSign, BarChart3, FileText, UserCheck,
  Route, Shield, BookOpen, RefreshCw,
} from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

function useAdminStats(token: string | null) {
  return useQuery({
    queryKey: ["admin-stats", token],
    enabled: !!token,
    queryFn: async () => {
      const [loads, drivers, vehicles, companies, subscriptions] = await Promise.all([
        fetch("/api/loads?limit=1", { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
        fetch("/api/drivers?limit=1", { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
        fetch("/api/vehicles?limit=1", { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
        fetch("/api/companies?limit=1", { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
        fetch("/api/subscriptions?limit=1", { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
      ]);
      const activeLoads = (loads?.data ?? []).filter((l: any) => l.status === "in_transit" || l.status === "assigned").length;
      return {
        totalLoads: loads?.total ?? loads?.data?.length ?? 0,
        activeLoads,
        totalDrivers: drivers?.total ?? drivers?.data?.length ?? 0,
        totalVehicles: vehicles?.total ?? vehicles?.data?.length ?? 0,
        totalCompanies: companies?.total ?? companies?.data?.length ?? 0,
        activeSubscriptions: subscriptions?.total ?? subscriptions?.data?.length ?? 0,
      };
    },
  });
}

function useRecentActivity(token: string | null) {
  return useQuery({
    queryKey: ["recent-loads", token],
    enabled: !!token,
    queryFn: async () => {
      const r = await fetch("/api/loads?limit=12&sort=createdAt&order=desc", { headers: { Authorization: `Bearer ${token}` } });
      const d = await r.json();
      return (d?.data ?? []).map((l: any) => ({
        description: `Yük ${l.loadNumber} — ${l.originCity} → ${l.destinationCity} (${l.status})`,
        createdAt: l.createdAt,
      }));
    },
  });
}

function useRevenueStats(token: string | null) {
  return useQuery({
    queryKey: ["revenue-stats", token],
    enabled: !!token,
    queryFn: async () => {
      const r = await fetch("/api/loads?limit=100", { headers: { Authorization: `Bearer ${token}` } });
      const d = await r.json();
      const loads = d?.data ?? [];
      const monthMap: Record<string, number> = {};
      const months = ["Oca","Şub","Mar","Nis","May","Haz","Tem","Ağu","Eyl","Eki","Kas","Ara"];
      loads.forEach((l: any) => {
        if (!l.rate) return;
        const m = l.createdAt ? new Date(l.createdAt).getMonth() : 0;
        const key = months[m];
        monthMap[key] = (monthMap[key] ?? 0) + parseFloat(l.rate);
      });
      return { monthly: months.filter(m => monthMap[m]).map(month => ({ month, revenue: Math.round(monthMap[month]) })) };
    },
  });
}

const KPI_STYLES = [
  { color: "text-blue-400",    grad: "from-blue-500/10 to-transparent",    border: "border-blue-500/15" },
  { color: "text-emerald-400", grad: "from-emerald-500/10 to-transparent", border: "border-emerald-500/15" },
  { color: "text-violet-400",  grad: "from-violet-500/10 to-transparent",  border: "border-violet-500/15" },
  { color: "text-orange-400",  grad: "from-orange-500/10 to-transparent",  border: "border-orange-500/15" },
  { color: "text-teal-400",    grad: "from-teal-500/10 to-transparent",    border: "border-teal-500/15" },
  { color: "text-indigo-400",  grad: "from-indigo-500/10 to-transparent",  border: "border-indigo-500/15" },
];

export default function Dashboard() {
  const { user, token } = useAuth();
  const { data: stats, isLoading: statsLoading, refetch: refetchStats } = useAdminStats(token);
  const { data: activity, isLoading: activityLoading } = useRecentActivity(token);
  const { data: revenue } = useRevenueStats(token);
  const { toast } = useToast();
  const [seeding, setSeeding] = useState(false);

  const s = stats as any;
  const recentActivity = Array.isArray(activity) ? activity : [];
  const revenueData = (revenue as any)?.monthly || [];

  const statCards = [
    { label: "Toplam Yük",    value: s?.totalLoads          ?? "—", icon: Package,    idx: 0 },
    { label: "Aktif Yük",     value: s?.activeLoads         ?? "—", icon: TrendingUp, idx: 1 },
    { label: "Sürücüler",     value: s?.totalDrivers        ?? "—", icon: Users,      idx: 2 },
    { label: "Araçlar",       value: s?.totalVehicles       ?? "—", icon: Truck,      idx: 3 },
    { label: "Şirketler",     value: s?.totalCompanies      ?? "—", icon: Building2,  idx: 4 },
    { label: "Abonelikler",   value: s?.activeSubscriptions ?? "—", icon: CreditCard, idx: 5 },
  ];

  const allModules = [
    { title: "Dispatch Board",    desc: "Gerçek zamanlı yük atama",        href: "/dispatch",         icon: Radio,       col: "text-violet-400",  bg: "bg-violet-500/10 border-violet-500/20" },
    { title: "Canlı Takip",       desc: "GPS filo takibi",                 href: "/tracking",         icon: MapPin,      col: "text-blue-400",    bg: "bg-blue-500/10 border-blue-500/20"     },
    { title: "HOS / ELD",         desc: "Sürücü saatleri uyumluluk",      href: "/hos",              icon: Clock,       col: "text-cyan-400",    bg: "bg-cyan-500/10 border-cyan-500/20"     },
    { title: "DVIR",              desc: "Sefer öncesi/sonrası muayene",    href: "/dvir",             icon: ShieldCheck, col: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20"},
    { title: "Uyumluluk",         desc: "DOT/FMCSA denetim hazırlığı",    href: "/compliance",       icon: ShieldCheck, col: "text-green-400",   bg: "bg-green-500/10 border-green-500/20"   },
    { title: "Bakım Yönetimi",    desc: "İş emirleri & PM programı",      href: "/maintenance",      icon: Wrench,      col: "text-orange-400",  bg: "bg-orange-500/10 border-orange-500/20" },
    { title: "Sürücü Ödemeleri",  desc: "Ücret hesaplama & kesintiler",   href: "/settlements",      icon: DollarSign,  col: "text-amber-400",   bg: "bg-amber-500/10 border-amber-500/20"   },
    { title: "IFTA Raporları",    desc: "Çeyreklik yakıt vergisi",        href: "/ifta",             icon: BarChart3,   col: "text-pink-400",    bg: "bg-pink-500/10 border-pink-500/20"     },
    { title: "Belgeler",          desc: "BOL, fatura ve POD",             href: "/documents",        icon: FileText,    col: "text-teal-400",    bg: "bg-teal-500/10 border-teal-500/20"     },
    { title: "Müşteri CRM",       desc: "Gönderici, broker ve alıcılar",  href: "/customers",        icon: UserCheck,   col: "text-rose-400",    bg: "bg-rose-500/10 border-rose-500/20"     },
    { title: "Güzergah Hesapla",  desc: "Mesafe, yakıt & tol tahmini",   href: "/route-calculator", icon: Route,       col: "text-sky-400",     bg: "bg-sky-500/10 border-sky-500/20"       },
    { title: "Güvenlik Tarayıcı", desc: "Otomatik zafiyet tespiti",       href: "/security",         icon: Shield,      col: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20"},
    { title: "Kullanım Kılavuzu", desc: "Adım adım öğretim rehberi",      href: "/tutorial",         icon: BookOpen,    col: "text-indigo-400",  bg: "bg-indigo-500/10 border-indigo-500/20" },
    { title: "AI Asistan",        desc: "Doğal dil ile yük sorgusu",      href: "/ai",               icon: MessageSquare, col: "text-white/50", bg: "bg-white/5 border-white/10"            },
  ];

  const seedData = async () => {
    setSeeding(true);
    try {
      const resp = await fetch("/api/seed", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      });
      const data = await resp.json();
      if (data.success) {
        toast({ title: "Demo veriler eklendi!", description: data.message });
        refetchStats();
      } else {
        toast({ title: "Hata", description: data.error, variant: "destructive" });
      }
    } catch {
      toast({ title: "Bağlantı hatası", variant: "destructive" });
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-base font-bold text-foreground">Admin Dashboard</h1>
          <p className="text-xs text-muted-foreground mt-0.5">BITERLOGISTICS — Tam sistem genel görünümü</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={seedData}
            disabled={seeding}
            className="gap-1.5 text-xs h-8 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${seeding ? "animate-spin" : ""}`} />
            {seeding ? "Yükleniyor..." : "Demo Veri Yükle"}
          </Button>
          <Button asChild size="sm" className="bg-blue-500 hover:bg-blue-600 text-white gap-1.5 text-xs h-8 px-4 shadow-lg shadow-blue-500/25">
            <Link href="/loads/new"><Plus className="h-3.5 w-3.5" /> Yeni Yük</Link>
          </Button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
        {statCards.map((card) => {
          const style = KPI_STYLES[card.idx];
          return (
            <div key={card.label} className={`relative rounded-2xl border ${style.border} bg-gradient-to-br ${style.grad} p-4 overflow-hidden`}>
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/5 mb-3">
                <card.icon className={`h-3.5 w-3.5 ${style.color}`} />
              </div>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wide">{card.label}</p>
              {statsLoading
                ? <Skeleton className="h-6 w-10 mt-1 bg-white/10" />
                : <p className="text-2xl font-black text-foreground mt-0.5">{card.value}</p>
              }
            </div>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Revenue Chart */}
        <div className="rounded-2xl border border-border bg-card lg:col-span-2 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm font-semibold text-foreground">Gelir Grafiği</p>
              <p className="text-[11px] text-muted-foreground">Aylık yük geliri (USD)</p>
            </div>
          </div>
          {revenueData.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={revenueData} margin={{ top: 4, right: 0, bottom: 0, left: -20 }}>
                <defs>
                  <linearGradient id="biterRevGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: "rgba(255,255,255,0.35)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "rgba(255,255,255,0.35)" }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ fontSize: 11, borderRadius: 12, border: "1px solid rgba(255,255,255,0.08)", background: "hsl(222 45% 7%)", color: "#e2e8f0", boxShadow: "0 8px 24px rgba(0,0,0,.5)" }}
                  formatter={(v: any) => [`$${Number(v).toLocaleString()}`, "Gelir"]}
                />
                <Area type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2.5} fill="url(#biterRevGrad)" dot={false} activeDot={{ r: 5, fill: "#3b82f6", stroke: "#1d4ed8", strokeWidth: 2 }} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-44 flex-col items-center justify-center gap-3">
              <Activity className="h-8 w-8 text-white/10" />
              <p className="text-xs text-muted-foreground">Henüz gelir verisi yok</p>
              <Button size="sm" variant="outline" onClick={seedData} className="text-xs gap-1.5" disabled={seeding}>
                <RefreshCw className={`h-3 w-3 ${seeding ? "animate-spin" : ""}`} />
                Demo Veri Yükle
              </Button>
            </div>
          )}
        </div>

        {/* Activity Feed */}
        <div className="rounded-2xl border border-border bg-card overflow-hidden">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between">
            <p className="text-sm font-semibold text-foreground">Son Aktiviteler</p>
            <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          </div>
          <div className="px-4 py-3 max-h-[240px] overflow-y-auto">
            {activityLoading ? (
              <div className="space-y-2">{[1,2,3,4].map(i => <Skeleton key={i} className="h-8 w-full bg-white/5" />)}</div>
            ) : recentActivity.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 gap-2">
                <Clock className="h-7 w-7 text-white/10" />
                <p className="text-xs text-muted-foreground">Aktivite yok</p>
                <p className="text-[11px] text-muted-foreground/60">"Demo Veri Yükle" butonuna tıklayın</p>
              </div>
            ) : (
              <div className="space-y-0.5">
                {recentActivity.slice(0, 12).map((item: any, i: number) => (
                  <div key={i} className="flex items-start gap-2.5 rounded-lg px-2 py-2 hover:bg-white/3 transition-colors">
                    <div className="mt-1.5 h-1.5 w-1.5 rounded-full bg-blue-500 shrink-0 ring-2 ring-blue-500/20" />
                    <p className="flex-1 text-xs text-foreground/75 leading-snug min-w-0">{item.description || item.action}</p>
                    <span className="text-[10px] text-muted-foreground/50 shrink-0 tabular-nums">
                      {item.createdAt ? new Date(item.createdAt).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }) : ""}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* All Modules Grid */}
      <div>
        <p className="text-xs font-bold text-muted-foreground/50 uppercase tracking-widest mb-3">Tüm Modüller</p>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {allModules.map((item) => (
            <Link key={item.title} href={item.href}>
              <div className={`group flex items-center gap-3.5 rounded-2xl border ${item.bg} px-4 py-3.5 hover:bg-white/3 transition-all cursor-pointer`}>
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/5 group-hover:scale-105 transition-transform">
                  <item.icon className={`h-4 w-4 ${item.col}`} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-foreground">{item.title}</p>
                  <p className="text-[11px] text-muted-foreground truncate">{item.desc}</p>
                </div>
                <ArrowRight className="h-3.5 w-3.5 text-white/15 shrink-0 group-hover:text-white/50 group-hover:translate-x-0.5 transition-all" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
