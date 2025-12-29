import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Edit3 } from "lucide-react";
import { cn } from "../lib/utils";

const ContextMenu = ({ x, y, options, visible, onClose }) => {
  if (!visible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: -10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: -10 }}
        className="fixed z-[100] min-w-[200px] glass rounded-xl shadow-2xl border border-border/50 py-1.5 overflow-hidden"
        style={{ left: x, top: y }}
      >
        {options.map((option, index) => (
          <button
            key={index}
            onClick={() => {
              option.onClick();
              onClose();
            }}
            className={cn(
              "w-full px-4 py-2 flex items-center gap-3 text-sm font-medium transition-colors",
              option.danger
                ? "text-destructive hover:bg-destructive/10"
                : "text-foreground hover:bg-secondary hover:text-primary"
            )}
          >
            {option.icon && <option.icon className="w-4 h-4" />}
            <span>{option.label}</span>
          </button>
        ))}
      </motion.div>
    </AnimatePresence>
  );
};

export default ContextMenu;
