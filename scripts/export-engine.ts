import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { createEngineModel } from "../src/components/engine/engine-model";

class NodeFileReader {
  result: ArrayBuffer | string | null = null;
  onloadend: (() => void) | null = null;
  onerror: ((error: unknown) => void) | null = null;

  readAsArrayBuffer(blob: Blob) {
    blob.arrayBuffer()
      .then((buffer) => {
        this.result = buffer;
        this.onloadend?.();
      })
      .catch((error) => this.onerror?.(error));
  }
}

Object.assign(globalThis, { FileReader: NodeFileReader });

async function main() {
  const model = createEngineModel();
  const exporter = new GLTFExporter();
  const result = await exporter.parseAsync(model.root, {
    binary: true,
    onlyVisible: true,
    trs: true,
  });

  if (!(result instanceof ArrayBuffer)) {
    throw new Error("El exportador no devolvió un GLB binario.");
  }

  const outputDirectory = path.resolve("public/models");
  const outputPath = path.join(outputDirectory, "porsche-ma1-23.glb");
  await mkdir(outputDirectory, { recursive: true });
  await writeFile(outputPath, Buffer.from(result));

  console.log(JSON.stringify({
    outputPath,
    bytes: result.byteLength,
    parts: model.stats.parts,
    meshes: model.stats.meshes,
    triangles: model.stats.triangles,
    materials: model.materials.map((material) => material.name),
    animation: "La animación por scroll vive en engine-experience.tsx; el GLB contiene el estado montado.",
  }, null, 2));
  model.dispose();
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
