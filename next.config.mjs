import path from 'node:path';
import { fileURLToPath } from 'node:url';
const nextConfig = { output: 'export', outputFileTracingRoot: path.dirname(fileURLToPath(import.meta.url)), images: { unoptimized: true } };
export default function config(phase) {
  // Keep the running dev server independent of production exports.
  return phase === 'phase-development-server' ? { ...nextConfig, distDir: '.next-dev' } : nextConfig;
}
