import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const projectId = createHash('sha256').update(import.meta.url).digest('hex').slice(0, 12);

export default defineConfig({
  // Keep Windows Vite's temporary dependency renames outside the Desktop workspace.
  cacheDir: process.platform === 'win32'
    ? join(tmpdir(), `safhatech-pulse-vite-${projectId}`)
    : undefined,
  plugins: [react(), tailwindcss()],
});

