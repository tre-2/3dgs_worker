from __future__ import annotations

import hashlib
import importlib.util
import json
import os
import shutil
import subprocess
import tempfile
import time
import urllib.request
from datetime import datetime, timezone
from dataclasses import dataclass, asdict
from pathlib import Path


@dataclass
class Check:
    name: str
    passed: bool
    detail: str


def redact(text: str) -> str:
    for env_name in ("SMOKE_READ_SIGNED_URL", "SMOKE_WRITE_SIGNED_URL", "RUNPOD_WORKER_TOKEN"):
        secret = os.getenv(env_name)
        if secret:
            text = text.replace(secret, f"<redacted:{env_name}>")
    return text


def sha256_file(path_value: str | None) -> str | None:
    if not path_value:
        return None
    path = Path(path_value)
    if not path.is_file():
        return None
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def command_check(name: str, command: list[str]) -> Check:
    try:
        result = subprocess.run(command, check=False, capture_output=True, text=True, timeout=20)
        passed = result.returncode == 0
        detail = (result.stdout or result.stderr).strip().splitlines()
        return Check(name, passed, detail[0] if detail else f"exit={result.returncode}")
    except Exception as exc:  # noqa: BLE001 - smoke report should capture all failures
        return Check(name, False, redact(str(exc)))


def import_check(module: str) -> Check:
    spec = importlib.util.find_spec(module)
    return Check(f"import:{module}", spec is not None, "found" if spec else "missing")


def frame_pipeline_check() -> Check:
    if importlib.util.find_spec("cv2") is None:
        return Check("frame-pipeline", False, "opencv missing")
    if shutil.which("ffmpeg") is None:
        return Check("frame-pipeline", False, "ffmpeg missing")

    try:
        import cv2
        import numpy as np

        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            video_path = root / "sample.mp4"
            frames_path = root / "frames"
            frames_path.mkdir()

            writer = cv2.VideoWriter(
                str(video_path),
                cv2.VideoWriter_fourcc(*"mp4v"),
                5.0,
                (96, 64),
            )
            for index in range(10):
                frame = np.zeros((64, 96, 3), dtype=np.uint8)
                cv2.rectangle(frame, (8 + index * 2, 16), (40 + index * 2, 48), (255, 255, 255), -1)
                writer.write(frame)
            writer.release()

            result = subprocess.run(
                [
                    "ffmpeg",
                    "-v",
                    "error",
                    "-i",
                    str(video_path),
                    str(frames_path / "%06d.png"),
                ],
                check=False,
                capture_output=True,
                text=True,
                timeout=30,
            )
            extracted = sorted(frames_path.glob("*.png"))
            if result.returncode != 0 or not extracted:
                return Check("frame-pipeline", False, result.stderr.strip() or "no frames extracted")

            image = cv2.imread(str(extracted[0]), cv2.IMREAD_GRAYSCALE)
            blur_score = float(cv2.Laplacian(image, cv2.CV_64F).var())
            exposure_score = float(image.mean() / 255.0)
            return Check(
                "frame-pipeline",
                blur_score > 0,
                f"frames={len(extracted)} blur={blur_score:.3f} exposure={exposure_score:.3f}",
            )
    except Exception as exc:  # noqa: BLE001
        return Check("frame-pipeline", False, redact(str(exc)))


def checkpoint_check(name: str, env_name: str) -> Check:
    value = os.getenv(env_name)
    if not value:
        return Check(name, False, f"{env_name} not set")
    path = Path(value)
    return Check(name, path.exists(), str(path))


def sam2_inference_check() -> Check:
    checkpoint = os.getenv("SAM2_CHECKPOINT")
    model_config = os.getenv("SAM2_MODEL_CONFIG", "configs/sam2.1/sam2.1_hiera_b+.yaml")
    if not checkpoint:
        return Check("sam2-inference", False, "SAM2_CHECKPOINT not set")
    try:
        import numpy as np
        from sam2.build_sam import build_sam2
        from sam2.sam2_image_predictor import SAM2ImagePredictor

        model = build_sam2(model_config, checkpoint)
        predictor = SAM2ImagePredictor(model)
        image = np.zeros((64, 96, 3), dtype=np.uint8)
        image[16:48, 24:72] = 255
        predictor.set_image(image)
        masks, scores, _ = predictor.predict(
            point_coords=np.array([[48, 32]], dtype=np.float32),
            point_labels=np.array([1], dtype=np.int32),
        )
        passed = len(masks) > 0 and float(scores[0]) >= 0.0
        return Check("sam2-inference", passed, f"masks={len(masks)} score={float(scores[0]):.4f}")
    except Exception as exc:  # noqa: BLE001
        return Check("sam2-inference", False, redact(str(exc)))


