import type { ViewerFormat, ViewerLod } from "@3dgs-sam-vr/shared";

export interface ViewerAssetSelection {
  lod: ViewerLod;
  format: ViewerFormat;
  signedUrl: string;
  labelSidecarUrl: string;
}

export function chooseInitialMobileLod(): ViewerLod {
  return "low";
}
