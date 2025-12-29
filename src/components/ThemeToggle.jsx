import React from "react";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "../hooks/useTheme";
import { cn } from "../lib/utils";

const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className={cn(
        "p-2 rounded-full transition-all duration-300",
        "bg-secondary/50 hover:bg-secondary border border-border/50 shadow-sm",
        "text-foreground hover:text-primary"
      )}
      title={theme === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"}
    >
      {theme === "light" ? (
        <Moon className="w-5 h-5 transition-transform group-hover:rotate-12" />
      ) : (
        <Sun className="w-5 h-5 transition-transform group-hover:rotate-12" />
      )}
    </button>
  );
};

export default ThemeToggle;
