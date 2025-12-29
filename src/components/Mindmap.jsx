import React, { useState, useEffect, useCallback, useMemo } from "react";
import { createPortal } from "react-dom";
import { useCytoscape } from "../hooks/useCytoscape";
import { useMindmapStyles } from "../hooks/useMindmapStyles";
import { usePersistence } from "../hooks/usePersistence";
import { initialElements } from "../data/initialData";
import Toolbar from "./Toolbar";
import ContextMenu from "./ContextMenu";
import Sidebar from "./Sidebar";
import Tooltip from "./Tooltip";
import {
  Plus,
  Trash2,
  Edit3,
  Palette,
  Link as LinkIcon,
  Download,
  Focus,
  Maximize2,
  Minimize2,
} from "lucide-react";
import Breadcrumbs from "./Breadcrumbs";
import { initialData } from "../data/initialData";

const Mindmap = () => {
  const [elements, setElements] = usePersistence(
    "mindmap-elements",
    initialElements
  );
  const styles = useMindmapStyles();

  const [selectedNode, setSelectedNode] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [contextMenu, setContextMenu] = useState({
    visible: false,
    x: 0,
    y: 0,
    type: null,
    target: null,
  });

  const [tooltip, setTooltip] = useState({
    visible: false,
    x: 0,
    y: 0,
    content: null,
  });

  const [focusedNodeId, setFocusedNodeId] = useState("root");
  const [collapsedNodeIds, setCollapsedNodeIds] = useState(new Set());

  const breadcrumbPath = useMemo(() => {
    if (!focusedNodeId) return [];

    // Find path from root to focused node using edges
    // Simplified for now: just find the node labels
    const path = [];

    if (focusedNodeId === "root") return [];

    // Try to find the node in elements
    const node = elements.find((el) => el.data.id === focusedNodeId);
    if (node) {
      path.push({ id: node.data.id, label: node.data.label });
    }

    return path;
  }, [focusedNodeId, elements]);

  // Helper to get all descendants
  const getDescendants = useCallback((nodeId, allElements) => {
    const descendants = new Set();
    const queue = [nodeId];

    while (queue.length > 0) {
      const current = queue.shift();
      const children = allElements
        .filter((el) => el.data.source === current)
        .map((el) => el.data.target);

      children.forEach((child) => {
        if (!descendants.has(child)) {
          descendants.add(child);
          queue.push(child);
        }
      });
    }
    return descendants;
  }, []);

  const visibleElements = useMemo(() => {
    // 1. Filter by focus (only focused node and its descendants)
    let filteredIds = new Set();
    if (focusedNodeId === "root") {
      elements.forEach((el) => {
        if (el.data.id) filteredIds.add(el.data.id);
      });
    } else {
      filteredIds.add(focusedNodeId);
      const descendants = getDescendants(focusedNodeId, elements);
      descendants.forEach((id) => filteredIds.add(id));
    }

    // 2. Filter by collapse
    const toHide = new Set();
    collapsedNodeIds.forEach((id) => {
      const descendants = getDescendants(id, elements);
      descendants.forEach((dId) => toHide.add(dId));
    });

    return elements.filter((el) => {
      if (el.data.source) {
        // Edge
        return (
          filteredIds.has(el.data.source) &&
          filteredIds.has(el.data.target) &&
          !toHide.has(el.data.target) &&
          !toHide.has(el.data.source)
        );
      }
      // Node
      return filteredIds.has(el.data.id) && !toHide.has(el.data.id);
    });
  }, [elements, focusedNodeId, collapsedNodeIds, getDescendants]);

  const onNodeClick = useCallback(
    (node) => {
      setSelectedNode(node);
      setIsSidebarOpen(true);
      setContextMenu({ ...contextMenu, visible: false });
    },
    [contextMenu]
  );

  const onContextTap = useCallback((target, event, type) => {
    setContextMenu({
      visible: true,
      x: event.clientX,
      y: event.clientY,
      type,
      target,
    });
  }, []);

  const { containerRef, fit, getPng, addNode, addEdge, getCy } = useCytoscape({
    elements: visibleElements,
    styles,
    onNodeClick,
    onContextTap,
    onNodeHover: useCallback((node, event) => {
      setTooltip({
        visible: true,
        x: event.clientX,
        y: event.clientY,
        content: {
          label: node.data("label"),
          type: node.data("type"),
          description: node.data("description") || node.data("summary"),
          connections: node.connectedEdges().length,
        },
      });
    }, []),
    onNodeHoverOut: useCallback(() => {
      setTooltip((prev) => ({ ...prev, visible: false }));
    }, []),
    onEdgeHover: useCallback((edge, event) => {
      setTooltip({
        visible: true,
        x: event.clientX,
        y: event.clientY,
        content: {
          label: `${edge.source().data("label")} → ${edge
            .target()
            .data("label")}`,
          type: edge.data("type") || "Connection",
          description: edge.data("description"),
        },
      });
    }, []),
    onEdgeHoverOut: useCallback(() => {
      setTooltip((prev) => ({ ...prev, visible: false }));
    }, []),
  });

  const handleUpdateElements = useCallback(() => {
    const cy = getCy();
    if (cy) {
      setElements(cy.elements().jsons());
    }
  }, [getCy, setElements]);

  const handleAddNode = useCallback(
    (position) => {
      const id = `node_${Date.now()}`;
      const newNode = {
        id,
        label: "New Node",
        description: "",
      };

      addNode(newNode, position);
      handleUpdateElements();
    },
    [addNode, handleUpdateElements]
  );

  const handleDeleteNode = useCallback(
    (nodeId) => {
      const cy = getCy();
      if (cy) {
        cy.getElementById(nodeId).remove();
        handleUpdateElements();
        setIsSidebarOpen(false);
        setSelectedNode(null);
      }
    },
    [getCy, handleUpdateElements]
  );

  const handleUpdateNode = useCallback(
    (nodeId, data) => {
      const cy = getCy();
      if (cy) {
        const node = cy.getElementById(nodeId);
        node.data({ ...node.data(), ...data });
        handleUpdateElements();
      }
    },
    [getCy, handleUpdateElements]
  );

  const handleClear = useCallback(() => {
    if (window.confirm("Are you sure you want to clear the entire mindmap?")) {
      const cy = getCy();
      if (cy) {
        cy.elements().remove();
        handleUpdateElements();
      }
    }
  }, [getCy, handleUpdateElements]);

  const exportJson = useCallback(() => {
    const data = JSON.stringify(elements, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mindmap.json";
    a.click();
  }, [elements]);

  const exportPng = useCallback(() => {
    const pngData = getPng();
    if (pngData) {
      const a = document.createElement("a");
      a.href = pngData;
      a.download = "mindmap.png";
      a.click();
    }
  }, [getPng]);

  const toggleCollapse = useCallback((nodeId) => {
    setCollapsedNodeIds((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) next.delete(nodeId);
      else next.add(nodeId);
      return next;
    });
  }, []);

  const drillDown = useCallback((nodeId) => {
    setFocusedNodeId(nodeId);
    setCollapsedNodeIds(new Set()); // Reset collapse on drill down
  }, []);

  const expandAll = useCallback(() => {
    setCollapsedNodeIds(new Set());
  }, []);

  const collapseAll = useCallback(() => {
    // Collapse all nodes that have children
    const newCollapsed = new Set();
    elements.forEach((el) => {
      if (el.data.id) {
        const hasChildren = elements.some((e) => e.data.source === el.data.id);
        if (hasChildren && el.data.id !== focusedNodeId) {
          newCollapsed.add(el.data.id);
        }
      }
    });
    setCollapsedNodeIds(newCollapsed);
  }, [elements, focusedNodeId]);

  const contextMenuOptions = useMemo(() => {
    const cy = getCy();
    if (contextMenu.type === "node") {
      return [
        {
          label: "Add Child",
          icon: Plus,
          onClick: () => {
            const parentPos = contextMenu.target.position();
            const id = `node_${Date.now()}`;
            addNode(
              { id, label: "Subtopic" },
              { x: parentPos.x + 150, y: parentPos.y }
            );
            addEdge({ source: contextMenu.target.id(), target: id });
            handleUpdateElements();
          },
        },
        {
          label: collapsedNodeIds.has(contextMenu.target.id())
            ? "Expand"
            : "Collapse",
          icon: collapsedNodeIds.has(contextMenu.target.id())
            ? Maximize2
            : Minimize2,
          onClick: () => toggleCollapse(contextMenu.target.id()),
        },
        {
          label: "Drill Down",
          icon: Focus,
          onClick: () => drillDown(contextMenu.target.id()),
        },
        {
          label: "Edit",
          icon: Edit3,
          onClick: () => {
            setSelectedNode(contextMenu.target);
            setIsSidebarOpen(true);
          },
        },
        {
          label: "Delete",
          icon: Trash2,
          danger: true,
          onClick: () => handleDeleteNode(contextMenu.target.id()),
        },
      ];
    } else {
      return [
        {
          label: "Add Node",
          icon: Plus,
          onClick: () => {
            if (!cy) return;
            // Calculate model position from screen position
            const pan = cy.pan();
            const zoom = cy.zoom();
            const rect = containerRef.current.getBoundingClientRect();
            const pos = {
              x: (contextMenu.x - rect.left - pan.x) / zoom,
              y: (contextMenu.y - rect.top - pan.y) / zoom,
            };
            handleAddNode(pos);
          },
        },
        { label: "Fit View", icon: Download, onClick: fit },
      ];
    }
  }, [
    contextMenu,
    addNode,
    addEdge,
    handleUpdateElements,
    handleDeleteNode,
    fit,
    getCy,
    handleAddNode,
    containerRef,
  ]);

  // Handle double click for inline editing
  useEffect(() => {
    const cy = getCy();
    if (!cy) return;
    const handler = (e) => {
      const node = e.target;
      const label = prompt("Enter new label:", node.data("label"));
      if (label !== null) {
        node.data("label", label);
        handleUpdateElements();
      }
    };
    cy.on("dblclick", "node", handler);
    return () => {
      cy.off("dblclick", "node", handler);
    };
  }, [getCy, handleUpdateElements]);

  return (
    <div
      className="w-full h-full relative"
      onClick={() => setContextMenu({ ...contextMenu, visible: false })}
    >
      <div ref={containerRef} className="cy-container" />

      <div className="absolute top-4 left-6 z-10 w-full max-w-2xl pointer-events-none">
        <div className="pointer-events-auto">
          <Breadcrumbs path={breadcrumbPath} onNavigate={drillDown} />
        </div>
      </div>

      {createPortal(
        <Toolbar
          onAddNode={() => handleAddNode()}
          onFitView={fit}
          onExportJson={exportJson}
          onExportPng={exportPng}
          onClear={handleClear}
          onExpandAll={expandAll}
          onCollapseAll={collapseAll}
        />,
        document.getElementById("toolbar-portal") || document.body
      )}

      {createPortal(
        <Sidebar
          node={selectedNode}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          onUpdate={handleUpdateNode}
          onDelete={handleDeleteNode}
        />,
        document.getElementById("sidebar-portal") || document.body
      )}

      <ContextMenu
        x={contextMenu.x}
        y={contextMenu.y}
        visible={contextMenu.visible}
        options={contextMenuOptions}
        onClose={() => setContextMenu({ ...contextMenu, visible: false })}
      />

      <Tooltip
        visible={tooltip.visible}
        x={tooltip.x}
        y={tooltip.y}
        content={tooltip.content}
      />
    </div>
  );
};

export default Mindmap;
