"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import useSWR from "swr";
import {
  Sprout,
  ArrowRight,
  Eye,
  EyeOff,
} from "lucide-react";
import { useLanguage } from "@/components/shared/LanguageContext";
import { apiErrorCodeForStatus } from "@/lib/client/fetcher";
import { translateApiError } from "@/lib/i18n/translations";
import {
  Button,
  Card,
  Field,
  Input,
  Select,
  Tabs,
  LanguageSwitcher,
} from "@/components/ui";
import Image from "next/image";
import { swrFetcher } from "@/lib/client/fetcher";
import { sanitizeNextUrl } from "@/lib/auth/session";

type RegistrationRole = "farmer" | "buyer" | "government" | "admin";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t, language } = useLanguage();
  const { data: refData } = useSWR<{ districts?: Array<{ id: string; name: string }> }>(
    "/api/reference",
    swrFetcher
  );
  const districtOptions = refData?.districts || [];

  const [mode, setMode] = useState<"signin" | "register" | "bootstrap">(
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
  const [district, setDistrict] = useState("");
  const [registrationRole, setRegistrationRole] = useState<RegistrationRole>("farmer");
  const [invitationCode, setInvitationCode] = useState("");
  const [bootstrapSecret, setBootstrapSecret] = useState("");

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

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
    if (password.length < (mode === "bootstrap" ? 12 : 8)) {
      errors.password = mode === "bootstrap" ? t.auth.bootstrapPasswordMin : t.auth.passwordMin;
    } else if (new TextEncoder().encode(password).length > 72) {
      errors.password = t.auth.passwordMaxBytes;
    }
    if (mode === "bootstrap" && !bootstrapSecret.trim()) {
      errors.bootstrapSecret = t.auth.bootstrapSecretLabel;
    }
    if (
      mode === "register" &&
      (registrationRole === "government" || registrationRole === "admin") &&
      !invitationCode.trim()
    ) {
      errors.invitationCode = t.auth.invitationCodeLabel;
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (mode === "signin" && !validateSignIn()) return;
    if (mode !== "signin" && !validateRegister()) return;

    setLoading(true);
    try {
      const endpoint =
        mode === "signin"
          ? "/api/auth/login"
          : mode === "bootstrap"
            ? "/api/auth/bootstrap"
            : "/api/auth/register";
      const payload =
        mode === "signin"
          ? { email: email.trim(), password }
          : {
              name: name.trim(),
              email: email.trim(),
              password,
              phone: phone.trim(),
              district,
              language,
              ...(mode === "bootstrap"
                ? { bootstrapSecret: bootstrapSecret.trim() }
                : { role: registrationRole, invitationCode: invitationCode.trim() || undefined }),
            };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(translateApiError(language, typeof json.code === "string" ? json.code : apiErrorCodeForStatus(res.status)));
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
      setFormError(err instanceof TypeError ? translateApiError(language, "ERR_REQUEST_FAILED") : err instanceof Error ? err.message : translateApiError(language, "ERR_REQUEST_FAILED"));
      setLoading(false);
    }
  };

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#0f2a1c]">
      <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden">
        <Image
          src="/images/login-tea-hills.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="login-bg-zoom object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0b2416]/90 via-[#0f3320]/65 to-[#0b2416]/45" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b2416]/80 via-transparent to-[#0b2416]/30" />
      </div>
      <p className="absolute bottom-3 right-4 z-10 text-[0.68rem] text-white/60">{t.common.photoCredit}</p>
      <div className="relative mx-auto grid min-h-screen max-w-7xl items-center gap-10 px-4 py-8 sm:px-6 lg:grid-cols-[.9fr_1.1fr] lg:gap-16 lg:px-8">
        <aside className="relative hidden min-h-[42rem] flex-col justify-between overflow-hidden rounded-2xl bg-transparent p-8 text-white lg:flex xl:p-10 animate-in fade-in slide-in-from-left-4 duration-700">
          <div className="relative">
            <Link href="/" className="inline-flex items-center gap-2 text-white">
              <Sprout className="h-6 w-6" aria-hidden="true" />
              <span className="text-lg font-semibold tracking-tight">{t.appName}</span>
            </Link>
            <h2 className="mt-16 max-w-md text-4xl font-bold leading-tight tracking-tight drop-shadow-lg xl:text-5xl">{t.hero.headline}</h2>
            <p className="mt-5 max-w-md text-base leading-7 text-white/85 drop-shadow">{t.hero.description}</p>
          </div>
          <div className="relative max-w-md rounded-xl border border-white/20 bg-white/10 p-5 backdrop-blur-md">
            <p className="text-xs font-semibold uppercase tracking-wide text-white/70">{t.landing.featuresTitle}</p>
            <ul className="mt-4 space-y-3 text-sm text-white/90">
              {t.landing.features.slice(0, 3).map((feature) => (
                <li key={feature.title} className="flex items-start gap-2">
                  <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-white/80" />
                  <span>{feature.title}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <div className="w-full max-w-md mx-auto space-y-5 rounded-2xl bg-white/95 p-5 shadow-2xl backdrop-blur-md sm:p-7 my-4 lg:my-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2 text-slate-900">
            <Sprout className="w-6 h-6 text-emerald-600" aria-hidden="true" />
            <span className="font-semibold text-xl tracking-tight">{t.appName}</span>
          </Link>
          <LanguageSwitcher compact />
        </div>

        <div className="text-center">
          <h1 className="text-2xl font-semibold text-slate-900">
            {mode === "signin"
              ? t.auth.signInTitle
              : mode === "bootstrap"
                ? t.auth.bootstrapTitle
                : t.auth.registerTitle}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {mode === "signin"
              ? t.auth.signInSubtitle
              : mode === "bootstrap"
                ? t.auth.bootstrapSubtitle
                : t.auth.registerSubtitle}
          </p>
        </div>

        <Card className="space-y-5">
          <Tabs
            value={mode}
            onChange={(k) => {
              setMode(k as "signin" | "register" | "bootstrap");
              setFormError(null);
              setFieldErrors({});
            }}
            options={[
              { id: "signin", label: t.auth.signInTab },
              { id: "register", label: t.auth.registerTab },
              { id: "bootstrap", label: t.auth.bootstrapTab },
            ]}
            className="w-full"
          />

          {formError && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-status-dangerBg border border-status-dangerBorder text-status-dangerFg text-xs font-medium"
            >
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {mode !== "signin" && (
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

                {mode === "register" && (
                  <>
                    <Field label={t.auth.roleLabel} htmlFor="auth-role" required>
                      <Select
                        id="auth-role"
                        value={registrationRole}
                        onChange={(e) => setRegistrationRole(e.target.value as RegistrationRole)}
                      >
                        <option value="farmer">{t.auth.farmerRole}</option>
                        <option value="buyer">{t.auth.buyerRole}</option>
                        <option value="government">{t.auth.governmentRole}</option>
                        <option value="admin">{t.auth.adminRole}</option>
                      </Select>
                    </Field>
                    {(registrationRole === "government" || registrationRole === "admin") && (
                      <Field
                        label={t.auth.invitationCodeLabel}
                        htmlFor="auth-invitation"
                        required
                        error={fieldErrors.invitationCode}
                      >
                        <Input
                          id="auth-invitation"
                          type="password"
                          autoComplete="one-time-code"
                          value={invitationCode}
                          onChange={(e) => setInvitationCode(e.target.value)}
                          hasError={Boolean(fieldErrors.invitationCode)}
                        />
                      </Field>
                    )}
                  </>
                )}

                {mode === "bootstrap" && (
                  <Field
                    label={t.auth.bootstrapSecretLabel}
                    htmlFor="auth-bootstrap-secret"
                    required
                    error={fieldErrors.bootstrapSecret}
                  >
                    <Input
                      id="auth-bootstrap-secret"
                      type="password"
                      autoComplete="one-time-code"
                      value={bootstrapSecret}
                      onChange={(e) => setBootstrapSecret(e.target.value)}
                      hasError={Boolean(fieldErrors.bootstrapSecret)}
                    />
                  </Field>
                )}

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
                      <option value="">{t.cropRec.selectDistrict}</option>
                      {districtOptions.length > 0 ? (
                        districtOptions.map((d) => (
                          <option key={d.id} value={d.name}>
                            {d.name}
                          </option>
                        ))
                      ) : null}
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
                : mode === "bootstrap"
                  ? loading
                    ? t.auth.registering
                    : t.auth.bootstrapBtn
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
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface-muted" />}>
      <LoginContent />
    </Suspense>
  );
}
