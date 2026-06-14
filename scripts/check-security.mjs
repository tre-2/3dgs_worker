import { readFileSync } from "node:fs";

const firestoreRules = readFileSync("services/firebase/firestore.rules", "utf8");
const storageRules = readFileSync("services/firebase/storage.rules", "utf8");
const functionsSource = readFileSync("services/firebase/src/index.ts", "utf8");

const checks = [
  ["project client create denied", firestoreRules.includes("allow create: if false;")],
  ["job client reads and writes denied", /match \/jobs\/\{jobId\}[\s\S]*allow read, create, update, delete: if false;/.test(firestoreRules)],
  ["viewer storage direct reads denied", /viewer\/\{lod\}\/\{fileName\}[\s\S]*allow read, write: if false;/.test(storageRules)],
  ["App Check enforced", functionsSource.includes("enforceAppCheck: true")],
  ["upload path derived server-side", functionsSource.includes("uploads/${uploadId}/source.mp4")],
  ["signed URL scope excludes broad splats prefix", functionsSource.includes("viewerAssetPattern")],
  ["job response allowlisted", !functionsSource.includes("return { jobId, ...snapshot.data() }")],
  ["signed URL audit recorded", functionsSource.includes("asset_signed_url_issued")]
  ,["worker endpoints use secret", functionsSource.includes("defineSecret(\"RUNPOD_WORKER_TOKEN\")")]
  ,["worker transitions validated", functionsSource.includes("allowedWorkerTransitions")]
  ,["worker lease token signed", functionsSource.includes("createHmac(\"sha256\"")]
  ,["heartbeat rejects expired lease", functionsSource.includes("leaseExpiresAt.toMillis() <= Date.now()")]
];

const failures = checks.filter(([, passed]) => !passed);
if (failures.length > 0) {
  console.error("Security scaffold check failed:");
  for (const [name] of failures) console.error(`- ${name}`);
  process.exit(1);
}

console.log(`Security scaffold check passed (${checks.length} checks).`);
