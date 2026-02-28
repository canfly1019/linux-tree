import { motion } from "framer-motion";

export default function NodeCard({ node, depth, isExpanded, onToggle, hasChildren, isHighlighted, onHover, onLeave }) {
  const isRoot = depth === 0;

  return (
    <motion.div
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
      onClick={hasChildren ? onToggle : undefined}
      whileHover={hasChildren ? { scale: 1.015, y: -2 } : { scale: 1.008 }}
      whileTap={hasChildren ? { scale: 0.985 } : {}}
      style={{
        background: isRoot
          ? `linear-gradient(135deg, ${node.color}1a 0%, ${node.color}08 50%, transparent 100%)`
          : isHighlighted
          ? `linear-gradient(135deg, ${node.color}14, ${node.color}08)`
          : "rgba(12, 12, 20, 0.6)",
        backdropFilter: "blur(12px)",
        border: `1px solid ${isHighlighted ? node.color + "66" : isRoot ? node.color + "44" : "#ffffff0d"}`,
        borderRadius: isRoot ? "16px" : "12px",
        padding: isRoot ? "20px 24px" : "12px 16px",
        cursor: hasChildren ? "pointer" : "default",
        position: "relative",
        overflow: "hidden",
        boxShadow: isHighlighted
          ? `0 8px 32px ${node.color}18, inset 0 1px 0 ${node.color}22`
          : isRoot
          ? `0 4px 24px ${node.color}10, inset 0 1px 0 rgba(255,255,255,0.04)`
          : "0 2px 8px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.03)",
      }}
    >
      {/* Subtle shimmer on root */}
      {isRoot && (
        <div
          style={{
            position: "absolute",
            top: 0, right: 0,
            width: "200px", height: "100%",
            background: `linear-gradient(135deg, transparent 40%, ${node.color}08 100%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: "12px", position: "relative" }}>
        {/* Glowing dot */}
        <div style={{ position: "relative", flexShrink: 0 }}>
          <div
            style={{
              width: isRoot ? "16px" : "10px",
              height: isRoot ? "16px" : "10px",
              borderRadius: "50%",
              background: `radial-gradient(circle at 35% 35%, ${node.color}ee, ${node.color})`,
              boxShadow: `0 0 ${isHighlighted ? "20px" : "12px"} ${node.color}55`,
              transition: "box-shadow 0.4s ease",
            }}
          />
          {isRoot && (
            <div
              className="pulse-ring"
              style={{
                position: "absolute",
                top: "50%", left: "50%",
                transform: "translate(-50%, -50%)",
                width: "28px", height: "28px",
                borderRadius: "50%",
                border: `1.5px solid ${node.color}33`,
              }}
            />
          )}
        </div>

        {/* Text content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: "10px", flexWrap: "wrap" }}>
            <span
              style={{
                color: isRoot ? "#ffffff" : "#e8e8ef",
                fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                fontSize: isRoot ? "20px" : "14px",
                fontWeight: isRoot ? 700 : 600,
                letterSpacing: isRoot ? "-0.03em" : "-0.01em",
              }}
            >
              {node.name}
            </span>
            <span
              style={{
                color: node.color,
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: isRoot ? "13px" : "11px",
                fontWeight: 500,
                opacity: 0.75,
                background: `${node.color}12`,
                padding: "1px 8px",
                borderRadius: "4px",
                border: `1px solid ${node.color}20`,
              }}
            >
              {node.year}
            </span>
            {hasChildren && (
              <span
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: "10px",
                  color: "#55556a",
                  fontWeight: 500,
                }}
              >
                {node.children.length}
              </span>
            )}
          </div>
          {node.desc && (
            <div
              style={{
                color: "#9999ad",
                fontSize: isRoot ? "13px" : "12px",
                marginTop: "4px",
                fontFamily: "'Noto Sans TC', sans-serif",
                lineHeight: 1.5,
                fontWeight: 400,
              }}
            >
              {node.desc}
            </div>
          )}
        </div>

        {/* Expand indicator */}
        {hasChildren && (
          <motion.div
            animate={{ rotate: isExpanded ? 90 : 0 }}
            transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
            style={{
              color: node.color,
              fontSize: "12px",
              flexShrink: 0,
              opacity: 0.5,
              width: "24px",
              height: "24px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "6px",
              background: `${node.color}0a`,
            }}
          >
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <path d="M3 1L7 5L3 9" stroke={node.color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
