import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { contentPlugin } from './vite-plugins/content.mjs';
import { SITE_HOST } from './src/site.mjs';

export default defineConfig({
  plugins: [
    react(),
    contentPlugin({ pagesDir: 'src/pages', siteHost: SITE_HOST }),
  ],
});
