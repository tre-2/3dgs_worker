import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { initializeApp } from "firebase-admin/app";
import { getFirestore, FieldValue, Timestamp } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";
import { defineSecret } from "firebase-functions/params";
import { HttpsError, onCall, onRequest } from "firebase-functions/v2/https";
import type { JobDocument } from "@3dgs-sam-vr/shared";

initializeApp();

const db = getFirestore();
const storage = getStorage();
const callableOptions = { enforceAppCheck: true };
const runpodWorkerToken = defineSecret("RUNPOD_WORKER_TOKEN");

const workerStages = [
  "preprocessing",
  "pose_estimating",
  "segmenting",
  "masking_dynamic_objects",
  "training_3dgs",
  "exporting_viewer_assets"
] as const;

const allowedWorkerTransitions: Record<string, string[]> = {
  preprocessing: ["pose_estimating", "failed", "cancelled"],
  pose_estimating: ["segmenting", "failed", "cancelled"],
  segmenting: ["masking_dynamic_objects", "failed", "cancelled"],
  masking_dynamic_objects: ["training_3dgs", "failed", "cancelled"],
  training_3dgs: ["exporting_viewer_assets", "failed", "cancelled"],
  exporting_viewer_assets: ["completed", "failed", "cancelled"]
};

type Role = "owner" | "editor" | "viewer";

async function requireMembership(projectId: string, uid: string): Promise<Role> {
  const snapshot = await db.doc(`projects/${projectId}/members/${uid}`).get();
  if (!snapshot.exists) throw new HttpsError("permission-denied", "Project membership required.");
  const role = snapshot.get("role") as Role | undefined;
  if (!role) throw new HttpsError("permission-denied", "Project role missing.");
  return role;
}

function requireAuth(request: { auth?: { uid: string } }) {
  if (!request.auth?.uid) throw new HttpsError("unauthenticated", "Authentication required.");
  return request.auth.uid;
}

function requireWorkerToken(authorization: string | undefined) {
  const provided = authorization?.startsWith("Bearer ") ? authorization.slice(7) : "";
  const expected = runpodWorkerToken.value();
  const providedBuffer = Buffer.from(provided);
  const expectedBuffer = Buffer.from(expected);
  if (
    providedBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(providedBuffer, expectedBuffer)
  ) {
    throw new HttpsError("unauthenticated", "Worker authentication failed.");
  }
}

function createLeaseToken(projectId: string, jobId: string, workerId: string, expiresAtMs: number) {
  const payload = Buffer.from(
    JSON.stringify({ projectId, jobId, workerId, expiresAtMs })
  ).toString("base64url");
  const signature = createHmac("sha256", runpodWorkerToken.value())
    .update(payload)
    .digest("base64url");
  return `${payload}.${signature}`;
}

function verifyLeaseToken(token: string | undefined) {
  if (!token) throw new Error("lease_token_required");
  const [payload, signature] = token.split(".");
  if (!payload || !signature) throw new Error("invalid_lease_token");
  const expected = createHmac("sha256", runpodWorkerToken.value())
    .update(payload)
    .digest("base64url");
  const providedBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (
    providedBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(providedBuffer, expectedBuffer)
  ) {
    throw new Error("invalid_lease_token");
  }
  const value = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
    projectId: string;
    jobId: string;
    workerId: string;
    expiresAtMs: number;
  };
  if (value.expiresAtMs <= Date.now()) throw new Error("lease_token_expired");
  return value;
}

export const createProject = onCall(callableOptions, async (request) => {
  const uid = requireAuth(request);
  const name = String(request.data?.name ?? "Untitled Project").slice(0, 120);
  const projectRef = db.collection("projects").doc();

  await db.runTransaction(async (tx) => {
    tx.set(projectRef, {
      name,
      createdBy: uid,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp()
    });
    tx.set(projectRef.collection("members").doc(uid), {
      role: "owner",
      createdAt: FieldValue.serverTimestamp()
    });
  });

  return { projectId: projectRef.id };
});

export const createJobFromUpload = onCall(callableOptions, async (request) => {
  const uid = requireAuth(request);
  const projectId = String(request.data?.projectId ?? "");
  const uploadId = String(request.data?.uploadId ?? "");

  if (!projectId || !uploadId) {
    throw new HttpsError("invalid-argument", "projectId and uploadId are required.");
  }

  const role = await requireMembership(projectId, uid);
  if (!["owner", "editor"].includes(role)) {
    throw new HttpsError("permission-denied", "Editor role required.");
  }

  const inputStoragePath = `projects/${projectId}/uploads/${uploadId}/source.mp4`;
  const [uploadExists] = await storage.bucket().file(inputStoragePath).exists();
  if (!uploadExists) {
    throw new HttpsError("failed-precondition", "Uploaded source video was not found.");
  }

  const idempotencyKey = `${projectId}:${uploadId}`;
  const jobId = createHash("sha256").update(idempotencyKey).digest("hex").slice(0, 32);
  const jobRef = db.doc(`projects/${projectId}/jobs/${jobId}`);
  const job: JobDocument = {
    projectId,
    uploadId,
    createdBy: uid,
    status: "queued",
    progress: 0,
    currentStage: "Queued",
    inputStoragePath,
    outputAssetIds: [],
    workerProvider: "runpod",
    idempotencyKey
  };

  const deduped = await db.runTransaction(async (tx) => {
    const existing = await tx.get(jobRef);
    if (existing.exists) return true;
    tx.create(jobRef, {
      ...job,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp()
    });
    return false;
  });

  return { jobId, deduped };
});

