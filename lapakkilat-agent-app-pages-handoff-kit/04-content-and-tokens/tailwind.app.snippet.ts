// Merge into tailwind.config.ts -> theme.extend
export const lapakKilatAppThemeExtend = {
  colors: {
    lk: {
      dark: {
        bg: "#0C0E10",
        surface: "#121519",
        elevated: "#171B21",
        hairline: "#24282E",
        ink: "#F5F4EE",
        muted: "#8B929A",
      },
      light: {
        bg: "#F5F4EE",
        card: "#FFFFFF",
        tile: "#ECEAE2",
        hairline: "#DCDAD0",
        ink: "#0C0E10",
        muted: "#5A626B",
      },
      volt: "#CCFF00",
      emerald: "#087A42",
      amber: "#F59E0B",
      amberLight: "#B45309",
      red: "#E5484D",
      redLight: "#C92A2A",
    },
  },
  borderRadius: {
    none: "0px",
    sharp: "2px",
  },
  fontFamily: {
    sans: ["var(--font-plus-jakarta)", "system-ui", "sans-serif"],
    mono: ["var(--font-jetbrains-mono)", "ui-monospace", "monospace"],
  },
} as const;
