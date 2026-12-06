import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base './' ensures the app works both on GitHub Pages (/repo-name/)
// and on a custom root domain without changing config.
export default defineConfig({
  plugins: [react()],
  base: './',
});
