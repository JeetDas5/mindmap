import { useMemo } from "react";
import { useTheme } from "../hooks/useTheme";

export function useMindmapStyles() {
  const { theme } = useTheme();

  const isDark = theme === "dark";

  return useMemo(
    () => [
      {
        selector: "node",
        style: {
          "background-color": isDark ? "#1e293b" : "#ffffff",
          color: isDark ? "#f8fafc" : "#0f172a",
          label: "data(label)",
          "text-valign": "center",
          "text-halign": "center",
          "font-family": "Inter, sans-serif",
          "font-size": "14px",
          "font-weight": "500",
          width: "120px",
          height: "45px",
          shape: "round-rectangle",
          "border-width": "2px",
          "border-color": isDark ? "#334155" : "#e2e8f0",
          "text-wrap": "wrap",
          "text-max-width": "100px",
          padding: "10px",
          "transition-property": "background-color, border-color, color",
          "transition-duration": "0.3s",
        },
      },
      {
        selector: "node.root",
        style: {
          "background-color": isDark ? "#3b82f6" : "#2563eb",
          color: "#ffffff",
          "font-weight": "bold",
          width: "140px",
          height: "55px",
          "border-color": isDark ? "#60a5fa" : "#3b82f6",
        },
      },
      {
        selector: "node.category",
        style: {
          "background-color": isDark ? "#0f172a" : "#f1f5f9",
          "border-style": "solid",
          "border-width": "2px",
        },
      },
      {
        selector: "edge",
        style: {
          width: 2,
          "line-color": isDark ? "#475569" : "#cbd5e1",
          "target-arrow-color": isDark ? "#475569" : "#cbd5e1",
          "target-arrow-shape": "triangle",
          "curve-style": "bezier",
          "transition-property": "line-color, target-arrow-color",
          "transition-duration": "0.3s",
        },
      },
      {
        selector: "node:selected",
        style: {
          "border-color": "#3b82f6",
          "border-width": "3px",
        },
      },
    ],
    [isDark]
  );
}
