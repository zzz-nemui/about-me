import { cloudflare } from '@cloudflare/vite-plugin';
import tailwindcss from '@tailwindcss/vite';
import mdx from '@mdx-js/rollup';
import rehypeKatex from 'rehype-katex';
import remarkMath from 'remark-math';
import vinext from 'vinext';
import { defineConfig } from 'vite';
import { localCloudflareStatePath } from './scripts/local-cloudflare-state.ts';

export default defineConfig({
  plugins: [
    tailwindcss(),
    {
      ...mdx({ remarkPlugins: [remarkMath], rehypePlugins: [rehypeKatex] }),
      enforce: 'pre',
    },
    vinext(),
    cloudflare({
      persistState: { path: localCloudflareStatePath(import.meta.dirname) },
      viteEnvironment: { name: 'rsc', childEnvironments: ['ssr'] },
    }),
  ],
});
