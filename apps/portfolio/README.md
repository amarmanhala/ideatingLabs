# React + TypeScript + Vite

## Portfolio deployment

Run `npm run build` from this app directory and publish `dist/`. The build renders the homepage, About page, and project case studies as HTML and generates `robots.txt` and `sitemap.xml` in the same directory. Serve the generated directory index files for direct page requests.

The canonical origin defaults to `https://amarpreet.ca`. Set `VITE_SITE_URL` at build time if the production domain changes. After deployment, submit `/sitemap.xml` in Google Search Console to help Google discover the pages.

The build also generates `/llms.txt`, `/.well-known/ard.json`, and the legacy `/.well-known/ai-catalog.json` for Lighthouse 13.5. Serve these files directly from `dist/` before any fallback rewrite to `index.html`. The Markdown file links to public portfolio pages. The catalog has no service entries because the portfolio does not expose agent or MCP services.

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
