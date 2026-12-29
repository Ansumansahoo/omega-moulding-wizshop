import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// public/ holds only the local test page and sample products, so a production build leaves it out.
export default defineConfig(({ command }) => ({
  plugins: [react()],
  publicDir: command === 'build' ? false : 'public',
}));
