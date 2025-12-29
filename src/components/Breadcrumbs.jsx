import React from "react";
import { ChevronRight, Home } from "lucide-react";
import { cn } from "../lib/utils";

const Breadcrumbs = ({ path, onNavigate }) => {
  return (
    <nav className="flex items-center space-x-1 text-sm text-muted-foreground mb-4 overflow-x-auto whitespace-nowrap pb-2 outline-none">
      <button
        onClick={() => onNavigate("root")}
        className="flex items-center gap-1 hover:text-primary transition-colors hover:bg-primary/5 px-2 py-1 rounded-md"
      >
        <Home className="w-4 h-4" />
        <span className="sr-only">Home</span>
      </button>

      {path.map((node, index) => {
        if (node.id === "root") return null;
        return (
          <React.Fragment key={node.id}>
            <ChevronRight className="w-4 h-4 shrink-0 opacity-50" />
            <button
              onClick={() => onNavigate(node.id)}
              className={cn(
                "hover:text-primary transition-colors hover:bg-primary/5 px-2 py-1 rounded-md max-w-[150px] truncate",
                index === path.length - 1 ? "text-primary font-medium" : ""
              )}
            >
              {node.label}
            </button>
          </React.Fragment>
        );
      })}
    </nav>
  );
};

export default Breadcrumbs;
