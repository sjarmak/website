// @ts-check
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import remarkCompanionCatalog from "./scripts/content/remark-companion-catalog.mjs";
import remarkInlineBookFigures from "./scripts/content/remark-inline-book-figures.mjs";

// Canonical site URL. Drives <link rel="canonical">, sitemap, and RSS.
// sjarmak.ai is the launch/canonical domain; sjarmak.com 301-redirects here (deferred).
export default defineConfig({
  site: "https://sjarmak.ai",
  integrations: [
    mdx(),
    sitemap({
      // Keep direct-link-only presentation pages out of the sitemap.
      filter: (page) =>
        !page.includes("/scix_ab_explorers") &&
        !page.includes("/durable-podcast-render") &&
        !page.includes("/temporal-research-agent") &&
        !page.includes("/temporal-agent-orchestration") &&
        !page.includes("/writing/your-software-factory-already-has-a-data-model") &&
        !page.includes("/books/the-system-around-the-model") &&
        !page.includes("/taproom"),
    }),
  ],
  markdown: {
    remarkPlugins: [remarkInlineBookFigures, remarkCompanionCatalog],
  },
  redirects: {
    "/prototypes/concepts": "/concepts",
  },
  prefetch: {
    prefetchAll: true,
    defaultStrategy: "viewport",
  },
  devToolbar: { enabled: false },
});
