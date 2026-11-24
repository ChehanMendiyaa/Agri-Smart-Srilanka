"use client";

import React from "react";
import { DEMO_USERS } from "@/lib/data/demoFarms";
import { Users, Shield, Key, CheckCircle2, UserCheck } from "lucide-react";

export default function AdminUsersPage() {
  const userList = Object.values(DEMO_USERS);

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-purple-950 via-slate-900 to-purple-900 text-white rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-800/80 border border-purple-700 text-xs font-bold text-purple-200 mb-2">
            <Users className="w-3.5 h-3.5" />
            <span>Role-Based Access Control (RBAC) Governance</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            User Roles & Access Permissions
          </h1>
          <p className="text-purple-100 text-xs sm:text-sm mt-1 max-w-xl">
            Governing user tiers for farmers, government agricultural officers, commercial buyers, and national system administrators.
          </p>
        </div>
      </div>

      {/* Demo Credentials Documentation Box (Requirement 19) */}
      <div className="p-6 rounded-3xl bg-amber-50 border border-amber-200 space-y-3">
        <div className="flex items-center gap-2 text-amber-950 font-extrabold text-sm">
          <Key className="w-4 h-4 text-amber-700" />
          <span>Demo Authentication Credentials & Persona Logins</span>
        </div>
        <p className="text-xs text-amber-900 leading-relaxed">
          The platform includes 4 pre-configured personas for demonstration and testing. You can also use the floating <strong>"Demo Persona Switcher"</strong> at the bottom right of any screen to test all views instantly without logging out.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 pt-2 text-xs">
          <div className="bg-white p-3 rounded-xl border border-amber-200">
            <span className="font-bold text-emerald-800 block">🌾 Farmer Account</span>
            <div className="text-[11px] font-mono text-slate-700 mt-1">farmer@agrismart.lk</div>
            <div className="text-[11px] font-mono text-slate-500">password: demo123</div>
          </div>

          <div className="bg-white p-3 rounded-xl border border-amber-200">
            <span className="font-bold text-blue-800 block">🏛️ Gov Officer</span>
            <div className="text-[11px] font-mono text-slate-700 mt-1">officer@agrismart.lk</div>
            <div className="text-[11px] font-mono text-slate-500">password: demo123</div>
          </div>

          <div className="bg-white p-3 rounded-xl border border-amber-200">
            <span className="font-bold text-amber-800 block">🛒 Buyer Account</span>
            <div className="text-[11px] font-mono text-slate-700 mt-1">buyer@agrismart.lk</div>
            <div className="text-[11px] font-mono text-slate-500">password: demo123</div>
          </div>

          <div className="bg-white p-3 rounded-xl border border-amber-200">
            <span className="font-bold text-purple-800 block">⚙️ Admin Console</span>
            <div className="text-[11px] font-mono text-slate-700 mt-1">admin@agrismart.lk</div>
            <div className="text-[11px] font-mono text-slate-500">password: demo123</div>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h3 className="font-extrabold text-base text-slate-900">
            Active Registered Profiles & Roles
          </h3>
        </div>

        <div className="divide-y divide-slate-100 text-xs">
          {userList.map((user) => (
            <div key={user.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-slate-900 text-sm">{user.name}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      user.role === "farmer"
                        ? "bg-emerald-100 text-emerald-800"
                        : user.role === "government"
                        ? "bg-blue-100 text-blue-800"
                        : user.role === "buyer"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-purple-100 text-purple-800"
                    }`}
                  >
                    {user.role}
                  </span>
                </div>
                <p className="text-slate-500 text-[11px]">
                  Email: <strong>{user.email}</strong> • Phone: {user.phone}
                </p>
                <p className="text-slate-600 text-[11px]">
                  {user.title} {user.organization ? `• ${user.organization}` : ""}
                </p>
              </div>

              <div className="shrink-0">
                <button
                  onClick={() => alert(`Reviewing permissions for ${user.name}`)}
                  className="px-3.5 py-1.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-xs"
                >
                  Manage Permissions
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
