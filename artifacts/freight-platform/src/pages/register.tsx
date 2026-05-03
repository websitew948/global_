import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Truck, AlertCircle, Package, Gauge, CheckCircle, ArrowRight, Users, Globe } from "lucide-react";

const schema = z.object({
  firstName: z.string().min(1, "Ad gereklidir"),
  lastName:  z.string().min(1, "Soyad gereklidir"),
  email:     z.string().email("Geçerli bir e-posta girin"),
  password:  z.string().min(8, "Şifre en az 8 karakter olmalıdır"),
  phone:     z.string().optional(),
  role:      z.enum(["dispatcher", "shipper", "driver"]),
});
type FormData = z.infer<typeof schema>;

const ROLES = [
  {
    value: "dispatcher" as const,
    label: "Taşıyıcı",
    subtitle: "Kamyon Sahibi / Filo Yöneticisi",
    icon: Truck,
    color: "text-blue-400",
    border: "border-blue-500/20",
    bg: "bg-blue-500/8",
    activeBg: "bg-blue-500/15",
    activeBorder: "border-blue-500/40",
  },
  {
    value: "shipper" as const,
    label: "Gönderici",
    subtitle: "Yük Sahibi / Sevkiyatçı",
    icon: Package,
    color: "text-emerald-400",
    border: "border-emerald-500/20",
    bg: "bg-emerald-500/8",
    activeBg: "bg-emerald-500/15",
    activeBorder: "border-emerald-500/40",
  },
  {
    value: "driver" as const,
    label: "Sürücü",
    subtitle: "CDL Sürücüsü / Owner-Operator",
    icon: Gauge,
    color: "text-violet-400",
    border: "border-violet-500/20",
    bg: "bg-violet-500/8",
    activeBg: "bg-violet-500/15",
    activeBorder: "border-violet-500/40",
  },
];

const BENEFITS = [
  "14 gün ücretsiz deneme",
  "Kredi kartı gerekmez",
  "150+ ülkede aktif",
  "7/24 destek",
];