def dinov2_embedding_check() -> Check:
    checkpoint = os.getenv("DINOV2_CHECKPOINT")
    if not checkpoint:
        return Check("dinov2-embedding", False, "DINOV2_CHECKPOINT not set")
    try:
        import torch
        from dinov2.hub.backbones import dinov2_vitb14

        model = dinov2_vitb14(pretrained=False)
        state = torch.load(checkpoint, map_location="cpu", weights_only=True)
        if isinstance(state, dict) and "model" in state:
            state = state["model"]
        incompatibility = model.load_state_dict(state, strict=False)
        if incompatibility.missing_keys or incompatibility.unexpected_keys:
            return Check(
                "dinov2-embedding",
                False,
                f"missing={len(incompatibility.missing_keys)} unexpected={len(incompatibility.unexpected_keys)}",
            )
        model = model.cuda().eval()
        sample = torch.zeros((1, 3, 224, 224), device="cuda")
        with torch.inference_mode():
            embedding = model(sample)
        return Check("dinov2-embedding", embedding.numel() > 0, f"shape={tuple(embedding.shape)}")
    except Exception as exc:  # noqa: BLE001
        return Check("dinov2-embedding", False, redact(str(exc)))


def gsplat_rasterization_check() -> Check:
    try:
        import torch
        from gsplat import rasterization

        device = "cuda"
        means = torch.tensor([[0.0, 0.0, 2.0]], device=device)
        quats = torch.tensor([[1.0, 0.0, 0.0, 0.0]], device=device)
        scales = torch.tensor([[0.1, 0.1, 0.1]], device=device)
        opacities = torch.tensor([0.9], device=device)
        colors = torch.tensor([[1.0, 0.0, 0.0]], device=device)
        viewmats = torch.eye(4, device=device)[None, :, :]
        intrinsics = torch.tensor(
            [[[80.0, 0.0, 32.0], [0.0, 80.0, 32.0], [0.0, 0.0, 1.0]]],
            device=device,
        )
        rendered, alpha, _ = rasterization(
            means,
            quats,
            scales,
            opacities,
            colors,
            viewmats,
            intrinsics,
            64,
            64,
        )
        passed = rendered.shape == (1, 64, 64, 3) and float(alpha.max()) > 0
        return Check("gsplat-rasterization", passed, f"shape={tuple(rendered.shape)} alpha={float(alpha.max()):.4f}")
    except Exception as exc:  # noqa: BLE001
        return Check("gsplat-rasterization", False, redact(str(exc)))


def colmap_reconstruction_check() -> Check:
    sample_dir = os.getenv("COLMAP_SAMPLE_DIR")
    if not sample_dir:
        return Check("colmap-reconstruction", False, "COLMAP_SAMPLE_DIR not set")
    images = Path(sample_dir)
    if not images.is_dir():
        return Check("colmap-reconstruction", False, f"missing directory: {images}")

    try:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            database = root / "database.db"
            sparse = root / "sparse"
            sparse.mkdir()
            commands = [
                ["colmap", "feature_extractor", "--database_path", str(database), "--image_path", str(images)],
                ["colmap", "sequential_matcher", "--database_path", str(database)],
                [
                    "colmap",
                    "mapper",
                    "--database_path",
                    str(database),
                    "--image_path",
                    str(images),
                    "--output_path",
                    str(sparse),
                ],
            ]
            for command in commands:
                result = subprocess.run(command, check=False, capture_output=True, text=True, timeout=180)
                if result.returncode != 0:
                    return Check("colmap-reconstruction", False, result.stderr.strip()[-500:])
            models = list(sparse.glob("*/images.bin"))
            return Check("colmap-reconstruction", bool(models), f"models={len(models)}")
    except Exception as exc:  # noqa: BLE001
        return Check("colmap-reconstruction", False, redact(str(exc)))


