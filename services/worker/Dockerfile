FROM nvidia/cuda:12.6.3-devel-ubuntu22.04

ENV DEBIAN_FRONTEND=noninteractive
ENV PYTHONUNBUFFERED=1
ENV SAM2_CHECKPOINT=/workspace/models/sam2/sam2.1_hiera_base_plus.pt
ENV SAM2_MODEL_CONFIG=configs/sam2.1/sam2.1_hiera_b+.yaml
ENV DINOV2_CHECKPOINT=/workspace/models/dinov2/dinov2_vitb14_pretrain.pth
ENV COLMAP_SAMPLE_DIR=/workspace/samples/colmap-images
ENV SMOKE_REPORT_PATH=/workspace/reports/runpod-smoke-report.json

RUN apt-get update && apt-get install -y --no-install-recommends \
    python3.10 \
    python3.10-venv \
    python3-pip \
    git \
    ffmpeg \
    colmap \
    libgl1 \
    libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY services/worker/requirements.txt /app/requirements.txt

ARG SAM2_REF=2b90b9f5ceec907a1c18123530e92e794ad901a4
ARG DINOV2_REF=7764ea0f912e53c92e82eb78a2a1631e92725fc8
ENV SAM2_REF=${SAM2_REF}
ENV DINOV2_REF=${DINOV2_REF}

RUN echo "${SAM2_REF}" | grep -Eq '^[0-9a-f]{40}$' \
    && echo "${DINOV2_REF}" | grep -Eq '^[0-9a-f]{40}$'

RUN python3.10 -m pip install --upgrade pip \
    && python3.10 -m pip install \
      torch==2.7.0 torchvision==0.22.0 \
      --index-url https://download.pytorch.org/whl/cu126 \
    && python3.10 -m pip install -r /app/requirements.txt \
    && python3.10 -m pip install \
      "git+https://github.com/facebookresearch/sam2.git@${SAM2_REF}" \
      "git+https://github.com/facebookresearch/dinov2.git@${DINOV2_REF}"

COPY services/worker/src /app/src

CMD ["python3.10", "-m", "src.worker"]
