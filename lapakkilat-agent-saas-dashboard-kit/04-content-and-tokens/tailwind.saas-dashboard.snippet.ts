// Merge into tailwind.config.ts -> theme.extend
export const lapakKilatSaasDashboardTheme = {
  colors: {
    lkSaas: {
      canvas: "#0C0E10",
      sidebar: "#0F1216",
      card: "#121519",
      hover: "#181C22",
      border: "#24282E",
      borderStrong: "#363C44",
      ink: "#F5F4EE",
      muted: "#8B929A",
      volt: "#CCFF00",
      voltHover: "#D9FF3D",
      amber: "#F59E0B",
      red: "#E5484D",
      emerald: "#10B981",
    },
  },
  borderRadius: {
    none: "0px",
    sharp: "2px",
  },
} as const;
