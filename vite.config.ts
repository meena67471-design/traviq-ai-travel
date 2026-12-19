import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// The source entry is dev.html (NOT index.html) so GitHub can never serve an unbuilt page by mistake.
// The build inlines all JS + CSS into one file: no asset paths, no 404s, no case-sensitivity problems.
export default defineConfig({
  base: './',
  plugins: [react(), viteSingleFile()],
  server: { open: '/dev.html' },
  build: { outDir: 'docs', emptyOutDir: true, rollupOptions: { input: 'dev.html' } },
});
