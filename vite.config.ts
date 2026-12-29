import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    server: {
      port: 3000,
      host: '0.0.0.0',
    },
    plugins: [
      react(),
      VitePWA({
        disable: mode === 'android',
        registerType: 'prompt',
        includeAssets: ['icon.svg', 'icon-512.png', 'privacy.html'],
        manifest: {
          id: '/',
          start_url: '/',
          scope: '/',
          display: 'standalone',
          lang: 'pt-BR',
          name: 'Amazônia Blend Burger',
          short_name: 'AmazoniaBlend',
          description: 'Calculadora técnica de blends para hamburgueria e uso doméstico',
          theme_color: '#2C1E16',
          background_color: '#FAF7F2',
          categories: ['food', 'utilities', 'productivity'],
          icons: [
            {
              src: '/icon-512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any maskable',
            },
            {
              src: '/icon.svg',
              sizes: 'any',
              type: 'image/svg+xml',
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,svg,png,jpg,webp,woff,woff2,ttf}'],
          globIgnores: ['landing/**'],
          maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        },
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
  };
});