export const getJobStatus = onCall(callableOptions, async (request) => {
  const uid = requireAuth(request);
  const projectId = String(request.data?.projectId ?? "");
  const jobId = String(request.data?.jobId ?? "");

  await requireMembership(projectId, uid);
  const snapshot = await db.doc(`projects/${projectId}/jobs/${jobId}`).get();
  if (!snapshot.exists) throw new HttpsError("not-found", "Job not found.");

  const job = snapshot.data() ?? {};
  return {
    jobId,
    status: job.status,
    progress: job.progress,
    currentStage: job.currentStage,
    outputAssetIds: job.outputAssetIds ?? [],
    errorCode: job.errorCode ?? null,
    errorMessageSafe: job.errorMessageSafe ?? null,
    createdAt: job.createdAt ?? null,
    updatedAt: job.updatedAt ?? null,
    startedAt: job.startedAt ?? null,
    completedAt: job.completedAt ?? null
  };
});

export const cancelJob = onCall(callableOptions, async (request) => {
  const uid = requireAuth(request);
  const projectId = String(request.data?.projectId ?? "");
  const jobId = String(request.data?.jobId ?? "");
  const role = await requireMembership(projectId, uid);
  if (!["owner", "editor"].includes(role)) {
    throw new HttpsError("permission-denied", "Editor role required.");
  }

  const jobRef = db.doc(`projects/${projectId}/jobs/${jobId}`);
  await db.runTransaction(async (tx) => {
    const snapshot = await tx.get(jobRef);
    if (!snapshot.exists) throw new HttpsError("not-found", "Job not found.");
    const job = snapshot.data() ?? {};
    const now = Timestamp.now();
    if (job.status === "queued") {
      tx.update(jobRef, {
        status: "cancelled",
        currentStage: "Cancelled",
        completedAt: now,
        updatedAt: now
      });
      return;
    }
    if (workerStages.includes(job.status)) {
      tx.update(jobRef, {
        cancellationRequested: true,
        updatedAt: now
      });
      return;
    }
    throw new HttpsError("failed-precondition", "Job cannot be cancelled in its current state.");
  });

  return { ok: true };
});

export const issueAssetSignedUrl = onCall(callableOptions, async (request) => {
  const uid = requireAuth(request);
  const projectId = String(request.data?.projectId ?? "");
  const assetPath = String(request.data?.assetPath ?? "");

  await requireMembership(projectId, uid);

  const escapedProjectId = projectId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const viewerAssetPattern = new RegExp(
    `^projects/${escapedProjectId}/splats/[^/]+/viewer/(high|medium|low)/[^/]+$`
  );
  const viewerMetadataPattern = new RegExp(
    `^projects/${escapedProjectId}/metadata/[^/]+/(label-sidecar(?:-(high|medium|low))?\\.json|viewer-asset-manifest\\.json)$`
  );

  if (!viewerAssetPattern.test(assetPath) && !viewerMetadataPattern.test(assetPath)) {
    throw new HttpsError("permission-denied", "Asset path is outside the project viewer scope.");
  }

  const ttlSeconds = Math.min(Number(process.env.SIGNED_URL_TTL_SECONDS ?? 3600), 3600);
  const file = storage.bucket().file(assetPath);
  const [exists] = await file.exists();
  if (!exists) throw new HttpsError("not-found", "Viewer asset not found.");

  const [signedUrl] = await file.getSignedUrl({
    action: "read",
    expires: Date.now() + ttlSeconds * 1000
  });

  await db.collection("auditEvents").add({
    eventType: "asset_signed_url_issued",
    projectId,
    assetPath,
    issuedTo: uid,
    expiresInSeconds: ttlSeconds,
    createdAt: FieldValue.serverTimestamp()
  });

  return {
    assetPath,
    signedUrl,
    expiresInSeconds: ttlSeconds
  };
});

