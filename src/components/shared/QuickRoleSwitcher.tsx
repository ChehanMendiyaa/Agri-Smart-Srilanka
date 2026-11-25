"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Shield, ShoppingCart, User, Layers, Globe, ChevronUp } from "lucide-react";
import { useLanguage } from "./LanguageContext";

const ROLES = [
  { name: "Public", href: "/", role: "public", icon: Globe, dot: "bg-slate-600" },
  { name: "Farmer", href: "/farmer", role: "farmer", icon: User, dot: "bg-emerald-600" },
  { name: "Government", href: "/government", role: "government", icon: Shield, dot: "bg-blue-600" },
  { name: "Buyer", href: "/buyer", role: "buyer", icon: ShoppingCart, dot: "bg-amber-600" },
  { name: "Admin", href: "/admin", role: "admin", icon: Layers, dot: "bg-violet-600" },
];

export function QuickRoleSwitcher() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const { language, setLanguage } = useLanguage();

  if (process.env.NEXT_PUBLIC_DEMO_MODE !== "true") {
    return null;
  }

  const current =
    ROLES.find((r) => r.href !== "/" && pathname.startsWith(r.href)) || ROLES[0];

  const isPortal =
    pathname.startsWith("/farmer") ||
    pathname.startsWith("/government") ||
    pathname.startsWith("/buyer") ||
    pathname.startsWith("/admin");

  return (
    <div className={`fixed right-4 z-40 ${isPortal ? "bottom-16 md:bottom-4" : "bottom-4"}`}>
      <div className="relative">
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.15 }}
              className="absolute bottom-12 right-0 w-60 bg-white rounded-xl border border-slate-200 shadow-sm p-2 text-slate-800"
            >
              <div className="px-2 py-1.5 text-xs font-medium text-slate-400">
                Switch Portal
              </div>
              <div className="space-y-0.5">
                {ROLES.map((item) => {
                  const isActive = current.role === item.role;
                  return (
                    <Link
                      key={item.role}
                      href={item.href}
                      onClick={() => setIsOpen(false)}
                      className={`flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                        isActive
                          ? "bg-slate-100 text-slate-900"
                          : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <item.icon className="w-3.5 h-3.5 text-slate-500" />
                        {item.name}
                      </span>
                      <span className={`w-1.5 h-1.5 rounded-full ${item.dot}`} />
                    </Link>
                  );
                })}
              </div>

              <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between px-2">
                <span className="text-xs text-slate-400">Language</span>
                <div className="flex items-center gap-1">
                  {(["en", "si", "ta"] as const).map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => setLanguage(lang)}
                      className={`px-2 py-0.5 rounded text-xs font-medium transition-colors ${
                        language === lang
                          ? "bg-emerald-50 text-emerald-700"
                          : "text-slate-500 hover:bg-slate-100"
                      }`}
                    >
                      {lang === "en" ? "EN" : lang === "si" ? "සිං" : "தமி"}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white text-slate-700 border border-slate-200 shadow-sm hover:bg-slate-50 text-xs font-medium transition-colors"
          title="Switch Demo Portal"
        >
          <span className={`w-2 h-2 rounded-full ${current.dot}`} />
          <span>{current.name}</span>
          <ChevronUp className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isOpen ? "rotate-180" : ""}`} />
        </button>
      </div>
    </div>
  );
}
