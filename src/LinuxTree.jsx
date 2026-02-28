import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLinuxTimeline } from "./useLinuxTimeline";
import TreeBranch from "./TreeBranch";
import LoadingSkeleton from "./LoadingSkeleton";

export default function LinuxTree() {
  const { treeData, totalDistros, loading, error } = useLinuxTimeline();
  const [expandedNodes, setExpandedNodes] = useState(new Set(["Linux Kernel"]));
  const [hoveredNode, setHoveredNode] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [hideDiscontinued, setHideDiscontinued] = useState(false);

  // Filter out discontinued distros (keep parents that have active children)
  const filteredTree = useMemo(() => {
    if (!treeData || !hideDiscontinued) return treeData;
    const filter = (node) => {
      const children = (node.children || [])
        .map(filter)
        .filter(Boolean);
      if (node.isActive !== false || children.length > 0) {
        return { ...node, children };
      }
      return null;
    };
    return filter(treeData);
  }, [treeData, hideDiscontinued]);

  const activeCount = useMemo(() => {
    if (!filteredTree) return 0;
    let count = 0;
    const walk = (n) => { count++; n.children?.forEach(walk); };
    walk(filteredTree);
    return count;
  }, [filteredTree]);

  const getMatchingNodes = (query) => {
    if (!filteredTree || !query.trim()) return new Set();
    const q = query.toLowerCase();
    const matches = new Set();
    const search = (node) => {
      if (
        node.name.toLowerCase().includes(q) ||
        (node.desc && node.desc.toLowerCase().includes(q)) ||
        (node.year && node.year.includes(q))
      ) {
        matches.add(node.name);
      }
      node.children?.forEach(search);
    };
    search(filteredTree);
    return matches;
  };

  const getAncestors = (targetNames) => {
    if (!filteredTree) return new Set();
    const ancestors = new Set();
    const find = (node, path) => {
      if (targetNames.has(node.name)) {
        path.forEach((p) => ancestors.add(p));
      }
      node.children?.forEach((c) => find(c, [...path, node.name]));
    };
    find(filteredTree, []);
    return ancestors;
  };

  const matchingNodes = getMatchingNodes(searchQuery);
  const ancestorNodes = getAncestors(matchingNodes);
  const isSearching = searchQuery.trim().length > 0;
  const visibleNodes = useMemo(() => {
    if (!isSearching) return new Set();
    return new Set([...matchingNodes, ...ancestorNodes]);
  }, [isSearching, matchingNodes, ancestorNodes]);
  const effectiveExpanded = isSearching
    ? new Set([...ancestorNodes, ...matchingNodes])
    : expandedNodes;

  const toggleNode = (name) => {
    setExpandedNodes((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  const expandAll = () => {
    if (!filteredTree) return;
    const all = new Set();
    const collect = (node) => {
      all.add(node.name);
      node.children?.forEach(collect);
    };
    collect(filteredTree);
    setExpandedNodes(all);
  };

  const collapseAll = () => {
    setExpandedNodes(new Set(["Linux Kernel"]));
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#06060c",
        color: "#f0f0f0",
        fontFamily: "'Noto Sans TC', 'JetBrains Mono', sans-serif",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <link
        href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Noto+Sans+TC:wght@300;400;500;600;700&display=swap"
        rel="stylesheet"
      />

      {/* ── Background layers ── */}
      <div
        style={{
          position: "fixed", inset: 0,
          background: `
            radial-gradient(ellipse 600px 400px at 15% 10%, #F5A62306 0%, transparent 100%),
            radial-gradient(ellipse 500px 500px at 85% 85%, #D70A5305 0%, transparent 100%),
            radial-gradient(ellipse 400px 300px at 50% 50%, #1793D104 0%, transparent 100%)
          `,
          pointerEvents: "none",
        }}
      />
      <div
        className="noise-overlay"
        style={{
          position: "fixed", inset: 0,
          pointerEvents: "none",
          opacity: 0.03,
        }}
      />

      <div
        style={{
          maxWidth: "720px",
          margin: "0 auto",
          padding: "48px 24px 80px",
          position: "relative",
        }}
      >
        {/* ── Header ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
          style={{ marginBottom: "40px" }}
        >
          <div
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: "11px",
              color: "#F5A623",
              letterSpacing: "0.15em",
              textTransform: "uppercase",
              marginBottom: "12px",
              opacity: 0.6,
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <span style={{
              display: "inline-block",
              width: "6px", height: "6px",
              borderRadius: "50%",
              background: "#F5A623",
              boxShadow: "0 0 8px #F5A62366",
            }} />
            $ tree /linux
          </div>

          <h1
            style={{
              fontSize: "32px",
              fontWeight: 700,
              margin: 0,
              letterSpacing: "-0.04em",
              lineHeight: 1.15,
              fontFamily: "'JetBrains Mono', monospace",
              background: "linear-gradient(135deg, #ffffff 0%, #a0a0b8 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            Linux Distribution
            <br />
            Family Tree
          </h1>

          <p
            style={{
              color: "#8888a0",
              fontSize: "14px",
              marginTop: "12px",
              fontFamily: "'Noto Sans TC', sans-serif",
              lineHeight: 1.7,
              maxWidth: "480px",
            }}
          >
            From Linus Torvalds' kernel in 1991 to hundreds of branches today.
            Click on a node to explore its descendants.
          </p>

          {/* ── Controls row ── */}
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "20px", flexWrap: "wrap" }}>
            {[
              { label: "Expand All", onClick: expandAll },
              { label: "Collapse All", onClick: collapseAll },
            ].map(({ label, onClick }) => (
              <motion.button
                key={label}
                onClick={onClick}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className="ctrl-btn"
                disabled={loading}
                style={{
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  color: "#999",
                  padding: "6px 16px",
                  borderRadius: "8px",
                  fontSize: "12px",
                  cursor: loading ? "default" : "pointer",
                  fontFamily: "'JetBrains Mono', monospace",
                  fontWeight: 500,
                  letterSpacing: "0.01em",
                  transition: "all 0.2s ease",
                  opacity: loading ? 0.4 : 1,
                }}
              >
                {label}
              </motion.button>
            ))}

            {/* Hide discontinued toggle */}
            <motion.button
              onClick={() => setHideDiscontinued((v) => !v)}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              disabled={loading}
              style={{
                background: hideDiscontinued ? "rgba(245, 166, 35, 0.1)" : "rgba(255,255,255,0.03)",
                border: `1px solid ${hideDiscontinued ? "rgba(245, 166, 35, 0.3)" : "rgba(255,255,255,0.08)"}`,
                color: hideDiscontinued ? "#F5A623" : "#999",
                padding: "6px 16px",
                borderRadius: "8px",
                fontSize: "12px",
                cursor: loading ? "default" : "pointer",
                fontFamily: "'JetBrains Mono', monospace",
                fontWeight: 500,
                letterSpacing: "0.01em",
                transition: "all 0.2s ease",
                opacity: loading ? 0.4 : 1,
              }}
            >
              {hideDiscontinued ? "Active Only" : "Hide Discontinued"}
            </motion.button>

            {/* Distro count badge */}
            <div
              style={{
                marginLeft: "auto",
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: "11px",
                color: "#7a7a92",
                display: "flex",
                alignItems: "center",
                gap: "6px",
              }}
            >
              <span style={{
                width: "5px", height: "5px",
                borderRadius: "50%",
                background: loading ? "#444" : "#666",
                display: "inline-block",
              }} />
              {loading ? "loading..." : hideDiscontinued ? `${activeCount} / ${totalDistros}` : `${totalDistros} distros`}
            </div>
          </div>

          {/* ── Search ── */}
          <div style={{ position: "relative", marginTop: "16px" }}>
            <motion.div
              animate={{
                borderColor: searchFocused ? "#F5A62366" : "rgba(255,255,255,0.06)",
                boxShadow: searchFocused ? "0 0 0 3px #F5A62312" : "0 0 0 0px transparent",
              }}
              transition={{ duration: 0.2 }}
              style={{
                borderRadius: "10px",
                border: "1px solid rgba(255,255,255,0.06)",
                overflow: "hidden",
              }}
            >
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
                placeholder={loading ? "Loading distribution data..." : "Search by name, year, or description..."}
                disabled={loading}
                style={{
                  width: "100%",
                  padding: "12px 16px 12px 40px",
                  background: "rgba(12, 12, 20, 0.5)",
                  backdropFilter: "blur(12px)",
                  border: "none",
                  color: "#e0e0e8",
                  fontSize: "13px",
                  fontFamily: "'Noto Sans TC', 'JetBrains Mono', sans-serif",
                  outline: "none",
                  boxSizing: "border-box",
                }}
              />
            </motion.div>

            {/* Search icon */}
            <svg
              width="15" height="15" viewBox="0 0 15 15" fill="none"
              style={{
                position: "absolute",
                left: "14px",
                top: "50%",
                transform: "translateY(-50%)",
                pointerEvents: "none",
              }}
            >
              <circle cx="6.5" cy="6.5" r="5" stroke={searchFocused ? "#F5A623" : "#444"} strokeWidth="1.5" />
              <line x1="10" y1="10" x2="13.5" y2="13.5" stroke={searchFocused ? "#F5A623" : "#444"} strokeWidth="1.5" strokeLinecap="round" />
            </svg>

            {/* Result count / clear */}
            <AnimatePresence>
              {searchQuery && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  style={{
                    position: "absolute",
                    right: "10px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  <span
                    style={{
                      color: matchingNodes.size > 0 ? "#F5A623" : "#555",
                      fontSize: "11px",
                      fontFamily: "'JetBrains Mono', monospace",
                      fontWeight: 500,
                    }}
                  >
                    {matchingNodes.size} result{matchingNodes.size !== 1 ? "s" : ""}
                  </span>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setSearchQuery("")}
                    style={{
                      background: "rgba(255,255,255,0.06)",
                      border: "none",
                      color: "#666",
                      cursor: "pointer",
                      width: "20px",
                      height: "20px",
                      borderRadius: "5px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "12px",
                      padding: 0,
                    }}
                  >
                    &times;
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* ── Tree ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15, ease: [0.4, 0, 0.2, 1] }}
          style={{ display: "flex", flexDirection: "column", gap: "6px" }}
        >
          {loading && <LoadingSkeleton />}

          {error && (
            <div
              style={{
                padding: "20px",
                borderRadius: "12px",
                background: "rgba(238, 68, 68, 0.08)",
                border: "1px solid rgba(238, 68, 68, 0.2)",
                color: "#f87171",
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: "13px",
                lineHeight: 1.6,
              }}
            >
              Failed to load distribution data: {error}
              <br />
              <span style={{ color: "#7a7a92", fontSize: "11px" }}>
                Source: github.com/FabioLolix/LinuxTimeline
              </span>
            </div>
          )}

          {filteredTree && (
            <TreeBranch
              node={filteredTree}
              expandedNodes={effectiveExpanded}
              toggleNode={toggleNode}
              hoveredNode={hoveredNode}
              setHoveredNode={setHoveredNode}
              visibleNodes={visibleNodes}
              isSearching={isSearching}
            />
          )}
        </motion.div>

        {/* ── Footer ── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          style={{
            marginTop: "48px",
            padding: "16px 20px",
            borderRadius: "12px",
            background: "rgba(12, 12, 20, 0.4)",
            backdropFilter: "blur(8px)",
            border: "1px solid rgba(255,255,255,0.04)",
          }}
        >
          <div
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: "11px",
              color: "#7a7a92",
              lineHeight: 1.8,
            }}
          >
            <span style={{ color: "#F5A623", opacity: 0.6, fontWeight: 600 }}>source</span>
            <span style={{ color: "#55556a", margin: "0 8px" }}>|</span>
            Data from{" "}
            <a
              href="https://github.com/FabioLolix/LinuxTimeline"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "#8888a0", textDecoration: "none", borderBottom: "1px solid #44445a" }}
            >
              FabioLolix/LinuxTimeline
            </a>
            {" "}&mdash; the dataset behind the famous Wikimedia Linux Distribution Timeline.
          </div>
        </motion.div>
      </div>
    </div>
  );
}
