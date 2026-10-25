// O MapLibre roda parte do trabalho num "worker"; copiamos o arquivo para public/ a cada dev/build.
import { copyFile } from "node:fs/promises";

await copyFile(
  new URL("../node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url),
  new URL("../public/maplibre-gl-worker.mjs", import.meta.url),
);
