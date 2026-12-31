# Rajvardhan Dewasi | Portfolio

My personal portfolio features selected full-stack projects, hackathon milestones, education and coding profiles. It includes a project library, individual case studies and NOVA, a Three.js companion for previewing and downloading my résumé.

## Technology

Astro 5 generates static HTML from Astro components and TypeScript. CSS and browser APIs handle interaction and motion. Three.js loads on demand, with a local image fallback. Fonts are served locally through Fontsource.

## Local development

Use Node.js 22.19 or newer in the Node 22 series with npm. From the directory containing `astro.config.mjs`, run these commands.

```sh
npm ci
npm run dev
```

Open the local URL printed by Astro, normally http://localhost:4321. Stop the server with Ctrl+C. Local development needs no API keys or environment file.

## Production build and validation

```sh
npm run typecheck
npm run build
npm run preview
```

The build creates `dist/` and runs `npm run check` to verify the generated pages, local references, résumé, contact redirect and custom 404. Preview serves that build locally. Rebuild after changing source files.

All builds include canonical URLs, social image metadata, robots.txt and a sitemap. To verify routes in Chrome after building, run the following commands.

```sh
npm ci --prefix qa
node qa/deploy-check.mjs
```

The optional browser tests use an installed Google Chrome and run from the repository root. Each starts and stops its own local preview. Run them sequentially. Some tests exercise the clipboard and create screenshots in the system temporary folder under `rajvardhan-portfolio-qa/`.

| Command | Coverage |
| --- | --- |
| `node qa/phase14.mjs` | Rapid returns, skill links, bookshelf controls, statistics failures and navigation without JavaScript |
| `node qa/widths.mjs` | Responsive layout and overflow |
| `node qa/hybrid.mjs` | Homepage navigation and links across pages |
| `node qa/studio.mjs` | Project library, return navigation and keyboard access |
| `node qa/motion.mjs` | Pointer, touch, reduced motion and copy feedback |
| `node qa/nova-check.mjs` | NOVA, fallback, PDF preview and download |
| `node qa/audit.mjs` | Lighthouse on the local homepage |

## Deploy from GitHub to Vercel

1. Import the GitHub repository in Vercel. Choose the folder containing `astro.config.mjs` as the root directory.
2. Select the Astro preset and Node.js 22.x. Use `npm run build` and publish `dist`. Only the root dependencies are required.
3. The default public origin is `https://rajvardhandewasi.vercel.app`. For a custom domain, set `SITE_URL` to the HTTPS origin in Vercel and rebuild. No credentials are needed.
4. Deploy and verify a direct refresh at `/projects/triagedesk/`, the `/contact/` redirect, `/resume.pdf`, `/robots.txt` and `/sitemap-index.xml`. Check that a missing URL returns the custom 404.

Astro generates static HTML for each route. Keep normal file routing without a catch-all rewrite. `vercel.json` preserves the security headers and caching for fingerprinted assets.

## Project structure

| Path | Purpose |
| --- | --- |
| `src/content.ts` | Profile, projects, links and navigation data |
| `src/pages/` | Pages, static project routes and robots.txt |
| `src/components/`, `src/layouts/` | Shared interface and page shell |
| `src/styles/`, `src/nova/` | Styling, motion and the procedural robot |
| `public/` | Images, SVG logos, favicon and downloadable résumé |
| `resume.html` | Alternative layout. `node qa/print.mjs` renders a draft in the temporary QA folder and leaves the approved copy at `public/resume.pdf` |
| `scripts/origin.mjs`, `scripts/check-build.mjs` | Canonical origin and production output checks |
| `qa/` | Optional browser checks and asset utilities with their own npm lockfile |
| `astro.config.mjs`, `vercel.json`, `tsconfig.json` | Build, hosting and TypeScript settings |

## Data and assets

Coding statistics use public GitHub, contribution calendar and LeetCode services. Browser caching and profile links keep the page useful during rate limits or outages.

TechGitEasy uses its published [architecture screenshot](https://github.com/RajvardhanDewasi/TechGitEasy/blob/main/docs/screenshots/architecture.png). The mountain and shoreline artwork and portrait are provided by the portfolio owner. Technology logos come from [Devicon v2.16.0](https://github.com/devicons/devicon/tree/v2.16.0). See [the included license](public/stack/LICENSE.txt). Brand marks belong to their owners. Font licenses are included in the corresponding Fontsource packages.
