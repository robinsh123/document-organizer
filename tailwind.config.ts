import type { Config } from "tailwindcss";

// Design tokens for Document Organizer.
// Palette is drawn from physical filing systems (card catalogs, folder
// tabs, ledger books) rather than generic SaaS defaults — see globals.css
// for the raw hex values behind each CSS variable.
const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./content/**/*.{md,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "hsl(var(--ink))",
        paper: "hsl(var(--paper))",
        sage: {
          DEFAULT: "hsl(var(--sage))",
          light: "hsl(var(--sage-light))",
          dark: "hsl(var(--sage-dark))",
        },
        manila: {
          DEFAULT: "hsl(var(--manila))",
          dark: "hsl(var(--manila-dark))",
        },
        ochre: "hsl(var(--ochre))",
        line: "hsl(var(--line))",
        card: "hsl(var(--card))",
        muted: "hsl(var(--muted))",
        "muted-foreground": "hsl(var(--muted-foreground))",
        destructive: "hsl(var(--destructive))",
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "Georgia", "serif"],
        body: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-plex-mono)", "ui-monospace", "monospace"],
      },
      borderRadius: {
        sm: "0.375rem",
        DEFAULT: "0.625rem",
        lg: "1rem",
        xl: "1.5rem",
      },
      boxShadow: {
        card: "0 1px 2px hsl(var(--ink) / 0.04), 0 4px 16px hsl(var(--ink) / 0.06)",
        tag: "0 1px 0 hsl(var(--manila-dark) / 0.6) inset, 0 2px 6px hsl(var(--ink) / 0.08)",
      },
      keyframes: {
        "fade-in": {
          from: { opacity: "0", transform: "translateY(4px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.2s ease-out",
      },
    },
  },
  plugins: [],
};

export default config;
