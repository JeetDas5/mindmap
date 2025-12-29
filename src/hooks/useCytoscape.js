import { useEffect, useRef, useCallback } from "react";
import cytoscape from "cytoscape";
import dagre from "cytoscape-dagre";

if (!cytoscape.prototype.dagre) {
  cytoscape.use(dagre);
}

export function useCytoscape({
  elements,
  styles,
  onNodeClick,
  onEdgeClick,
  onContextTap,
  onNodeHover,
  onNodeHoverOut,
  onEdgeHover,
  onEdgeHoverOut,
}) {
  const cyRef = useRef(null);
  const containerRef = useRef(null);

  // Initialize Cytoscape once
  useEffect(() => {
    if (!containerRef.current) return;

    cyRef.current = cytoscape({
      container: containerRef.current,
      elements: elements,
      style: styles,
      layout: {
        name: "dagre",
        rankDir: "TB",
        padding: 50,
        animate: true,
      },
      userZoomingEnabled: true,
      userPanningEnabled: true,
      boxSelectionEnabled: false,
      selectionType: "single",
    });

    // Event Handlers
    cyRef.current.on("tap", "node", (e) => onNodeClick?.(e.target));
    cyRef.current.on("tap", "edge", (e) => onEdgeClick?.(e.target));
    cyRef.current.on("cxttap", "node", (e) =>
      onContextTap?.(e.target, e.originalEvent, "node")
    );
    cyRef.current.on("cxttap", (e) => {
      if (e.target === cyRef.current) {
        onContextTap?.(null, e.originalEvent, "background");
      }
    });

    cyRef.current.on("mouseover", "node", (e) =>
      onNodeHover?.(e.target, e.originalEvent)
    );
    cyRef.current.on("mouseout", "node", (e) => onNodeHoverOut?.(e.target));
    cyRef.current.on("mouseover", "edge", (e) =>
      onEdgeHover?.(e.target, e.originalEvent)
    );
    cyRef.current.on("mouseout", "edge", (e) => onEdgeHoverOut?.(e.target));

    return () => {
      if (cyRef.current) {
        cyRef.current.destroy();
        cyRef.current = null;
      }
    };
  }, []); // Run once on mount

  const applyMindmapLayout = useCallback((cy) => {
    const root = cy.nodes().filter((n) => n.data("type") === "root")[0];
    if (!root) {
      // No root found, use dagre
      cy.layout({
        name: "dagre",
        rankDir: "TB",
        padding: 50,
        animate: true,
      }).run();
      return;
    }

    const baseRadius = 200;

    const positionNode = (node, level, startAngle, endAngle) => {
      const children = node
        .neighborhood()
        .nodes()
        .filter(
          (n) =>
            n.edgesWith(node).length > 0 &&
            n.edgesWith(node)[0].source().id() === node.id()
        );

      if (children.length === 0) return;

      const sectorSize = endAngle - startAngle;
      let currentAngle = startAngle;

      children.forEach((child) => {
        const childWeight = 1; // Simplification: could be based on subtree size
        const childSector = (childWeight / children.length) * sectorSize;
        const midAngle = currentAngle + childSector / 2;
        const radius = (level + 1) * baseRadius;

        child.position({
          x: root.position().x + radius * Math.cos(midAngle),
          y: root.position().y + radius * Math.sin(midAngle),
        });

        positionNode(
          child,
          level + 1,
          currentAngle,
          currentAngle + childSector
        );
        currentAngle += childSector;
      });
    };

    cy.batch(() => {
      root.position({ x: 0, y: 0 });
      positionNode(root, 0, 0, 2 * Math.PI);
    });

    cy.fit(null, 50);
  }, []);

  // Update elements when they change
  useEffect(() => {
    if (cyRef.current && elements) {
      cyRef.current.elements().remove();
      cyRef.current.add(elements);

      const layoutType = elements.some((el) => el.data?.type === "root")
        ? "mindmap"
        : "dagre";

      if (layoutType === "mindmap") {
        applyMindmapLayout(cyRef.current);
      } else {
        cyRef.current
          .layout({
            name: "dagre",
            rankDir: "TB",
            padding: 50,
            animate: true,
          })
          .run();
      }
    }
  }, [elements, applyMindmapLayout]);

  // Update styles when they change
  useEffect(() => {
    if (cyRef.current && styles) {
      cyRef.current.style(styles);
    }
  }, [styles]);

  const fit = useCallback(() => {
    cyRef.current?.fit(null, 50);
  }, []);

  const getPng = useCallback(() => {
    return cyRef.current?.png({ full: true, bg: "white" });
  }, []);

  const addNode = useCallback((nodeData, position) => {
    const node = cyRef.current?.add({
      group: "nodes",
      data: nodeData,
      position: position,
    });
    return node;
  }, []);

  const addEdge = useCallback((edgeData) => {
    const edge = cyRef.current?.add({
      group: "edges",
      data: edgeData,
    });
    return edge;
  }, []);

  return {
    containerRef,
    getCy: () => cyRef.current,
    fit,
    getPng,
    addNode,
    addEdge,
  };
}
