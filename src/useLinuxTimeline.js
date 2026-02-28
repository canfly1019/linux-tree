import { useState, useEffect } from "react";

const CSV_URL =
  "https://raw.githubusercontent.com/FabioLolix/LinuxTimeline/main/ldt.csv";

/* ── CSV parser (handles quoted fields with commas/quotes) ── */
function parseCSVLine(line) {
  const fields = [];
  let i = 0;
  while (i < line.length) {
    if (line[i] === '"') {
      // Quoted field
      let value = "";
      i++; // skip opening quote
      while (i < line.length) {
        if (line[i] === '"') {
          if (i + 1 < line.length && line[i + 1] === '"') {
            value += '"';
            i += 2; // escaped quote
          } else {
            i++; // closing quote
            break;
          }
        } else {
          value += line[i];
          i++;
        }
      }
      fields.push(value);
      if (i < line.length && line[i] === ",") i++; // skip comma
    } else if (line[i] === ",") {
      fields.push("");
      i++;
    } else {
      // Unquoted field
      let value = "";
      while (i < line.length && line[i] !== ",") {
        value += line[i];
        i++;
      }
      fields.push(value);
      if (i < line.length && line[i] === ",") i++;
    }
  }
  return fields;
}

/* ── Ensure color is visible on dark (#06060c) background ── */
function ensureVisible(hex) {
  if (!hex || hex.length < 4) return "#8888aa";
  // Normalize to 6-digit hex
  let c = hex.replace("#", "");
  if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
  let r = parseInt(c.slice(0, 2), 16);
  let g = parseInt(c.slice(2, 4), 16);
  let b = parseInt(c.slice(4, 6), 16);
  // Perceived luminance (ITU-R BT.709)
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const MIN_LUM = 90;
  if (lum >= MIN_LUM) return hex;
  // Blend toward white to reach target luminance
  const t = Math.min(1, (MIN_LUM - lum) / (255 - lum + 1));
  // For pure black / near-black, add a base hue so it's not just grey
  if (lum < 10) return "#8888aa";
  r = Math.round(r + (255 - r) * t);
  g = Math.round(g + (255 - g) * t);
  b = Math.round(b + (255 - b) * t);
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

/* ── Parse start date "YYYY.M.D" → year string ── */
function parseYear(dateStr) {
  if (!dateStr) return "";
  return dateStr.split(".")[0];
}

/* ── Build tree from flat CSV rows ── */
function buildTree(rows) {
  // Map: name → node data
  const nodeMap = new Map();
  // Track which nodes have been renamed
  const nameChanges = new Map();

  for (const row of rows) {
    const type = row[0];
    if (type !== "N") continue;

    const name = row[1];
    const color = row[2] || "#888";
    const parent = row[3] || null;
    const startDate = row[4] || "";
    const stopDate = row[5] || "";
    // row[6] is icon
    const desc = row[7] || "";

    // Check for name changes (columns 8, 9, 10, ...)
    let displayName = name;
    let latestChangeDate = "";
    for (let i = 8; i + 1 < row.length; i += 3) {
      const newName = row[i];
      const changeDate = row[i + 1];
      if (newName && newName.trim()) {
        displayName = newName;
        latestChangeDate = changeDate || "";
      }
    }

    if (displayName !== name) {
      nameChanges.set(name, displayName);
    }

    const year = parseYear(startDate);
    const isActive = !stopDate;

    nodeMap.set(name, {
      name: displayName,
      _originalName: name,
      year,
      desc: isActive ? "" : `discontinued ${parseYear(stopDate)}`,
      color: ensureVisible(color),
      parent,
      isActive,
      children: [],
    });
  }

  // Resolve parent references (parent field uses original names)
  const roots = [];
  for (const [originalName, node] of nodeMap) {
    if (node.parent) {
      const parentNode = nodeMap.get(node.parent);
      if (parentNode) {
        parentNode.children.push(node);
      } else {
        // Parent not found → treat as root
        roots.push(node);
      }
    } else {
      roots.push(node);
    }
  }

  // Sort children by year
  const sortChildren = (node) => {
    node.children.sort((a, b) => Number(a.year || 0) - Number(b.year || 0));
    node.children.forEach(sortChildren);
  };

  // Create the top-level root
  const linuxRoot = {
    name: "Linux Kernel",
    year: "1991",
    desc: "Created by Linus Torvalds",
    color: "#F5A623",
    children: roots.sort((a, b) => Number(a.year || 0) - Number(b.year || 0)),
  };
  sortChildren(linuxRoot);

  return linuxRoot;
}

/* ── Count nodes recursively ── */
function countNodes(node) {
  let count = 1;
  if (node.children) {
    for (const child of node.children) {
      count += countNodes(child);
    }
  }
  return count;
}

/* ── Hook ── */
export function useLinuxTimeline() {
  const [treeData, setTreeData] = useState(null);
  const [totalDistros, setTotalDistros] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchData() {
      try {
        const res = await fetch(CSV_URL);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const text = await res.text();

        const lines = text.split("\n").filter((l) => l.trim());
        const rows = lines.map(parseCSVLine);

        const tree = buildTree(rows);

        if (!cancelled) {
          setTreeData(tree);
          setTotalDistros(countNodes(tree));
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
          setLoading(false);
        }
      }
    }

    fetchData();
    return () => { cancelled = true; };
  }, []);

  return { treeData, totalDistros, loading, error };
}
