const stages = [
  "queued",
  "preprocessing",
  "pose_estimating",
  "segmenting",
  "masking_dynamic_objects",
  "training_3dgs",
  "exporting_viewer_assets",
  "completed"
];

export default function HomePage() {
  return (
    <main>
      <section>
        <h1>3DGS-SAM-VR</h1>
        <p>Upload video, track processing, and inspect labeled 3D Gaussian Splatting assets.</p>
      </section>
      <section>
        <h2>MVP Job Stages</h2>
        <ol>
          {stages.map((stage) => (
            <li key={stage}>{stage}</li>
          ))}
        </ol>
      </section>
    </main>
  );
}
