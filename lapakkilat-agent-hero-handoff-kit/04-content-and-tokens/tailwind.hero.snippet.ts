// Tailwind CSS theme extension for LapakKilat-Agent Hero Section
export const lapakKilatHeroTheme = {
  extend: {
    colors: {
      lk: {
        carbon: "#0C0E10",
        surface: "#121519",
        panel: "#181C21",
        chalk: "#F5F4EE",
        volt: "#CCFF00",
        "volt-hover": "#D9FF3D",
        emerald: "#0B8F4E",
        "emerald-aa": "#087A42",
        "slate-light": "#A3AAB2",
        slate: "#767E87",
        hairline: "#24282E",
        "hairline-strong": "#363C44",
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
