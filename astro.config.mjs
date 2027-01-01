// @ts-check
import { defineConfig } from 'astro/config';

import mdx from '@astrojs/mdx';

import react from '@astrojs/react';

/** @type {import('astro').AstroIntegration} */
const generatedExplorePreview = {
  name: 'generated-explore-preview',
  hooks: {
    'astro:config:setup': ({ command, injectRoute }) => {
      if (command === 'dev') {
        injectRoute({
          pattern: '/_dev/explore-preview',
          entrypoint: './src/dev/explore-preview.astro',
        });
        for (const fixture of ['ordinary', 'cancellation', 'beginner']) injectRoute({
          pattern: `/_dev/vector-addition/${fixture}`,
          entrypoint: './src/dev/vector-addition-preview.astro',
        });
      }
    },
  },
};

// https://astro.build/config
export default defineConfig({
  integrations: [mdx(), react(), generatedExplorePreview],
  redirects: {
    '/learn/': '/'
  }
});
