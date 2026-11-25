import type { Metadata, Viewport } from "next";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "./globals.css";
import { LanguageProvider } from "@/components/shared/LanguageContext";
import { QuickRoleSwitcher } from "@/components/shared/QuickRoleSwitcher";

export const metadata: Metadata = {
  title: "AgriSmart Sri Lanka",
  description:
    "AI-powered agricultural intelligence platform for Sri Lankan farmers, government officers, and buyers.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#059669",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="min-h-screen bg-white text-slate-900 font-sans antialiased">
        <LanguageProvider>
          {children}
          <QuickRoleSwitcher />
        </LanguageProvider>
      </body>
    </html>
  );
}
