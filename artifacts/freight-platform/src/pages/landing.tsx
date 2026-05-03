import { Link } from "wouter";
import {
  Truck, Globe, Shield, Zap, BarChart3, FileText, DollarSign, Radio,
  Route, Bitcoin, ArrowRight, CheckCircle, Star, Package, Clock,
  Lock, Wallet, ChevronRight, Activity, Map, Users, Fingerprint,
} from "lucide-react";

const FEATURES = [
  { icon: Radio,       title: "Akıllı Dispatch",       desc: "AI destekli yük eşleştirme ile 150+ ülkede gerçek zamanlı atama.",      color: "text-blue-400",    bg: "bg-blue-500/10",    border: "border-blue-500/20"    },
  { icon: Shield,      title: "Global Uyumluluk",      desc: "US FMCSA, AB taşımacılık ve uluslararası düzenlemeler otomatik takip.",  color: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20" },
  { icon: Route,       title: "Güzergah Optimizasyonu",desc: "Çok duraklı rota planlaması — yakıt, tol ve trafik hesabı dahil.",       color: "text-violet-400",  bg: "bg-violet-500/10",  border: "border-violet-500/20"  },
  { icon: Clock,       title: "ELD / HOS Takibi",      desc: "FMCSA uyumlu elektronik kayıt — anlık sürücü saati uyarıları.",         color: "text-cyan-400",    bg: "bg-cyan-500/10",    border: "border-cyan-500/20"    },
  { icon: Wallet,      title: "Bankacılık & Cüzdan",   desc: "Dijital cüzdan, 6 haneli kod, QR ödeme, çoklu para birimi.",             color: "text-amber-400",   bg: "bg-amber-500/10",   border: "border-amber-500/20"   },
  { icon: Bitcoin,     title: "Kripto Ödemeler",       desc: "BTC, ETH, USDT, BNB ile global fatura ödemeleri.",                      color: "text-orange-400",  bg: "bg-orange-500/10",  border: "border-orange-500/20"  },
  { icon: Fingerprint, title: "Biyometrik Güvenlik",   desc: "Face ID ve Parmak İzi ile ödeme onayı — bankacılık seviyesi güvenlik.", color: "text-pink-400",    bg: "bg-pink-500/10",    border: "border-pink-500/20"    },
  { icon: Globe,       title: "Canlı Döviz Kurları",   desc: "20+ fiat ve 6 kripto para anlık çevrim — ücretsiz, gerçek zamanlı.",    color: "text-teal-400",    bg: "bg-teal-500/10",    border: "border-teal-500/20"    },
  { icon: BarChart3,   title: "IFTA & Analitik",       desc: "Otomatik çeyreklik yakıt vergisi hesabı ve derin operasyonel analiz.",   color: "text-pink-400",    bg: "bg-pink-500/10",    border: "border-pink-500/20"    },
  { icon: FileText,    title: "Belge Merkezi",          desc: "BOL, POD ve fatura üretimi — dijital imza ve bulut depolama.",           color: "text-indigo-400",  bg: "bg-indigo-500/10",  border: "border-indigo-500/20"  },
  { icon: Shield,      title: "Güvenlik Tarayıcı",      desc: "Sistem açıklarını otomatik tara, raporla ve düzelt.",                   color: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20" },
  { icon: Activity,    title: "Gerçek Zamanlı Takip",  desc: "Araç konumu, yük durumu ve anlık operasyon izleme.",                    color: "text-blue-400",    bg: "bg-blue-500/10",    border: "border-blue-500/20"    },
];

const STATS = [
  { value: "12,400+", label: "Dünya Geneli Taşıyıcı"  },
  { value: "$4.8B+",  label: "Taşınan Yük Değeri"     },
  { value: "150+",    label: "Desteklenen Ülke"        },
  { value: "98.7%",   label: "Zamanında Teslim Oranı" },
];

const TESTIMONIALS = [
  { quote: "BITERLOGISTICS dispatch süremizi %60 kısalttı. Global kur hesaplayıcı aylık binlerce dolar tasarruf sağlıyor.", name: "James Okafor",    role: "Filo Müdürü, Lagos & Londra",     rating: 5 },
  { quote: "Kripto ödeme entegrasyonu uluslararası fatura ödemelerinde oyunu değiştirdi. Artık banka havalesi gecikmesi yok.", name: "Ana Souza",    role: "Direktör, São Paulo Logistics",   rating: 5 },
  { quote: "Dünya standartlarında uyumluluk takibi. FMCSA'dan AB taşımacılık mevzuatına kadar tek platformda.", name: "Erik Larsen",     role: "Operasyon Lideri, Kopenhag",      rating: 5 },
];

const PRICING = [
  {
    name: "Başlangıç", price: "$89", period: "/ay",
    desc: "Bağımsız operatörler için",
    features: ["5 araca kadar", "Temel dispatch board", "HOS / ELD takibi", "Belge yönetimi", "E-posta destek"],
    cta: "Ücretsiz Dene", highlight: false,
  },
  {
    name: "Profesyonel", price: "$249", period: "/ay",
    desc: "Büyüyen taşıyıcılar için",
    features: ["Sınırsız araç", "AI dispatch + rota", "Dijital bankacılık + QR ödeme", "Kripto ödemeler (BTC/ETH/USDT)", "IFTA otomatik hesap", "Canlı döviz kurları", "7/24 öncelikli destek"],
    cta: "Ücretsiz Dene", highlight: true,
  },
  {
    name: "Kurumsal", price: "Özel", period: "",
    desc: "Büyük ölçekli operasyonlar için",
    features: ["Çok şirket yönetimi", "Beyaz etiket marka", "API erişimi & webhook", "Özel SLA", "Onboarding ekibi", "Global uyumluluk paketi"],
    cta: "Satış ile İletişim", highlight: false,
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-[#05080f] text-white overflow-x-hidden">
      {/* Background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[700px] w-[700px] rounded-full bg-blue-600/10 blur-[130px]" />
        <div className="absolute top-1/3 right-0 h-[500px] w-[500px] rounded-full bg-violet-600/6 blur-[110px]" />
        <div className="absolute bottom-0 left-0 h-[400px] w-[400px] rounded-full bg-blue-600/6 blur-[100px]" />
        <div className="absolute inset-0 opacity-[0.012]" style={{ backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)", backgroundSize: "48px 48px" }} />
      </div>

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-5 max-w-7xl mx-auto">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 shadow-lg shadow-blue-500/40">
            <Truck className="h-4.5 w-4.5 text-white" />
          </div>
          <div>
            <span className="text-sm font-black tracking-wide">BITERLOGISTICS</span>
            <span className="hidden sm:inline ml-2 text-[9px] text-white/30 font-medium border border-white/10 rounded-full px-2 py-0.5 tracking-widest uppercase">Global</span>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-6 text-xs font-medium text-white/45">
          {[["Özellikler","#features"],["Fiyatlar","#pricing"],["Uyumluluk","#compliance"],["Hakkında","#about"]].map(([l, h]) => (
            <a key={l} href={h} className="hover:text-white transition-colors">{l}</a>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <Link href="/login" className="text-xs font-semibold text-white/50 hover:text-white px-3 py-1.5 transition-colors">Giriş Yap</Link>
          <Link href="/register" className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 px-4 py-2 text-xs font-bold text-white transition-all shadow-lg shadow-blue-500/30">
            Başla <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 px-6 pt-16 pb-24 max-w-7xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/8 px-4 py-1.5 text-[11px] text-blue-300 mb-8 font-medium">
          <Globe className="h-3.5 w-3.5" />
          150+ ülkede aktif hizmet
        </div>
        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black leading-none tracking-tight mb-6">
          <span className="bg-gradient-to-b from-white to-white/70 bg-clip-text text-transparent">Dünyayı Taşıyan</span>
          <br />
          <span className="bg-gradient-to-r from-blue-400 via-blue-300 to-violet-400 bg-clip-text text-transparent">Lojistik OS</span>
        </h1>
        <p className="text-base sm:text-lg text-white/50 max-w-2xl mx-auto mb-10 leading-relaxed">
          Dispatch, uyumluluk, bankacılık, kripto ödemeler, biyometrik güvenlik ve canlı döviz kurları —
          filonuzun global olarak çalışması için ihtiyacınız olan her şey.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link href="/register" className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 px-7 py-3.5 text-sm font-bold text-white shadow-2xl shadow-blue-500/30 transition-all">
            14 Gün Ücretsiz Dene <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/login" className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 px-7 py-3.5 text-sm font-semibold text-white transition-all">
            Demo Girişi <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
        <p className="mt-4 text-[11px] text-white/25">Kredi kartı gerekmez · İstediğiniz zaman iptal · SOC 2 Type II Uyumlu</p>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-16 max-w-3xl mx-auto">
          {STATS.map(s => (
            <div key={s.label} className="rounded-2xl border border-white/5 bg-white/3 p-4">
              <p className="text-2xl font-black text-white">{s.value}</p>
              <p className="text-[11px] text-white/35 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="relative z-10 px-6 py-20 max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-[11px] font-bold text-blue-400 uppercase tracking-widest mb-3">Özellikler</p>
          <h2 className="text-3xl sm:text-4xl font-black text-white mb-3">Her Şey Bir Arada</h2>
          <p className="text-sm text-white/40 max-w-lg mx-auto">Operasyonunuzu yönetmek için ihtiyaç duyduğunuz 12+ modül, tek platformda.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {FEATURES.map((f) => (
            <div key={f.title} className={`group rounded-2xl border ${f.border} ${f.bg} p-5 hover:bg-white/5 transition-all`}>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 mb-4 group-hover:scale-105 transition-transform">
                <f.icon className={`h-5 w-5 ${f.color}`} />
              </div>
              <p className={`text-sm font-bold mb-1.5 ${f.color}`}>{f.title}</p>
              <p className="text-xs text-white/40 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Compliance */}
      <section id="compliance" className="relative z-10 px-6 py-20 max-w-7xl mx-auto">
        <div className="rounded-3xl border border-emerald-500/15 bg-gradient-to-br from-emerald-500/5 to-transparent p-8 sm:p-12">
          <div className="grid lg:grid-cols-2 gap-10 items-center">
            <div>
              <p className="text-[11px] font-bold text-emerald-400 uppercase tracking-widest mb-3">Uyumluluk</p>
              <h2 className="text-3xl font-black text-white mb-4">Global Düzenlemeler,<br />Otomatik Takip</h2>
              <p className="text-sm text-white/50 leading-relaxed mb-6">
                US FMCSA, DOT, EU Transport düzenlemeleri ve 150+ ülke mevzuatı — tüm uyumluluk
                gereksinimlerinizi tek panelden izleyin ve yönetin.
              </p>
              <div className="space-y-3">
                {["FMCSA CSA Skoru Takibi","DOT Denetim Hazırlığı","Sürücü Lisans Süresi Uyarıları","Uluslararası Taşımacılık Belgesi Yönetimi","Otomatik Uyum Raporu Oluşturma"].map(item => (
                  <div key={item} className="flex items-center gap-2.5 text-sm text-white/70">
                    <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />
                    {item}
                  </div>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "ABD (FMCSA)", status: "Uyumlu",   color: "emerald" },
                { label: "AB Taşımacılık", status: "Uyumlu", color: "emerald" },
                { label: "Kanada (CTAPPH)", status: "Uyumlu", color: "emerald" },
                { label: "Avustralya (HVNL)", status: "Uyumlu", color: "emerald" },
                { label: "Meksika (SCT)", status: "Uyumlu", color: "emerald" },
                { label: "Türkiye (UDH)", status: "Uyumlu", color: "emerald" },
              ].map(r => (
                <div key={r.label} className="rounded-xl border border-emerald-500/15 bg-emerald-500/5 p-3.5">
                  <div className="flex items-center gap-1.5 mb-1">
                    <div className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <p className="text-[10px] font-bold text-emerald-400">{r.status}</p>
                  </div>
                  <p className="text-xs text-white/60">{r.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="relative z-10 px-6 py-20 max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-[11px] font-bold text-blue-400 uppercase tracking-widest mb-3">Kullanıcı Yorumları</p>
          <h2 className="text-3xl font-black text-white">Taşıyıcılar Ne Diyor?</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {TESTIMONIALS.map((t, i) => (
            <div key={i} className="rounded-2xl border border-white/5 bg-white/3 p-6">
              <div className="flex gap-0.5 mb-4">
                {Array(t.rating).fill(0).map((_, j) => (
                  <Star key={j} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-sm text-white/70 leading-relaxed mb-5">"{t.quote}"</p>
              <div>
                <p className="text-xs font-bold text-white">{t.name}</p>
                <p className="text-[11px] text-white/35 mt-0.5">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="relative z-10 px-6 py-20 max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-[11px] font-bold text-blue-400 uppercase tracking-widest mb-3">Fiyatlandırma</p>
          <h2 className="text-3xl font-black text-white mb-3">Şeffaf, Öngörülebilir</h2>
          <p className="text-sm text-white/40">Gizli ücret yok. İstediğiniz zaman iptal.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-5 max-w-5xl mx-auto">
          {PRICING.map((plan) => (
            <div key={plan.name} className={`relative rounded-2xl border p-6 ${
              plan.highlight
                ? "border-blue-500/40 bg-gradient-to-b from-blue-500/12 to-transparent"
                : "border-white/8 bg-white/3"
            }`}>
              {plan.highlight && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-blue-500 to-blue-700 px-4 py-1 text-[10px] font-bold text-white shadow-lg shadow-blue-500/30">
                  En Popüler
                </div>
              )}
              <p className="text-sm font-bold text-white">{plan.name}</p>
              <p className="text-[11px] text-white/35 mt-0.5 mb-4">{plan.desc}</p>
              <div className="flex items-baseline gap-0.5 mb-5">
                <span className="text-3xl font-black text-white">{plan.price}</span>
                <span className="text-sm text-white/35">{plan.period}</span>
              </div>
              <div className="space-y-2.5 mb-6">
                {plan.features.map((f) => (
                  <div key={f} className="flex items-center gap-2 text-xs text-white/60">
                    <CheckCircle className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                    {f}
                  </div>
                ))}
              </div>
              <Link
                href="/register"
                className={`flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition-all ${
                  plan.highlight
                    ? "bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-lg shadow-blue-500/25"
                    : "border border-white/10 bg-white/5 hover:bg-white/10 text-white"
                }`}
              >
                {plan.cta} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section id="about" className="relative z-10 px-6 py-20 max-w-7xl mx-auto">
        <div className="rounded-3xl border border-blue-500/20 bg-gradient-to-br from-blue-600/10 via-transparent to-violet-600/5 p-10 sm:p-16 text-center">
          <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">
            Operasyonunuzu Bugün Başlatın
          </h2>
          <p className="text-sm text-white/50 max-w-lg mx-auto mb-8">
            14 gün ücretsiz deneme. Kurulum gerektirmez. Kredi kartı istemiyoruz.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/register" className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 px-8 py-3.5 text-sm font-bold text-white shadow-2xl shadow-blue-500/30 transition-all">
              Hemen Başla <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/login" className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 px-8 py-3.5 text-sm font-semibold text-white transition-all">
              Demo'yu İncele
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/5 px-6 py-8 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-500">
              <Truck className="h-3.5 w-3.5 text-white" />
            </div>
            <span className="text-xs font-black text-white tracking-wide">BITERLOGISTICS</span>
          </div>
          <p className="text-[11px] text-white/20">© 2025 BITERLOGISTICS. Tüm hakları saklıdır.</p>
          <div className="flex items-center gap-4 text-[11px] text-white/30">
            <a href="#" className="hover:text-white transition-colors">Gizlilik</a>
            <a href="#" className="hover:text-white transition-colors">Kullanım Şartları</a>
            <a href="#" className="hover:text-white transition-colors">Destek</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
