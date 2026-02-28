import { motion } from "framer-motion";

export default function LoadingSkeleton() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
      {[1, 0.7, 0.7, 0.5, 0.7, 0.5].map((w, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: i * 0.08 }}
          style={{
            height: i === 0 ? "72px" : "52px",
            borderRadius: "12px",
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.04)",
            marginLeft: i === 0 ? 0 : i <= 2 ? "22px" : "62px",
            width: `${w * 100}%`,
          }}
        >
          <div className="skeleton-shimmer" style={{ width: "100%", height: "100%", borderRadius: "12px" }} />
        </motion.div>
      ))}
    </div>
  );
}
