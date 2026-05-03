import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard, Truck, Map, Users, Settings, LogOut, MessageSquare,
  FileText, Building2, Gauge, CreditCard, Container, Package,
  Navigation, ClipboardList, ShieldCheck, DollarSign, BarChart3,
  Wrench, Radio, Clock, Route, UserCheck, Globe, Wallet, Activity,
  Server, Shield, BookOpen, Fingerprint, Lock, FlaskConical,
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent,
  SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuButton,
  SidebarMenuItem, SidebarProvider, SidebarTrigger,
} from "@/components/ui/sidebar";

type NavItem = { title: string; url: string; icon: React.ElementType };
type NavGroup = { group: string; items: NavItem[] };

const ROLE_META: Record<string, { label: string; dot: string; labelTR: string }> = {
  admin:      { label: "Administrator", labelTR: "Yönetici",     dot: "bg-red-400"    },
  dispatcher: { label: "Dispatcher",    labelTR: "Dispatcher",   dot: "bg-blue-400"   },
  shipper:    { label: "Shipper",       labelTR: "Gönderi",      dot: "bg-green-400"  },
  driver:     { label: "Driver",        labelTR: "Sürücü",       dot: "bg-purple-400" },
};

function getNavGroups(role?: string): NavGroup[] {
  const ops: NavItem[] = [
    { title: "Dashboard",         url: "/dashboard",         icon: LayoutDashboard },
    { title: "Dispatch Board",    url: "/dispatch",          icon: Radio           },
    { title: "Yükler",            url: "/loads",             icon: Package         },
    { title: "Canlı Takip",       url: "/tracking",          icon: Navigation      },
    { title: "Belgeler",          url: "/documents",         icon: FileText        },
  ];
  const fleet: NavItem[] = [
    { title: "Sürücüler",         url: "/drivers",           icon: Users           },
    { title: "Araçlar",           url: "/vehicles",          icon: Truck           },
    { title: "Treylerler",        url: "/trailers",          icon: Container       },
    { title: "Bakım",             url: "/maintenance",       icon: Wrench          },
  ];
  const compliance: NavItem[] = [
    { title: "Uyumluluk",         url: "/compliance",        icon: ShieldCheck     },
    { title: "HOS / ELD",         url: "/hos",               icon: Clock           },
    { title: "DVIR",              url: "/dvir",              icon: ClipboardList   },
  ];
  const finance: NavItem[] = [
    { title: "Ödemeler",          url: "/settlements",       icon: DollarSign      },
    { title: "Escrow Sistemi",    url: "/escrow",            icon: Lock            },
    { title: "IFTA Raporları",    url: "/ifta",              icon: BarChart3       },
    { title: "Bankacılık",        url: "/banking",           icon: Wallet          },
    { title: "Döviz Kurları",     url: "/currency",          icon: Globe           },
    { title: "Abonelikler",       url: "/subscriptions",     icon: CreditCard      },
  ];
  const tools: NavItem[] = [
    { title: "Güzergah Hesapla",  url: "/route-calculator",  icon: Route           },
    { title: "Gönderi Takip",     url: "/shipment-tracking", icon: Package         },
    { title: "Müşteri CRM",       url: "/customers",         icon: UserCheck       },
    { title: "AI Asistan",        url: "/ai",                icon: MessageSquare   },
    { title: "Takograf",          url: "/tachometer",        icon: Gauge           },
    { title: "Kullanım Kılavuzu", url: "/tutorial",          icon: BookOpen        },
  ];
  const system: NavItem[] = [
    { title: "Güvenlik Tarayıcı", url: "/security",          icon: Shield          },
    { title: "Sistem Testi",      url: "/admin-test",        icon: FlaskConical    },
    { title: "Sistem Durumu",     url: "/system-status",     icon: Server          },
    { title: "Şirketler",         url: "/companies",         icon: Building2       },
    { title: "Admin Paneli",      url: "/admin",             icon: Settings        },
  ];

  if (role === "admin")      return [
    { group: "Operasyon",   items: ops         },
    { group: "Filo",        items: fleet       },
    { group: "Uyumluluk",   items: compliance  },
    { group: "Finans",      items: finance     },
    { group: "Araçlar",     items: tools       },
    { group: "Sistem",      items: system      },
  ];
  if (role === "dispatcher") return [
    { group: "Operasyon",   items: ops         },
    { group: "Filo",        items: fleet       },
    { group: "Uyumluluk",   items: compliance  },
    { group: "Finans",      items: finance.filter(i => !["Abonelikler"].includes(i.title)) },
    { group: "Araçlar",     items: tools       },
  ];
  if (role === "shipper") return [
    { group: "Operasyon",   items: ops.filter(i => ["/dashboard","/loads","/tracking","/documents"].includes(i.url)) },
    { group: "Finans",      items: [finance[2], finance[3]] },
    { group: "Araçlar",     items: [tools[0]] },
  ];
  if (role === "driver") return [
    { group: "İşlerim",     items: [ops[0], ops[2]] },
    { group: "Uyumluluk",   items: [compliance[1], compliance[2]] },
    { group: "Finans",      items: [finance[2]] },
    { group: "Araçlar",     items: tools },
  ];
  return [{ group: "Navigasyon", items: [ops[0], ops[2], ops[3], tools[0]] }];
}

