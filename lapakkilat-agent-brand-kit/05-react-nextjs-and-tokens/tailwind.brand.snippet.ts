// Tailwind CSS theme extension for LapakKilat-Agent
export const lapakKilatTailwindBrand = {
  extend: {
    colors: {
      lk: {
        carbon: "#0C0E10",
        surface: "#121519",
        panel: "#181C21",
        chalk: "#F5F4EE",
        volt: "#CCFF00",
        emerald: "#0B8F4E",
        "emerald-aa": "#087A42",
        slate: "#767E87",
        "slate-light": "#A3AAB2",
        hairline: "#24282E",
        "hairline-light": "#DCDAD0",
        amber: "#F59E0B",
        danger: "#E5484D",
      },
    },
    fontFamily: {
      display: ["var(--lk-font-display)", "Plus Jakarta Sans", "system-ui", "sans-serif"],
      mono: ["var(--lk-font-mono)", "JetBrains Mono", "ui-monospace", "monospace"],
    },
  },
};
