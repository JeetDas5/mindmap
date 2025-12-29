import React from "react";
import { motion, AnimatePresence } from "framer-motion";

const Tooltip = ({ visible, x, y, content }) => {
  if (!visible || !content) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: -5 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: -5 }}
        className="fixed pointer-events-none z-50 px-4 py-3 min-w-[200px] max-w-[300px]"
        style={{ left: x + 10, top: y - 10 }}
      >
        <div className="bg-popover/95 backdrop-blur-md border border-border/50 text-popover-foreground rounded-xl shadow-2xl p-3 flex flex-col gap-1.5 overflow-hidden">
          <div className="text-sm font-bold tracking-tight border-b border-border/50 pb-1.5 mb-0.5">
            {content.label}
          </div>

          {content.type && (
            <div className="text-[10px] font-semibold uppercase tracking-wider text-primary/80">
              {content.type}
            </div>
          )}

          {content.description && (
            <div className="text-[11px] leading-relaxed text-muted-foreground line-clamp-3">
              {content.description}
            </div>
          )}

          {content.connections !== undefined && (
            <div className="text-[10px] font-medium text-primary mt-1 pt-1.5 border-t border-border/50">
              Connections: {content.connections}
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default Tooltip;