export default function Register() {
  const [, setLocation] = useLocation();
  const { setAuth } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [selectedRole, setSelectedRole] = useState<"dispatcher" | "shipper" | "driver">("dispatcher");

  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { role: "dispatcher" },
  });

  const reg = useMutation({
    mutationFn: async (values: FormData) => {
      const resp = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data?.message || data?.error || "Kayıt sırasında bir hata oluştu");
      return data;
    },
    onSuccess: (data: any) => {
      setAuth(data.token, data.user);
      setLocation("/dashboard");
    },
    onError: (err: any) => {
      setError(err?.message || "Kayıt sırasında bir hata oluştu");
    },
  });

  const onSubmit = (values: FormData) => {
    setError(null);
    reg.mutate(values);
  };

  const selectRole = (role: "dispatcher" | "shipper" | "driver") => {
    setSelectedRole(role);
    setValue("role", role);
  };

  return (
    <div className="flex min-h-screen bg-[#05080f]">
      {/* Left branding */}
      <div className="hidden lg:flex flex-col justify-between w-[400px] shrink-0 border-r border-white/5 bg-gradient-to-b from-blue-600/5 to-transparent p-10">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 shadow-lg shadow-blue-500/40">
            <Truck className="h-4.5 w-4.5 text-white" />
          </div>
          <div>
            <span className="text-sm font-black text-white tracking-wide">BITERLOGISTICS</span>
            <p className="text-[9px] text-white/30 tracking-widest uppercase">Global Freight Platform</p>
          </div>
        </div>

        <div className="space-y-8">
          <div>
            <h2 className="text-xl font-black text-white leading-snug mb-3">
              Operasyonunuzu<br />
              <span className="text-blue-400">hemen başlatın.</span>
            </h2>
            <p className="text-sm text-white/40 leading-relaxed">
              150+ ülkede aktif taşıyıcılar BITERLOGISTICS ile filolarını yönetiyor.
            </p>
          </div>
          <div className="space-y-3">
            {BENEFITS.map(b => (
              <div key={b} className="flex items-center gap-2.5 text-sm text-white/60">
                <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />
                {b}
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {[
            { label: "Aktif Taşıyıcı", value: "12,400+" },
            { label: "Ülke",           value: "150+"    },
            { label: "Zamanında",      value: "98.7%"   },
            { label: "Destek",         value: "7/24"    },
          ].map(s => (
            <div key={s.label} className="rounded-xl border border-white/5 bg-white/3 p-3">
              <p className="text-lg font-black text-white">{s.value}</p>
              <p className="text-[10px] text-white/30 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Form */}
      <div className="flex flex-1 items-center justify-center px-5 py-12 overflow-y-auto">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2.5 justify-center mb-8">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 shadow-lg shadow-blue-500/40">
              <Truck className="h-4 w-4 text-white" />
            </div>
            <span className="text-sm font-black text-white tracking-wide">BITERLOGISTICS</span>
          </div>

          <div className="mb-7">
            <h1 className="text-2xl font-black text-white">Hesap Oluştur</h1>
            <p className="text-sm text-white/40 mt-1">14 gün ücretsiz deneyin — kredi kartı gerekmez</p>
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-xs text-red-400 mb-5">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Role selector */}
            <div className="space-y-2">
              <Label className="text-xs font-medium text-white/60">Hesap Türü</Label>
              <div className="grid grid-cols-3 gap-2">
                {ROLES.map(r => {
                  const isActive = selectedRole === r.value;
                  return (
                    <button
                      key={r.value}
                      type="button"
                      onClick={() => selectRole(r.value)}
                      className={`rounded-xl border p-3 text-left transition-all ${
                        isActive ? `${r.activeBorder} ${r.activeBg}` : `${r.border} ${r.bg} hover:border-white/20`
                      }`}
                    >
                      <r.icon className={`h-4 w-4 mb-1.5 ${isActive ? r.color : "text-white/30"}`} />
                      <p className={`text-[11px] font-bold ${isActive ? r.color : "text-white/50"}`}>{r.label}</p>
                      <p className="text-[9px] text-white/25 mt-0.5">{r.subtitle}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs text-white/60">Ad</Label>
                <Input {...register("firstName")} placeholder="Ahmet" className="h-10 text-sm bg-white/5 border-white/10 text-white placeholder:text-white/25 rounded-xl" />
                {errors.firstName && <p className="text-[11px] text-red-400">{errors.firstName.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-white/60">Soyad</Label>
                <Input {...register("lastName")} placeholder="Yılmaz" className="h-10 text-sm bg-white/5 border-white/10 text-white placeholder:text-white/25 rounded-xl" />
                {errors.lastName && <p className="text-[11px] text-red-400">{errors.lastName.message}</p>}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-white/60">E-posta</Label>
              <Input {...register("email")} type="email" placeholder="siz@sirket.com" className="h-10 text-sm bg-white/5 border-white/10 text-white placeholder:text-white/25 rounded-xl" />
              {errors.email && <p className="text-[11px] text-red-400">{errors.email.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-white/60">Şifre</Label>
              <Input {...register("password")} type="password" placeholder="En az 8 karakter" className="h-10 text-sm bg-white/5 border-white/10 text-white placeholder:text-white/25 rounded-xl" />
              {errors.password && <p className="text-[11px] text-red-400">{errors.password.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-white/60">Telefon (isteğe bağlı)</Label>
              <Input {...register("phone")} type="tel" placeholder="+90 555 000 00 00" className="h-10 text-sm bg-white/5 border-white/10 text-white placeholder:text-white/25 rounded-xl" />
            </div>

            <Button
              type="submit"
              className="w-full h-11 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white text-sm font-semibold rounded-xl shadow-lg shadow-blue-500/30 gap-2"
              disabled={isSubmitting || reg.isPending}
            >
              {reg.isPending
                ? "Hesap oluşturuluyor…"
                : <><ArrowRight className="h-3.5 w-3.5" />Hesap Oluştur</>}
            </Button>
          </form>

          <p className="mt-5 text-center text-[11px] text-white/30">
            Zaten hesabınız var mı?{" "}
            <Link href="/login" className="text-blue-400 hover:text-blue-300 font-medium">Giriş yapın</Link>
          </p>
          <p className="mt-2 text-center text-[11px] text-white/20">
            <Link href="/" className="hover:text-white/50 transition-colors">← Ana Sayfaya Dön</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
