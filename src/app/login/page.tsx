"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sprout, Shield, ShoppingCart, User, Layers, ArrowRight } from "lucide-react";
import { DEMO_USERS } from "@/lib/data/demoFarms";

type Role = "farmer" | "government" | "buyer" | "admin";

const ROLE_OPTIONS: {
  id: Role;
  label: string;
  icon: typeof User;
  activeClass: string;
  buttonClass: string;
}[] = [
  {
    id: "farmer",
    label: "Farmer",
    icon: User,
    activeClass: "border-emerald-600 bg-emerald-50 text-emerald-700",
    buttonClass: "bg-emerald-600 hover:bg-emerald-700",
  },
  {
    id: "government",
    label: "Government",
    icon: Shield,
    activeClass: "border-blue-600 bg-blue-50 text-blue-700",
    buttonClass: "bg-blue-600 hover:bg-blue-700",
  },
  {
    id: "buyer",
    label: "Buyer",
    icon: ShoppingCart,
    activeClass: "border-amber-600 bg-amber-50 text-amber-700",
    buttonClass: "bg-amber-600 hover:bg-amber-700",
  },
  {
    id: "admin",
    label: "Admin",
    icon: Layers,
    activeClass: "border-violet-600 bg-violet-50 text-violet-700",
    buttonClass: "bg-violet-600 hover:bg-violet-700",
  },
];

export default function LoginPage() {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<Role>("farmer");
  const [email, setEmail] = useState(DEMO_USERS.farmer.email);
  const [password, setPassword] = useState("demo123");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRoleSelect = (role: Role) => {
    setSelectedRole(role);
    setEmail(DEMO_USERS[role].email);
    setPassword("demo123");
    setError(null);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, role: selectedRole }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");

      router.push(data.redirectUrl || "/farmer");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Login failed";
      setError(msg);
      setLoading(false);
    }
  };

  const activeConfig = ROLE_OPTIONS.find((r) => r.id === selectedRole) || ROLE_OPTIONS[0];

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col justify-center px-4 py-12">
      <div className="w-full max-w-md mx-auto">
        <div className="text-center mb-6">
          <Link href="/" className="inline-flex items-center gap-2 text-slate-900">
            <Sprout className="w-6 h-6 text-emerald-600" />
            <span className="font-semibold text-xl tracking-tight">AgriSmart</span>
          </Link>
          <h1 className="text-xl font-semibold text-slate-900 mt-4">
            Sign in to your portal
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Select a role below for instant demo access.
          </p>
        </div>

        <div className="card p-6 space-y-5">
          {/* 2x2 Role Selector */}
          <div className="grid grid-cols-2 gap-2.5">
            {ROLE_OPTIONS.map((role) => {
              const isSelected = selectedRole === role.id;
              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => handleRoleSelect(role.id)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg border text-sm font-medium transition-colors ${
                    isSelected
                      ? role.activeClass
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <role.icon className="w-4 h-4 shrink-0" />
                  <span>{role.label}</span>
                </button>
              );
            })}
          </div>

          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/70 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-sm font-medium text-slate-900 truncate">
                {DEMO_USERS[selectedRole].name}
              </div>
              <div className="text-xs text-slate-500 truncate">
                {DEMO_USERS[selectedRole].title}
              </div>
            </div>
            <span className="badge bg-emerald-50 text-emerald-700 shrink-0">Demo</span>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="label">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input"
              />
            </div>

            <div>
              <label className="label">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`btn w-full py-2.5 text-white ${activeConfig.buttonClass}`}
            >
              <span>{loading ? "Signing in..." : `Sign in as ${activeConfig.label}`}</span>
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <div className="pt-4 border-t border-slate-100 text-center">
            <Link href="/" className="text-xs font-medium text-slate-500 hover:text-slate-900">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
