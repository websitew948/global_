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
import { Truck, AlertCircle, ArrowRight, Lock, Shield, Globe, Activity } from "lucide-react";

const schema = z.object({
  email:    z.string().email("Geçerli bir e-posta adresi girin"),
  password: z.string().min(1, "Şifre gereklidir"),
});
type FormData = z.infer<typeof schema>;

export default function Login() {
  const [, setLocation] = useLocation();
  const { setAuth } = useAuth();
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const login = useMutation({
    mutationFn: async (values: FormData) => {
      const resp = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data?.message || data?.error || "E-posta veya şifre hatalı");
      return data;
    },
    onSuccess: (data: any) => {
      setAuth(data.token, data.user);
      setLocation("/dashboard");
    },
    onError: (err: any) => {
      setError(err?.message || "E-posta veya şifre hatalı");
    },
  });

  const onSubmit = (values: FormData) => {
    setError(null);
    login.mutate(values);
  };

  const fillDemo = () => {
    setValue("email", "admin@biterlogistics.com");
    setValue("password", "password");
  };

  return (
    <div className="flex min-h-screen bg-[#05080f]">
      {/* Left side — branding */}
      <div className="hidden lg:flex flex-col justify-between w-[440px] shrink-0 border-r border-white/5 bg-gradient-to-b from-blue-600/6 to-transparent p-10">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 shadow-lg shadow-blue-500/40">
            <Truck className="h-4.5 w-4.5 text-white" />
          </div>
          <div>
            <span className="text-sm font-black text-white tracking-wide">BITERLOGISTICS</span>
            <p className="text-[9px] text-white/30 tracking-widest uppercase">Global Freight Platform</p>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <blockquote className="text-xl font-black text-white leading-snug mb-3">
              "Dünyayı taşıyan<br />
              <span className="text-blue-400">tek lojistik platformu.</span>"
            </blockquote>
            <p className="text-sm text-white/35">Global · 150+ Ülke · Her Para Birimi</p>
          </div>
          <div className="space-y-2">
            {[
              { icon: Shield, text: "SOC 2 Type II Uyumlu" },
              { icon: Globe,  text: "150+ ülkede aktif" },
              { icon: Activity, text: "%99.9 uptime garantisi" },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-2 text-xs text-white/45">
                <Icon className="h-3.5 w-3.5 text-blue-400" />
                {text}
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {[
            { label: "Aktif Taşıyıcı", value: "12,400+"  },
            { label: "Taşınan Yük",    value: "$4.8B+"   },
            { label: "Zamanında",      value: "98.7%"    },
            { label: "Broker Ücreti",  value: "$0"       },
          ].map(s => (
            <div key={s.label} className="rounded-xl border border-white/5 bg-white/3 p-3.5">
              <p className="text-xl font-black text-white">{s.value}</p>
              <p className="text-[11px] text-white/30 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right side — form */}
      <div className="flex flex-1 items-center justify-center px-5 py-12">
        <div className="w-full max-w-sm">
          {/* Logo mobile */}
          <div className="lg:hidden flex items-center gap-2.5 justify-center mb-8">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 shadow-lg shadow-blue-500/40">
              <Truck className="h-4.5 w-4.5 text-white" />
            </div>
            <span className="text-sm font-black text-white tracking-wide">BITERLOGISTICS</span>
          </div>

          <div className="mb-8">
            <h1 className="text-2xl font-black text-white">Giriş Yap</h1>
            <p className="text-sm text-white/40 mt-1">Hesabınıza erişmek için kimlik bilgilerinizi girin</p>
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-xs text-red-400 mb-5">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-white/60">E-posta</Label>
              <Input
                {...register("email")}
                type="email"
                placeholder="siz@sirket.com"
                className="h-11 text-sm bg-white/5 border-white/10 text-white placeholder:text-white/25 focus:border-blue-500/50 focus:ring-blue-500/20 rounded-xl"
              />
              {errors.email && <p className="text-[11px] text-red-400">{errors.email.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-white/60">Şifre</Label>
              <Input
                {...register("password")}
                type="password"
                placeholder="••••••••"
                className="h-11 text-sm bg-white/5 border-white/10 text-white placeholder:text-white/25 focus:border-blue-500/50 focus:ring-blue-500/20 rounded-xl"
              />
              {errors.password && <p className="text-[11px] text-red-400">{errors.password.message}</p>}
            </div>

            <Button
              type="submit"
              size="sm"
              className="w-full h-11 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white text-sm font-semibold rounded-xl shadow-lg shadow-blue-500/30 gap-2"
              disabled={isSubmitting || login.isPending}
            >
              {login.isPending
                ? "Giriş yapılıyor…"
                : <><Lock className="h-3.5 w-3.5" />Giriş Yap</>}
            </Button>
          </form>

          <div className="mt-6 pt-5 border-t border-white/5">
            <p className="text-center text-[11px] text-white/30 mb-4">
              Hesabınız yok mu?{" "}
              <Link href="/register" className="text-blue-400 hover:text-blue-300 font-medium">
                Kayıt Ol
              </Link>
            </p>
            <button
              onClick={fillDemo}
              className="w-full rounded-xl border border-blue-500/20 bg-blue-500/8 p-4 text-left hover:bg-blue-500/12 transition-colors"
            >
              <p className="text-[11px] font-bold text-blue-400 mb-2">Demo Hesabı (Tıkla → Otomatik Doldur)</p>
              <div className="font-mono text-[11px] text-white/50 space-y-1">
                <p>admin@biterlogistics.com</p>
                <p>password</p>
              </div>
            </button>
          </div>

          <p className="mt-6 text-center text-[11px] text-white/20">
            <Link href="/" className="hover:text-white/50 transition-colors">← Ana Sayfaya Dön</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
