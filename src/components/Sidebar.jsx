import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Save, Trash2, Info } from "lucide-react";

const Sidebar = ({ node, isOpen, onClose, onUpdate, onDelete }) => {
  const [label, setLabel] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (node) {
      // Use local variables to avoid multiple renders if necessary,
      // but here we just need to set the state when node changes.
      const nodeLabel = node.data("label") || "";
      const nodeDesc = node.data("description") || node.data("summary") || "";
      setLabel(nodeLabel);
      setDescription(nodeDesc);
    }
  }, [node]);

  const handleSave = () => {
    onUpdate(node.id(), { label, description });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "spring", damping: 25, stiffness: 200 }}
          className="fixed top-0 right-0 w-80 h-full glass border-l border-border/50 shadow-2xl z-20 flex flex-col"
        >
          <div className="p-4 border-b flex items-center justify-between">
            <h2 className="font-bold flex items-center gap-2">
              <Info className="w-4 h-4 text-primary" />
              Node Details
            </h2>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-secondary transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Label
              </label>
              <input
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                className="w-full bg-secondary/50 border border-border/50 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all font-medium"
                placeholder="Node label"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-secondary/50 border border-border/50 rounded-lg px-3 py-2 h-32 resize-none focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all text-sm leading-relaxed"
                placeholder="Add a description for this node..."
              />
            </div>

            {/* Dynamic sections based on the vitamin data/educational data */}
            {node && (
              <div className="space-y-6 pt-4 border-t border-border/30">
                {[
                  { key: "keyPrinciples", label: "Key Principles" },
                  { key: "keyFunctions", label: "Key Functions" },
                  { key: "keyResponsibilities", label: "Key Responsibilities" },
                  { key: "keyFeatures", label: "Key Features" },
                  { key: "powers", label: "Powers" },
                  { key: "keyPowers", label: "Key Powers" },
                  { key: "requirements", label: "Requirements" },
                  { key: "significance", label: "Significance" },
                  { key: "keyComponents", label: "Key Components" },
                  { key: "richestFoods", label: "Rich Food Sources" },
                  { key: "richFoods", label: "Rich Food Sources" },
                  { key: "deficiencySymptoms", label: "Deficiency Symptoms" },
                  { key: "deficiency", label: "Deficiency Symptoms" },
                ].map(({ key, label }) => {
                  const data = node.data(key);
                  if (!Array.isArray(data) || data.length === 0) return null;
                  return (
                    <div key={key} className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-primary/70">
                        {label}
                      </label>
                      <ul className="list-disc list-inside space-y-1.5">
                        {data.map((item, i) => (
                          <li
                            key={i}
                            className="text-sm text-foreground/80 leading-snug pl-1"
                          >
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}

                {[
                  { key: "selectionMethod", label: "Selection Method" },
                  { key: "accountability", label: "Accountability" },
                  { key: "termLength", label: "Term Length" },
                  { key: "composition", label: "Composition" },
                  { key: "principle", label: "Core Principle" },
                  { key: "structure", label: "Structure" },
                  { key: "sovereignty", label: "Sovereignty" },
                  { key: "representation", label: "Representation" },
                  { key: "specialPowers", label: "Special Powers" },
                  { key: "jurisdiction", label: "Jurisdiction" },
                  { key: "independence", label: "Independence" },
                  { key: "historicalContext", label: "Historical Context" },
                  { key: "effects", label: "Effects" },
                  { key: "purpose", label: "Purpose" },
                  { key: "implementation", label: "Implementation" },
                  { key: "importance", label: "Importance" },
                  { key: "challenges", label: "Challenges" },
                  { key: "benefits", label: "Benefits" },
                  { key: "concerns", label: "Concerns" },
                  { key: "dailyRequirement", label: "Daily Requirement" },
                  {
                    key: "specialConsiderations",
                    label: "Special Considerations",
                  },
                ].map(({ key, label }) => {
                  const val = node.data(key);
                  if (!val || typeof val !== "string") return null;
                  return (
                    <div key={key} className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-primary/70">
                        {label}
                      </label>
                      <p className="text-sm text-foreground/80 leading-relaxed">
                        {val}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="p-4 border-t flex items-center gap-2">
            <button
              onClick={handleSave}
              className="flex-1 bg-primary text-primary-foreground font-semibold py-2 px-4 rounded-lg flex items-center justify-center gap-2 shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all"
            >
              <Save className="w-4 h-4" />
              Save Changes
            </button>
            <button
              onClick={() => onDelete(node.id())}
              className="p-2 bg-destructive/10 text-destructive rounded-lg hover:bg-destructive/20 transition-all"
              title="Delete Node"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Sidebar;
