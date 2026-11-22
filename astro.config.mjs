import { defineConfig, envField } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';

const secret = () => envField.string({ context: 'server', access: 'secret', optional: true });

export default defineConfig({
  site: 'https://dubaielixir.com',
  trailingSlash: 'ignore',
  // Le site reste statique ; seules les routes /api/* tournent en fonction serveur sur Vercel.
  adapter: vercel(),
  env: {
    schema: {
      STRIPE_SECRET_KEY: secret(),
      STRIPE_WEBHOOK_SECRET: secret(),
      TELEGRAM_BOT_TOKEN: secret(),
      TELEGRAM_CHAT_ID: secret(),
    },
  },
  integrations: [
    sitemap({
      // Panier, commande et confirmation n'ont rien à faire dans Google.
      filter: (page) => !/\/(panier|commande|merci|polices)\/$/.test(page),
    }),
  ],
  build: { inlineStylesheets: 'auto' },
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
});
