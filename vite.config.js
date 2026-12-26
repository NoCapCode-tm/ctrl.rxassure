import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function cloudflareNoRocketLoaderPlugin() {
  return {
    name: 'cloudflare-no-rocket-loader',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        return html.replace(
          /<script(?![^>]*data-cfasync)/g,
          '<script data-cfasync="false"',
        );
      },
    },
  };
}

function ghPagesSpaPlugin() {
  return {
    name: 'gh-pages-spa-fallback',
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist');
      const indexFile = path.join(distDir, 'index.html');
      const notFoundFile = path.join(distDir, '404.html');
      if (fs.existsSync(indexFile)) {
        fs.copyFileSync(indexFile, notFoundFile);
      }
    },
  };
}

export default defineConfig({
  base: '/',
  plugins: [
    react(),
    tailwindcss(),
    cloudflareNoRocketLoaderPlugin(),
    ghPagesSpaPlugin(),
  ],
});
