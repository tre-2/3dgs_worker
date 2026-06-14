import { existsSync } from "node:fs";

const required = [
  "AGENTS.md",
  "PLAN.md",
  "docs/README.md",
  "docs/contracts/job-schema.md",
  "docs/contracts/storage-layout.md",
  "docs/contracts/frame-manifest.md",
  "docs/contracts/label-sidecar-schema.md",
  "docs/contracts/viewer-asset-manifest.md",
  "docs/contracts/worker-lease.md",
  "docs/contracts/callable-api.md",
  "docs/decisions/0002-cloud-gpu-provider.md",
  "docs/evals/mvp-acceptance-gates.md",
  "skills/gpu-worker-smoke-test/SKILL.md",
  "skills/mobile-viewer-performance/SKILL.md"
];

const missing = required.filter((path) => !existsSync(path));

if (missing.length > 0) {
  console.error("Missing required docs:");
  for (const path of missing) console.error(`- ${path}`);
  process.exit(1);
}

console.log(`Docs check passed (${required.length} files).`);
