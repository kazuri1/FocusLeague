import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Plugin } from 'vite';

/** Serves backend/app.ts under /api during `pnpm dev`, the way Vercel serves api/index.ts. */
const devApi = (): Plugin => ({
  name: 'focusleague-dev-api',
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      if (!req.url?.startsWith('/api/')) return next();
      try {
        const { app } = await server.ssrLoadModule('/backend/app.ts');
        app(req, res, next);
      } catch (error) {
        next(error);
      }
    });
  },
});

export default defineConfig(({ mode }) => {
  // The dev API reads process.env, like the deployed function does.
  Object.assign(process.env, loadEnv(mode, process.cwd(), ''));

  const siteUrl =
    process.env.VITE_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : 'https://focusleague.vercel.app');

  return {
    plugins: [
      react(),
      devApi(),
      {
        name: 'focusleague-site-url',
        transformIndexHtml: (html) => html.replaceAll('__SITE_URL__', siteUrl.replace(/\/$/, '')),
      },
    ],
    resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
  };
});
