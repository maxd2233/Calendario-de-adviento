import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { execSync } from 'node:child_process'

function publishPlugin() {
  return {
    name: 'generate-published-registry',
    buildStart() {
      execSync('node --experimental-strip-types scripts/publish/generate-published-registry.ts', { stdio: 'inherit' });
    },
  };
}

export default defineConfig({
  base: '/Calendario-de-adviento/',
  plugins: [publishPlugin(), react()],
  build: {
    sourcemap: false,
  },
})
