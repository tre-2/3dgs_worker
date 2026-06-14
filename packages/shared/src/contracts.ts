export const JOB_STATUSES = [
  "queued",
  "preprocessing",
  "pose_estimating",
  "segmenting",
  "masking_dynamic_objects",
  "training_3dgs",
  "exporting_viewer_assets",
  "completed",
  "failed",
  "cancelled"
] as const;

export type JobStatus = (typeof JOB_STATUSES)[number];

export type WorkerProvider = "runpod";

export interface JobDocument {
  projectId: string;
  uploadId: string;
  createdBy: string;
  status: JobStatus;
  progress: number;
  currentStage: string;
  inputStoragePath: string;
  outputAssetIds: string[];
  workerProvider: WorkerProvider;
  workerId?: string;
  leaseExpiresAt?: unknown;
  heartbeatAt?: unknown;
  errorCode?: string;
  errorMessageSafe?: string;
  internalLogRef?: string;
  idempotencyKey: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  startedAt?: unknown;
  completedAt?: unknown;
}

export interface LabelAssignment {
  gaussianId: number;
  labelId: string;
  confidence: number;
  sourceFrameIds: string[];
  sourceMaskIds: string[];
  objectInstanceId?: string;
}

export type ViewerLod = "high" | "medium" | "low";
export type ViewerFormat = "sog" | "compressed-ply";