export const claimWorkerJob = onRequest(
  { secrets: [runpodWorkerToken] },
  async (request, response) => {
    try {
      requireWorkerToken(request.headers.authorization);
      if (request.method !== "POST") {
        response.status(405).json({ error: "method_not_allowed" });
        return;
      }

      const workerId = String(request.body?.workerId ?? "");
      if (!workerId) {
        response.status(400).json({ error: "worker_id_required" });
        return;
      }

      const candidates = await db
        .collectionGroup("jobs")
        .where("status", "==", "queued")
        .where("workerProvider", "==", "runpod")
        .limit(5)
        .get();

      for (const candidate of candidates.docs) {
        const result = await db.runTransaction(async (tx) => {
          const current = await tx.get(candidate.ref);
          const job = current.data() ?? {};
          if (job.status !== "queued" || job.workerProvider !== "runpod") return null;

          const now = Timestamp.now();
          const projectRef = candidate.ref.parent.parent;
          if (!projectRef) return null;
          const expectedInputPath = `projects/${projectRef.id}/uploads/${job.uploadId}/source.mp4`;
          if (job.inputStoragePath !== expectedInputPath) {
            tx.update(candidate.ref, {
              status: "failed",
              currentStage: "Failed",
              errorCode: "invalid_input_path",
              errorMessageSafe: "The uploaded source path is invalid.",
              completedAt: now,
              updatedAt: now
            });
            return null;
          }
          const leaseExpiresAt = Timestamp.fromMillis(now.toMillis() + 30 * 60 * 1000);

          tx.update(candidate.ref, {
            status: "preprocessing",
            currentStage: "Preprocessing",
            workerId,
            leaseExpiresAt,
            heartbeatAt: now,
            startedAt: job.startedAt ?? now,
            updatedAt: now
          });

          return {
            projectId: projectRef.id,
            jobId: candidate.id,
            uploadId: job.uploadId,
            inputStoragePath: job.inputStoragePath,
            status: "preprocessing",
            leaseToken: createLeaseToken(
              projectRef.id,
              candidate.id,
              workerId,
              leaseExpiresAt.toMillis()
            )
          };
        });

        if (result) {
          response.status(200).json({ job: result });
          return;
        }
      }

      response.status(200).json({ job: null });
    } catch {
      response.status(401).json({ error: "worker_auth_failed" });
    }
  }
);

export const heartbeatWorkerJob = onRequest(
  { secrets: [runpodWorkerToken] },
  async (request, response) => {
    try {
      requireWorkerToken(request.headers.authorization);
      const lease = verifyLeaseToken(request.body?.leaseToken);
      const { projectId, jobId, workerId } = lease;
      const jobRef = db.doc(`projects/${projectId}/jobs/${jobId}`);
      let renewedLeaseExpiresAtMs = 0;
      let cancellationRequested = false;

      await db.runTransaction(async (tx) => {
        const snapshot = await tx.get(jobRef);
        const job = snapshot.data() ?? {};
        cancellationRequested = job.cancellationRequested === true;
        const leaseExpiresAt = job.leaseExpiresAt as Timestamp | undefined;
        if (
          job.workerId !== workerId ||
          !workerStages.includes(job.status) ||
          !leaseExpiresAt ||
          leaseExpiresAt.toMillis() <= Date.now()
        ) {
          throw new Error("lease_not_owned");
        }
        const now = Timestamp.now();
        renewedLeaseExpiresAtMs = now.toMillis() + 30 * 60 * 1000;
        tx.update(jobRef, {
          heartbeatAt: now,
          leaseExpiresAt: Timestamp.fromMillis(renewedLeaseExpiresAtMs),
          updatedAt: now
        });
      });
      response.status(200).json({
        ok: true,
        leaseToken: createLeaseToken(projectId, jobId, workerId, renewedLeaseExpiresAtMs),
        cancellationRequested
      });
    } catch {
      response.status(403).json({ error: "lease_not_owned" });
    }
  }
);

export const transitionWorkerJob = onRequest(
  { secrets: [runpodWorkerToken] },
  async (request, response) => {
    try {
      requireWorkerToken(request.headers.authorization);
      const lease = verifyLeaseToken(request.body?.leaseToken);
      const { projectId, jobId, workerId } = lease;
      const { nextStatus, errorCode, errorMessageSafe } = request.body ?? {};
      const jobRef = db.doc(`projects/${projectId}/jobs/${jobId}`);

      await db.runTransaction(async (tx) => {
        const snapshot = await tx.get(jobRef);
        const job = snapshot.data() ?? {};
        const leaseExpiresAt = job.leaseExpiresAt as Timestamp | undefined;
        if (
          job.workerId !== workerId ||
          !leaseExpiresAt ||
          leaseExpiresAt.toMillis() <= Date.now() ||
          !allowedWorkerTransitions[job.status]?.includes(nextStatus)
        ) {
          throw new Error("invalid_transition");
        }

        const now = Timestamp.now();
        const update: Record<string, unknown> = {
          status: nextStatus,
          currentStage: String(nextStatus).replaceAll("_", " "),
          heartbeatAt: now,
          updatedAt: now
        };
        if (["completed", "failed", "cancelled"].includes(nextStatus)) {
          update.completedAt = now;
        }
        if (nextStatus === "failed") {
          update.errorCode = String(errorCode ?? "worker_failed").slice(0, 80);
          update.errorMessageSafe = String(errorMessageSafe ?? "Processing failed.").slice(0, 240);
        }
        tx.update(jobRef, update);
      });
      response.status(200).json({ ok: true });
    } catch {
      response.status(409).json({ error: "invalid_transition" });
    }
  }
);
