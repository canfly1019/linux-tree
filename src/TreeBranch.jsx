import { motion, AnimatePresence } from "framer-motion";
import NodeCard from "./NodeCard";

export default function TreeBranch({ node, depth = 0, expandedNodes, toggleNode, hoveredNode, setHoveredNode, visibleNodes, isSearching }) {
  const hasChildren = node.children && node.children.length > 0;
  const isExpanded = expandedNodes.has(node.name);
  const isHighlighted = hoveredNode === node.name;
  const hidden = isSearching && !visibleNodes.has(node.name);

  if (hidden) return null;

  return (
    <motion.div style={{ position: "relative" }}>
      <div style={{ display: "flex", alignItems: "stretch", gap: 0 }}>
        {/* Connecting line */}
        {depth > 0 && (
          <div
            style={{
              width: "28px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              position: "relative",
            }}
          >
            <div
              style={{
                width: "22px",
                height: "2px",
                borderRadius: "1px",
                background: `linear-gradient(90deg, ${node.color}44, ${node.color}18)`,
              }}
            />
          </div>
        )}
        <div style={{ flex: 1 }}>
          <NodeCard
            node={node}
            depth={depth}
            isExpanded={isExpanded}
            onToggle={() => toggleNode(node.name)}
            hasChildren={hasChildren}
            isHighlighted={isHighlighted}
            onHover={() => setHoveredNode(node.name)}
            onLeave={() => setHoveredNode(null)}
          />
        </div>
      </div>

      {/* Children */}
      <AnimatePresence initial={false}>
        {hasChildren && isExpanded && (
          <motion.div
            key={node.name + "-children"}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
            style={{ overflow: "hidden" }}
          >
            <div
              style={{
                marginLeft: depth === 0 ? "22px" : "40px",
                paddingLeft: "0px",
                display: "flex",
                flexDirection: "column",
                gap: "6px",
                marginTop: "6px",
                paddingTop: "2px",
                paddingBottom: "0px",
                position: "relative",
              }}
            >
              {/* Vertical line — stops at last child's center */}
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  bottom: "22px",
                  width: "2px",
                  background: `${node.color}18`,
                }}
              />
              {(isSearching
                ? node.children.filter((c) => visibleNodes.has(c.name))
                : node.children
              ).map((child, i) => (
                <motion.div
                  key={child.name}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.04, ease: [0.4, 0, 0.2, 1] }}
                >
                  <TreeBranch
                    node={child}
                    depth={depth + 1}
                    expandedNodes={expandedNodes}
                    toggleNode={toggleNode}
                    hoveredNode={hoveredNode}
                    setHoveredNode={setHoveredNode}
                    visibleNodes={visibleNodes}
                    isSearching={isSearching}
                  />
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
