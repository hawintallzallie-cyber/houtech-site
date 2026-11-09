// @ts-check
import { defineConfig } from 'astro/config';

import mdx from '@astrojs/mdx';
import markup from './tools/markup/integration.mjs';

// https://astro.build/config
export default defineConfig({
  integrations: [mdx(), markup()]
});