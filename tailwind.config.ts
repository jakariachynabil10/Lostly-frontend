import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        harbor: "var(--color-harbor)",
        tide: "var(--color-tide)",
        tag: "var(--color-tag)",
        mist: "var(--color-mist)",
        surface: "var(--color-surface)",
        hairline: "var(--color-hairline)",
        secondary: "var(--color-slate)",
        moss: "var(--color-moss)",
        alert: "var(--color-alert)",
        indigo: {
          50: "#eff7f7", 100: "#d7edef", 200: "#b6dcdf", 300: "#87c2c7", 400: "#47949b",
          500: "#1b6b73", 600: "#1b6b73", 700: "#15545b", 800: "#10243a", 900: "#10243a", 950: "#10243a",
        },
        rose: {
          50: "#fbefee", 100: "#f5d9d7", 200: "#e8b0ac", 300: "#dc8881", 400: "#d05f56",
          500: "#c23d32", 600: "#b42318", 700: "#991f16", 800: "#781c16", 900: "#5a1814", 950: "#421411",
        },
        emerald: {
          50: "#edf6f1", 100: "#d6eadf", 200: "#add5be", 300: "#7dbb99", 400: "#4a9d70",
          500: "#1f7a4d", 600: "#1f7a4d", 700: "#1a6442", 800: "#145137", 900: "#103e2e", 950: "#0d3025",
        },
        brand: {
          50: "#eef2ff",
          100: "#e0e7ff",
          200: "#c7d2fe",
          300: "#a5b4fc",
          400: "#818cf8",
          500: "#6366f1",
          600: "#4f46e5",
          700: "#4338ca",
          800: "#3730a3",
          900: "#312e81",
          950: "#1e1b4b",
        },
        lost: {
          light: "#fee2e2",
          DEFAULT: "#ef4444",
          dark: "#b91c1c",
        },
        found: {
          light: "#dcfce7",
          DEFAULT: "#10b981",
          dark: "#047857",
        },
      },
      fontFamily: {
        sans: ["var(--font-public-sans)", "Arial", "sans-serif"],
        heading: ["var(--font-schibsted)", "Arial", "sans-serif"],
      },
      boxShadow: {
        "2xs": "0 1px 2px 0 rgba(0, 0, 0, 0.02)",
        xs: "0 1px 3px 0 rgba(0, 0, 0, 0.05)",
      },
      animation: {
        "fade-in": "fadeIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
        "slide-up": "slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
        pulse: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(6px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
