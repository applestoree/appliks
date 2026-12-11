import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // GitHub project pages are served from /<repository-name>/.
  // Override with BASE_PATH for a custom Pages base path.
  base: process.env.BASE_PATH || '/app/',
});