export function AppLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const navGroups = getNavGroups(user?.role);
  const meta = ROLE_META[user?.role || ""] || { labelTR: user?.role || "Kullanıcı", dot: "bg-gray-400" };
  const initials = `${user?.firstName?.[0] || ""}${user?.lastName?.[0] || ""}`.toUpperCase() || "U";

  const currentTitle = navGroups
    .flatMap(g => g.items)
    .find(i => i.url === location || (i.url !== "/dashboard" && location.startsWith(i.url)))
    ?.title || "BITERLOGISTICS";

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background text-foreground">
        {/* ── Sidebar ── */}
        <Sidebar className="border-r-0">
          <SidebarHeader className="px-4 py-4 border-b border-sidebar-border">
            <Link href="/dashboard" className="flex items-center gap-3 group">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 shadow-lg shadow-blue-500/40 shrink-0">
                <Truck className="h-4 w-4 text-white" />
              </div>
              <div>
                <p className="text-xs font-black text-sidebar-foreground tracking-wide">BITERLOGISTICS</p>
                <p className="text-[9px] text-sidebar-foreground/35 -mt-0.5 tracking-widest uppercase">Global Freight Platform</p>
              </div>
            </Link>
          </SidebarHeader>

          {/* User card */}
          <div className="mx-3 my-2.5 rounded-xl bg-sidebar-accent/60 px-3 py-2.5 border border-sidebar-border/50">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-xs font-black shrink-0 shadow-md shadow-blue-500/30">
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-sidebar-foreground truncate">{user?.firstName} {user?.lastName}</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <div className={`h-1.5 w-1.5 rounded-full ${meta.dot} animate-pulse`} />
                  <p className="text-[10px] text-sidebar-foreground/45">{meta.labelTR}</p>
                </div>
              </div>
            </div>
          </div>

          <SidebarContent className="px-2 py-1">
            {navGroups.map((group) => (
              <SidebarGroup key={group.group} className="py-0.5">
                <SidebarGroupLabel className="text-[9px] font-black text-sidebar-foreground/25 uppercase tracking-widest px-2 mb-0.5">
                  {group.group}
                </SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {group.items.map((item) => {
                      const isActive = location === item.url || (item.url !== "/dashboard" && location.startsWith(item.url));
                      return (
                        <SidebarMenuItem key={item.title}>
                          <SidebarMenuButton asChild isActive={isActive}>
                            <Link href={item.url} className={`flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs transition-all ${
                              isActive
                                ? "bg-blue-500 text-white font-semibold shadow-sm shadow-blue-500/30"
                                : "text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent"
                            }`}>
                              <item.icon className="h-3.5 w-3.5 shrink-0" />
                              {item.title}
                            </Link>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      );
                    })}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            ))}
          </SidebarContent>

          <SidebarFooter className="p-3 border-t border-sidebar-border">
            <button
              onClick={logout}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-sidebar-foreground/50 hover:text-red-400 hover:bg-red-500/10 transition-all"
            >
              <LogOut className="h-3.5 w-3.5" />
              Çıkış Yap
            </button>
          </SidebarFooter>
        </Sidebar>

        {/* ── Main area ── */}
        <div className="flex flex-1 flex-col overflow-hidden min-w-0">
          {/* Top bar */}
          <header className="flex h-12 shrink-0 items-center gap-3 border-b border-border bg-card/50 backdrop-blur-sm px-4 lg:px-5">
            <SidebarTrigger className="text-muted-foreground hover:text-foreground -ml-1" />
            <div className="h-4 w-px bg-border" />
            <p className="text-xs font-semibold text-foreground flex-1">{currentTitle}</p>
            <div className="flex items-center gap-1.5">
              <Link href="/system-status" className="hidden sm:flex items-center gap-1.5 rounded-lg border border-border bg-background/60 px-2.5 py-1 text-[11px] font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-all">
                <Activity className="h-3 w-3 text-emerald-400" />
                <span className="text-emerald-400">Sistem Aktif</span>
              </Link>
              <Link href="/security" className="hidden sm:flex items-center gap-1.5 rounded-lg border border-emerald-500/20 bg-emerald-500/5 px-2.5 py-1 text-[11px] font-medium text-emerald-400 hover:bg-emerald-500/10 transition-all">
                <Shield className="h-3 w-3" />
                Güvenlik
              </Link>
              <Link href="/currency" className="hidden sm:flex items-center gap-1.5 rounded-lg border border-border bg-background/60 px-2.5 py-1 text-[11px] font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-all">
                <Globe className="h-3 w-3 text-blue-400" />
                Kur
              </Link>
              <ThemeToggle />
            </div>
          </header>

          {/* Content */}
          <main className="flex-1 overflow-y-auto p-4 lg:p-5">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
