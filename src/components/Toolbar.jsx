import React from "react";
import {
  Plus,
  Maximize,
  Trash2,
  FileJson,
  Image as ImageIcon,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import { cn } from "../lib/utils";

const Toolbar = ({
  onAddNode,
  onFitView,
  onExportJson,
  onExportPng,
  onClear,
  onExpandAll,
  onCollapseAll,
}) => {
  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-1 pr-2 border-r">
        <button
          onClick={onAddNode}
          className="p-2 rounded-lg hover:bg-secondary text-foreground hover:text-primary transition-colors"
          title="Add Node"
        >
          <Plus className="w-5 h-5" />
        </button>
        <button
          onClick={onFitView}
          className="p-2 rounded-lg hover:bg-secondary text-foreground hover:text-primary transition-colors"
          title="Fit View"
        >
          <Maximize className="w-5 h-5" />
        </button>
      </div>

      <div className="flex items-center gap-1 px-2 border-r">
        <button
          onClick={onExpandAll}
          className="p-2 rounded-lg hover:bg-secondary text-foreground hover:text-primary transition-colors"
          title="Expand All"
        >
          <ChevronDown className="w-5 h-5" />
        </button>
        <button
          onClick={onCollapseAll}
          className="p-2 rounded-lg hover:bg-secondary text-foreground hover:text-primary transition-colors"
          title="Collapse All"
        >
          <ChevronUp className="w-5 h-5" />
        </button>
      </div>

      <div className="flex items-center gap-1 px-2 border-r">
        <button
          onClick={onExportPng}
          className="p-2 rounded-lg hover:bg-secondary text-foreground hover:text-primary transition-colors"
          title="Export as PNG"
        >
          <ImageIcon className="w-5 h-5" />
        </button>
        <button
          onClick={onExportJson}
          className="p-2 rounded-lg hover:bg-secondary text-foreground hover:text-primary transition-colors"
          title="Export as JSON"
        >
          <FileJson className="w-5 h-5" />
        </button>
      </div>

      <div className="flex items-center gap-1 pl-2">
        <ThemeToggle />
        <button
          onClick={onClear}
          className="p-2 rounded-lg hover:bg-destructive/10 text-destructive transition-colors ml-2"
          title="Clear Mindmap"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default Toolbar;
