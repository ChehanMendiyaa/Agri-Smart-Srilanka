import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/lib/client/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "1rem",
      screens: {
        "2xl": "1280px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        ring: "hsl(var(--ring))",
        background: "var(--surface)",
        foreground: "var(--text)",
        surface: {
          DEFAULT: "var(--surface)",
          muted: "var(--surface-muted)",
          warm: "var(--surface-warm)",
        },
        primary: {
          DEFAULT: "var(--brand-primary)",
          foreground: "#ffffff",
        },
        harvest: "var(--accent-harvest)",
        water: "var(--accent-water)",
        earth: {
          border: "var(--earth-border)",
          line: "var(--earth-line)",
          grid: "var(--earth-grid)",
        },
        secondary: {
          DEFAULT: "#f1f5f9",
          foreground: "#334155",
        },
        muted: {
          DEFAULT: "#f8fafc",
          foreground: "#475569",
        },
        card: {
          DEFAULT: "var(--surface)",
          foreground: "var(--text)",
        },
        accent: {
          DEFAULT: "var(--accent-bg)",
          foreground: "var(--accent-fg)",
          solid: "var(--accent-solid)",
          border: "var(--accent-border)",
        },
        status: {
          successBg: "var(--success-bg)",
          successFg: "var(--success-fg)",
          successBorder: "var(--success-border)",
          warningBg: "var(--warning-bg)",
          warningFg: "var(--warning-fg)",
          warningBorder: "var(--warning-border)",
          dangerBg: "var(--danger-bg)",
          dangerFg: "var(--danger-fg)",
          dangerBorder: "var(--danger-border)",
          infoBg: "var(--info-bg)",
          infoFg: "var(--info-fg)",
          infoBorder: "var(--info-border)",
        },
      },
      borderRadius: {
        lg: "var(--radius-lg)",
        md: "var(--radius-md)",
        sm: "var(--radius-sm)",
      },
      fontSize: {
        "2xs": ["0.6875rem", { lineHeight: "1rem" }],
      },
      fontFamily: {
        sans: ["var(--font-sans-stack)"],
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
export default config;
