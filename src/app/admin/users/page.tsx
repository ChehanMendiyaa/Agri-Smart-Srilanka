"use client";

import React from "react";
import { DEMO_USERS } from "@/lib/data/demoFarms";
import { Key } from "lucide-react";

const DEMO_ACCOUNTS = [
  { role: "Farmer", email: "farmer@agrismart.lk", tone: "text-emerald-700" },
  { role: "Government", email: "officer@agrismart.lk", tone: "text-blue-700" },
  { role: "Buyer", email: "buyer@agrismart.lk", tone: "text-amber-700" },
  { role: "Admin", email: "admin@agrismart.lk", tone: "text-violet-700" },
];

export default function AdminUsersPage() {
  const userList = Object.values(DEMO_USERS);

  return (
    <div className="space-y-6">
      <div className="card border-l-4 border-l-violet-600">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Users & Role Permissions
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Manage access tiers for farmers, government officers, commercial buyers, and admins.
        </p>
      </div>

      {/* Demo Credentials Reference */}
      <div className="card bg-amber-50/50 border-amber-200 space-y-3">
        <div className="flex items-center gap-2 text-slate-900 font-semibold text-sm">
          <Key className="w-4 h-4 text-amber-600" />
          <span>Demo Accounts</span>
        </div>
        <p className="text-xs text-slate-600">
          Pre-configured demo personas (password: <code className="font-mono">demo123</code>). You can also switch views using the portal switcher pill.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          {DEMO_ACCOUNTS.map((acc) => (
            <div key={acc.role} className="p-3 rounded-lg bg-white border border-slate-200/80 text-xs">
              <div className={`font-semibold ${acc.tone}`}>{acc.role}</div>
              <div className="font-mono text-slate-700 mt-1 truncate">{acc.email}</div>
              <div className="font-mono text-slate-400">demo123</div>
            </div>
          ))}
        </div>
      </div>

      {/* Active Users */}
      <div className="card p-0 overflow-hidden">
        <div className="p-5 border-b border-slate-100">
          <h2 className="font-semibold text-base text-slate-900">Active Profiles</h2>
        </div>

        <div className="divide-y divide-slate-100">
          {userList.map((user) => (
            <div
              key={user.id}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm text-slate-900">{user.name}</span>
                  <span
                    className={`badge uppercase ${
                      user.role === "farmer"
                        ? "bg-emerald-50 text-emerald-700"
                        : user.role === "government"
                        ? "bg-blue-50 text-blue-700"
                        : user.role === "buyer"
                        ? "bg-amber-50 text-amber-700"
                        : "bg-violet-50 text-violet-700"
                    }`}
                  >
                    {user.role}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  {user.email} · {user.phone}
                </p>
                <p className="text-xs text-slate-600">
                  {user.title}
                  {user.organization ? ` · ${user.organization}` : ""}
                </p>
              </div>

              <button
                type="button"
                onClick={() => alert(`Reviewing permissions for ${user.name}`)}
                className="btn-secondary text-xs py-2 px-3 shrink-0 self-start sm:self-center"
              >
                Manage
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
