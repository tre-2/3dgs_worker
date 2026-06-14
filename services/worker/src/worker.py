from __future__ import annotations

import os
import time
import json
import urllib.request


def validate_input_path(project_id: str, upload_id: str, input_path: str) -> None:
    expected = f"projects/{project_id}/uploads/{upload_id}/source.mp4"
    if input_path != expected:
        raise ValueError("Job input path is outside the allowed upload prefix.")


def post_worker_api(endpoint: str, payload: dict) -> dict:
    token = os.environ["RUNPOD_WORKER_TOKEN"]
    request = urllib.request.Request(
        endpoint,
        data=json.dumps(payload).encode("utf-8"),
        method="POST",
        headers={
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
        },
    )
    with urllib.request.urlopen(request, timeout=30) as response:
        return json.loads(response.read().decode("utf-8"))


def heartbeat(lease_token: str) -> tuple[str, bool]:
    result = post_worker_api(
        os.environ["WORKER_HEARTBEAT_URL"],
        {"leaseToken": lease_token},
    )
    return result["leaseToken"], bool(result.get("cancellationRequested"))


def transition(lease_token: str, next_status: str, **safe_error: str) -> None:
    post_worker_api(
        os.environ["WORKER_TRANSITION_URL"],
        {"leaseToken": lease_token, "nextStatus": next_status, **safe_error},
    )


def run_once() -> None:
    """Claim one backend-issued RunPod job without processing pipeline data yet."""
    provider = os.getenv("WORKER_PROVIDER", "runpod")
    worker_id = os.getenv("RUNPOD_WORKER_ID", "local-dev")
    if provider != "runpod":
        raise RuntimeError("This worker image accepts runpod jobs only.")
    if os.getenv("WORKER_ENABLED", "false").lower() != "true":
        print(f"worker={worker_id} provider={provider} status=disabled")
        return

    claim_url = os.environ["WORKER_CLAIM_URL"]
    result = post_worker_api(claim_url, {"workerId": worker_id})
    job = result.get("job")
    if job is None:
        print(f"worker={worker_id} provider={provider} status=idle")
        return

    project_id = job["projectId"]
    job_id = job["jobId"]
    lease_token = job["leaseToken"]
    validate_input_path(project_id, job["uploadId"], job["inputStoragePath"])

    print(f"worker={worker_id} project={project_id} job={job_id} status=claimed")
    lease_token, cancellation_requested = heartbeat(lease_token)
    if cancellation_requested:
        transition(lease_token, "cancelled")
        print(f"worker={worker_id} project={project_id} job={job_id} status=cancelled")
        return
    try:
        raise NotImplementedError("Pipeline execution is not enabled until the RunPod smoke report passes.")
    except Exception:
        transition(
            lease_token,
            "failed",
            errorCode="pipeline_not_enabled",
            errorMessageSafe="GPU processing is not enabled for this environment.",
        )
        raise


def main() -> None:
    interval = int(os.getenv("WORKER_POLL_INTERVAL_SECONDS", "10"))
    run_once()
    if os.getenv("WORKER_LOOP", "false").lower() == "true":
        while True:
            time.sleep(interval)
            run_once()


if __name__ == "__main__":
    main()
