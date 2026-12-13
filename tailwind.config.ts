import type { Config } from "tailwindcss";

/**
 * One preset for all four kits. Values mirror src/styles/tokens.css.
 * Arbitrary-value classes (bg-[#0C0E10]) in ported components still compile;
 * new code should prefer the lk-* names below.
 */
const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        lk: {
          carbon: "#0c0e10",
          surface: "#121519",
          panel: "#181c21",
          chalk: "#f5f4ee",
          "chalk-muted": "#e8e6dc",
          white: "#ffffff",
          volt: "#ccff00",
          "volt-hover": "#d9ff3d",
          emerald: "#0b8f4e",
          "emerald-aa": "#087a42",
          "slate-light": "#a3aab2",
          slate: "#767e87",
          hairline: "#24282e",
          "hairline-strong": "#363c44",
          "hairline-light": "#dcdad0",
          amber: "#f59e0b",
          danger: "#e5484d",
          "light-card": "#ffffff",
          "light-tile": "#eceae2",
          "light-muted": "#5a626b",
          "light-amber": "#b45309",
          "light-red": "#c92a2a",
        },
        dark: {
          bg: "#0c0e10",
          surface: "#121519",
          elevated: "#121519",
          hairline: "#24282e",
          ink: "#f5f4ee",
          muted: "#8b929a",
        },
        light: {
          bg: "#f5f4ee",
          card: "#ffffff",
          tile: "#eceae2",
          hairline: "#dcdad0",
          ink: "#0c0e10",
          muted: "#5a626b",
        },
        signal: {
          volt: "#ccff00",
          amber: "#f59e0b",
          red: "#e5484d",
        },
        bazaar: { emerald: "#087a42" },
      },
      fontFamily: {
        display: [
          "var(--font-plus-jakarta)",
          "Plus Jakarta Sans",
          "Inter",
          "system-ui",
          "sans-serif",
        ],
        sans: [
          "var(--font-plus-jakarta)",
          "Plus Jakarta Sans",
          "Inter",
          "system-ui",
          "sans-serif",
        ],
        mono: [
          "var(--font-jetbrains-mono)",
          "JetBrains Mono",
          "IBM Plex Mono",
          "ui-monospace",
          "monospace",
        ],
      },
      gridTemplateColumns: {
        "20": "repeat(20, minmax(0, 1fr))",
        "24": "repeat(24, minmax(0, 1fr))",
      },
      borderRadius: {
        none: "0px",
        sharp: "2px",
      },
    },
  },
  plugins: [],
};

export default config;
