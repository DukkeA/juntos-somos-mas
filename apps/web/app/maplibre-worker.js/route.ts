import { readFile } from 'node:fs/promises';
import path from 'node:path';

const webRoot = process.cwd().endsWith(`${path.sep}apps${path.sep}web`)
  ? process.cwd()
  : path.join(process.cwd(), 'apps', 'web');
const workerPath = path.join(
  webRoot,
  'node_modules',
  'maplibre-gl',
  'dist',
  'maplibre-gl-csp-worker.js',
);

export async function GET() {
  const worker = await readFile(workerPath);
  return new Response(worker, {
    headers: {
      'Content-Type': 'application/javascript; charset=utf-8',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}