def signed_url_transfer_check() -> Check:
    read_url = os.getenv("SMOKE_READ_SIGNED_URL")
    write_url = os.getenv("SMOKE_WRITE_SIGNED_URL")
    if not read_url or not write_url:
        return Check("signed-url-transfer", False, "read/write signed URLs not set")
    try:
        with urllib.request.urlopen(read_url, timeout=30) as response:
            sample = response.read(64)
        request = urllib.request.Request(
            write_url,
            data=b'{"smoke":"ok"}',
            method="PUT",
            headers={"Content-Type": "application/json"},
        )
        with urllib.request.urlopen(request, timeout=30) as response:
            write_status = response.status
        return Check("signed-url-transfer", bool(sample) and 200 <= write_status < 300, f"write={write_status}")
    except Exception as exc:  # noqa: BLE001
        return Check("signed-url-transfer", False, redact(str(exc)))


def main() -> int:
    started_at = datetime.now(timezone.utc)
    started_timer = time.perf_counter()
    profile = os.getenv("SMOKE_PROFILE", "full").lower()
    if profile not in {"runtime", "model", "full"}:
        raise ValueError("SMOKE_PROFILE must be runtime, model, or full")

    checks = [
        command_check("nvidia-smi", ["nvidia-smi"]) if shutil.which("nvidia-smi") else Check("nvidia-smi", False, "not on PATH"),
        command_check("ffmpeg", ["ffmpeg", "-version"]) if shutil.which("ffmpeg") else Check("ffmpeg", False, "not on PATH"),
        command_check("colmap", ["colmap", "-h"]) if shutil.which("colmap") else Check("colmap", False, "not on PATH"),
        import_check("cv2"),
        import_check("numpy"),
        import_check("torch"),
        import_check("torchvision"),
        import_check("gsplat"),
        import_check("sam2"),
        import_check("dinov2"),
        frame_pipeline_check(),
    ]

    torch_spec = importlib.util.find_spec("torch")
    if torch_spec is not None:
        try:
            import torch

            checks.append(Check("torch.cuda.is_available", bool(torch.cuda.is_available()), str(torch.version.cuda)))
        except Exception as exc:  # noqa: BLE001
            checks.append(Check("torch.cuda.is_available", False, str(exc)))

    if profile in {"model", "full"}:
        checks.extend(
            [
                checkpoint_check("sam2-checkpoint", "SAM2_CHECKPOINT"),
                checkpoint_check("dinov2-checkpoint", "DINOV2_CHECKPOINT"),
                sam2_inference_check(),
                dinov2_embedding_check(),
                gsplat_rasterization_check(),
            ]
        )

    if profile == "full":
        checks.extend(
            [
                colmap_reconstruction_check(),
                signed_url_transfer_check(),
            ]
        )

    metadata = {
        "profile": profile,
        "startedAt": started_at.isoformat(),
        "completedAt": datetime.now(timezone.utc).isoformat(),
        "durationSeconds": round(time.perf_counter() - started_timer, 3),
        "imageDigest": os.getenv("RUNPOD_IMAGE_DIGEST"),
        "gpuModel": os.getenv("RUNPOD_GPU_MODEL"),
        "sam2Ref": os.getenv("SAM2_REF"),
        "dinov2Ref": os.getenv("DINOV2_REF"),
        "sam2CheckpointSha256": sha256_file(os.getenv("SAM2_CHECKPOINT")),
        "dinov2CheckpointSha256": sha256_file(os.getenv("DINOV2_CHECKPOINT")),
        "estimatedCostUsd": os.getenv("RUNPOD_ESTIMATED_COST_USD"),
        "actualCostUsd": os.getenv("RUNPOD_ACTUAL_COST_USD"),
    }
    if torch_spec is not None:
        try:
            import torch

            metadata.update(
                {
                    "torchVersion": torch.__version__,
                    "torchCudaVersion": torch.version.cuda,
                    "cudaDevice": torch.cuda.get_device_name(0) if torch.cuda.is_available() else None,
                }
            )
        except Exception:  # noqa: BLE001
            pass

    report = {"metadata": metadata, "checks": [asdict(check) for check in checks]}
    output_path = Path(os.getenv("SMOKE_REPORT_PATH", "artifacts/runpod-smoke-report.json"))
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(json.dumps(report, indent=2))
    print(f"report={output_path}")
    return 0 if all(check.passed for check in checks) else 1


if __name__ == "__main__":
    raise SystemExit(main())
