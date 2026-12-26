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

export default defineConfig({
  base: '/',
  plugins: [
    react(),
    tailwindcss(),
    cloudflareNoRocketLoaderPlugin(),
  ],
});
