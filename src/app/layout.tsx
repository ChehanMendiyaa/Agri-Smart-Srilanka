import type { Metadata, Viewport } from "next";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/noto-sans-sinhala/400.css";
import "@fontsource/noto-sans-sinhala/500.css";
import "@fontsource/noto-sans-sinhala/600.css";
import "@fontsource/noto-sans-sinhala/700.css";
import "@fontsource/noto-sans-tamil/400.css";
import "@fontsource/noto-sans-tamil/500.css";
import "@fontsource/noto-sans-tamil/600.css";
import "@fontsource/noto-sans-tamil/700.css";
import "./globals.css";
import { LanguageProvider } from "@/components/shared/LanguageContext";
import { QuickRoleSwitcher } from "@/components/shared/QuickRoleSwitcher";
import { ToastProvider } from "@/components/ui/Toast";

export const metadata: Metadata = {
  title: "AgriSmart Sri Lanka",
  description:
    "AI-powered agricultural intelligence platform for Sri Lankan farmers, government officers, and buyers.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#059669",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const showDemoSwitcher = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

  return (
    <html lang="en" className="scroll-smooth">
      <body className="min-h-screen bg-background text-foreground font-sans antialiased">
        <LanguageProvider>
          <ToastProvider>
            {children}
            {showDemoSwitcher && <QuickRoleSwitcher />}
          </ToastProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
