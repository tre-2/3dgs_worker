import { readFileSync } from "node:fs";

const checks = [
  {
    path: "docs/contracts/job-schema.md",
    needles: ["queued", "preprocessing", "pose_estimating", "completed", "workerProvider"]
  },
  {
    path: "docs/contracts/frame-manifest.md",
    needles: ["frames_raw", "frames_colmap", "frameId", "identical geometry"]
  },
  {
    path: "docs/contracts/label-sidecar-schema.md",
    needles: ["label-sidecar.v1", "gaussianId", "confidence", "dynamic_ignored"]
  },
  {
    path: "docs/contracts/viewer-asset-manifest.md",
    needles: ["sog", "compressed-ply", "mobileFps", "low"]
  }
];

const failures = [];

for (const check of checks) {
  const text = readFileSync(check.path, "utf8");
  for (const needle of check.needles) {
    if (!text.includes(needle)) failures.push(`${check.path}: missing "${needle}"`);
  }
}

if (failures.length > 0) {
  console.error("Contract check failed:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log(`Contract check passed (${checks.length} contracts).`);
