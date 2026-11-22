import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "var(--font-hind-siliguri)",
          "'Plus Jakarta Sans'",
          "'Hind Siliguri'",
          "system-ui",
          "-apple-system",
          "sans-serif",
        ],
        display: [
          "'Plus Jakarta Sans'",
          "var(--font-hind-siliguri)",
          "'Hind Siliguri'",
          "sans-serif",
        ],
      },
      colors: {
        luxury: {
          dark: "#020617",
          surface: "#0b1329",
          card: "#0f172a",
          gold: "#f59e0b",
          goldLight: "#fbbf24",
          goldMuted: "#d97706",
          emeraldDeep: "#032e24",
          emeraldRich: "#044737",
        },
        swf: {
          50: "#ecfdf5",
          100: "#d1fae5",
          200: "#a7f3d0",
          500: "#10b981",
          600: "#059669",
          700: "#047857",
          800: "#065f46",
          900: "#064e3b",
          950: "#022c22",
        },
      },
      boxShadow: {
        glass: "0 8px 32px 0 rgba(0, 0, 0, 0.25)",
        "glass-sm": "0 4px 16px 0 rgba(0, 0, 0, 0.15)",
        glow: "0 0 25px -5px rgba(16, 185, 129, 0.3)",
        "glow-gold": "0 0 25px -5px rgba(245, 158, 11, 0.35)",
        "card-hover": "0 20px 40px -15px rgba(15, 23, 42, 0.12)",
      },
    },
  },
  plugins: [],
};
export default config;
