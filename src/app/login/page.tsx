"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import useSWR from "swr";
import {
  Sprout,
  Shield,
  ShoppingCart,
  User,
  Layers,
  ArrowRight,
  Eye,
  EyeOff,
} from "lucide-react";
import { useLanguage } from "@/components/shared/LanguageContext";
import {
  Button,
  Card,
  Field,
  Input,
  Select,
  Tabs,
  LanguageSwitcher,
} from "@/components/ui";
import { swrFetcher } from "@/lib/client/fetcher";
import { sanitizeNextUrl } from "@/lib/auth/session";

type Role = "farmer" | "government" | "buyer" | "admin";

const DEMO_ENABLED = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

const DEMO_PRESETS: Array<{
  role: Role;
  label: string;
  email: string;
  icon: typeof User;
}> = [
  { role: "farmer", label: "Farmer", email: "farmer@agrismart.lk", icon: User },
  { role: "government", label: "Government", email: "officer@agrismart.lk", icon: Shield },
  { role: "buyer", label: "Buyer", email: "buyer@agrismart.lk", icon: ShoppingCart },
  { role: "admin", label: "Admin", email: "admin@agrismart.lk", icon: Layers },
];

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t, language } = useLanguage();
  const { data: refData } = useSWR<{ districts?: Array<{ id: string; name: string }> }>(
    "/api/reference",
    swrFetcher
  );
  const districtOptions = refData?.districts || [];

  const [mode, setMode] = useState<"signin" | "register">(
    searchParams.get("mode") === "register" ? "register" : "signin"
  );
  useEffect(() => {
    if (searchParams.get("mode") === "register") {
      setMode("register");
    }
  }, [searchParams]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("Nuwara Eliya");

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const applyDemoPreset = (presetEmail: string) => {
    setEmail(presetEmail);
    setPassword("demo1234");
    setFormError(null);
    setFieldErrors({});
  };

  const validateSignIn = () => {
    const errors: Record<string, string> = {};
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = t.auth.invalidEmail;
    }
    if (!password) {
      errors.password = t.auth.passwordRequired;
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateRegister = () => {
    const errors: Record<string, string> = {};
    if (name.trim().length < 2) errors.name = t.auth.nameRequired;
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = t.auth.invalidEmail;
    }
    if (phone.trim().length < 7) errors.phone = t.auth.phoneRequired;
    if (password.length < 8) errors.password = t.auth.passwordMin;
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (mode === "signin" && !validateSignIn()) return;
    if (mode === "register" && !validateRegister()) return;

    setLoading(true);
    try {
      const endpoint = mode === "signin" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "signin"
          ? { email: email.trim(), password }
          : { name: name.trim(), email: email.trim(), password, phone: phone.trim(), district, language };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Unable to authenticate.");
      }

      const redirectTarget = json.data?.redirectUrl || json.redirectUrl || "/farmer";
      const requestedNext = searchParams.get("next");
      const target =
        mode === "signin" && requestedNext
          ? sanitizeNextUrl(requestedNext, redirectTarget)
          : redirectTarget;

      router.replace(target);
      router.refresh();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Authentication failed.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-muted flex flex-col justify-center px-4 py-10">
      <div className="w-full max-w-md mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2 text-slate-900">
            <Sprout className="w-6 h-6 text-emerald-600" aria-hidden="true" />
            <span className="font-semibold text-xl tracking-tight">{t.appName}</span>
          </Link>
          <LanguageSwitcher compact />
        </div>

        <div className="text-center">
          <h1 className="text-2xl font-semibold text-slate-900">
            {mode === "signin" ? t.auth.signInTitle : t.auth.registerTitle}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {mode === "signin" ? t.auth.signInSubtitle : t.auth.registerSubtitle}
          </p>
        </div>

        <Card className="space-y-5">
          <Tabs
            value={mode}
            onChange={(k) => {
              setMode(k as "signin" | "register");
              setFormError(null);
              setFieldErrors({});
            }}
            options={[
              { id: "signin", label: t.auth.signInTab },
              { id: "register", label: t.auth.registerTab },
            ]}
            className="w-full"
          />

          {mode === "signin" && DEMO_ENABLED && (
            <div className="p-3 rounded-lg bg-emerald-50/70 border border-emerald-200 space-y-2">
              <p className="text-xs text-emerald-900 font-medium">{t.auth.demoNotice}</p>
              <div className="grid grid-cols-2 gap-2">
                {DEMO_PRESETS.map((preset) => (
                  <button
                    key={preset.role}
                    type="button"
                    onClick={() => applyDemoPreset(preset.email)}
                    className="flex items-center gap-2 px-2.5 py-2 rounded-lg border border-emerald-200 bg-white text-xs font-medium text-slate-700 hover:bg-emerald-50 transition-colors"
                  >
                    <preset.icon className="w-3.5 h-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
                    <span>{preset.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {formError && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-status-dangerBg border border-status-dangerBorder text-status-dangerFg text-xs font-medium"
            >
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {mode === "register" && (
              <>
                <Field label={t.auth.nameLabel} htmlFor="auth-name" required error={fieldErrors.name}>
                  <Input
                    id="auth-name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    hasError={Boolean(fieldErrors.name)}
                  />
                </Field>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Field label={t.auth.phoneLabel} htmlFor="auth-phone" required error={fieldErrors.phone}>
                    <Input
                      id="auth-phone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="0771234567"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      hasError={Boolean(fieldErrors.phone)}
                    />
                  </Field>

                  <Field label={t.auth.districtLabel} htmlFor="auth-district" required>
                    <Select
                      id="auth-district"
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                    >
                      {districtOptions.length > 0 ? (
                        districtOptions.map((d) => (
                          <option key={d.id} value={d.name}>
                            {d.name}
                          </option>
                        ))
                      ) : (
                        <option value={district}>{district}</option>
                      )}
                    </Select>
                  </Field>
                </div>
              </>
            )}

            <Field label={t.auth.emailLabel} htmlFor="auth-email" required error={fieldErrors.email}>
              <Input
                id="auth-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                hasError={Boolean(fieldErrors.email)}
              />
            </Field>

            <Field label={t.auth.passwordLabel} htmlFor="auth-password" required error={fieldErrors.password}>
              <div className="relative">
                <Input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={mode === "signin" ? "current-password" : "new-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  hasError={Boolean(fieldErrors.password)}
                  className="pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? t.auth.hidePassword : t.auth.showPassword}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-500 hover:text-slate-800 rounded"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </Field>

            <Button
              type="submit"
              loading={loading}
              className="w-full"
              rightIcon={!loading ? <ArrowRight className="w-4 h-4" aria-hidden="true" /> : undefined}
            >
              {mode === "signin"
                ? loading
                  ? t.auth.signingIn
                  : t.auth.signInBtn
                : loading
                  ? t.auth.registering
                  : t.auth.registerBtn}
            </Button>
          </form>

          <div className="pt-3 border-t border-slate-100 text-center">
            <Link href="/" className="text-xs font-medium text-slate-600 hover:text-slate-900">
              {t.auth.backToHome}
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface-muted" />}>
      <LoginContent />
    </Suspense>
  );
}
