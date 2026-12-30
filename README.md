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

For an optional deployment rehearsal, set `SITE_URL` to your public HTTPS origin before building. This also enables the sitemap, canonical URLs and domain checks. The following PowerShell example uses a reserved test domain for local verification only.

```powershell
$env:SITE_URL = "https://portfolio-test.example"
npm run build
$env:SITE_URL = $null
npm ci --prefix qa
node qa/deploy-check.mjs
```

The optional browser tests use an installed Google Chrome and run from the repository root. Each starts and stops its own local preview. Run them sequentially. Some tests exercise the clipboard and create ignored local screenshots.

| Command | Coverage |
| --- | --- |
| `node qa/widths.mjs` | Responsive layout and overflow |
| `node qa/hybrid.mjs` | Homepage navigation and links across pages |
| `node qa/studio.mjs` | Project library, return navigation and keyboard access |
| `node qa/motion.mjs` | Pointer, touch, reduced motion and copy feedback |
| `node qa/nova-check.mjs` | NOVA, fallback, PDF preview and download |
| `node qa/audit.mjs` | Lighthouse on the local homepage |

## Deploy from GitHub to Netlify

1. Use this folder as the repository root. Review the public résumé, contact information and staged files, then publish the source to a GitHub repository. Include both lockfiles, `public/`, `scripts/` and `netlify.toml`. Leave dependencies, local environment files, generated output and archives out of Git.
2. In Netlify, import an existing project from GitHub. Select the repository and production branch. Leave the base directory empty when the portfolio is the repository root.
3. Confirm the settings from `netlify.toml`. The build command is `npm run build`, the publish directory is `dist`, and the Node version is 22. The root install is sufficient. QA dependencies are optional and separate.
4. Netlify supplies `NETLIFY` and the public `URL` at build time. To use a custom canonical domain, set `SITE_URL` in Netlify to the public HTTPS origin without a path, query or credentials, then rebuild. This value is public. No secrets, adapter, database or server are required.
5. Deploy and test a direct refresh at `/projects/triagedesk/`. Check `/contact/` redirects to `/#contact`, a missing path serves `404.html` with HTTP 404, and `/resume.pdf` opens. Verify the domain in `/robots.txt` and `/sitemap-index.xml`.

Astro builds one HTML document per route, including each project slug. Keep Netlify's normal static file routing. A catch-all rewrite to the homepage would break missing-page handling. `public/_headers` supplies cache and security headers.

## Project structure

| Path | Purpose |
| --- | --- |
| `src/content.ts` | Profile, projects, links and navigation data |
| `src/pages/` | Pages, static project routes and robots.txt |
| `src/components/`, `src/layouts/` | Shared interface and page shell |
| `src/styles/`, `src/nova/` | Styling, motion and the procedural robot |
| `public/` | Images, SVG logos, favicon, headers and downloadable résumé |
| `resume.html` | Printable résumé source. The site serves `public/resume.pdf` |
| `scripts/check-build.mjs` | Production output checks |
| `qa/` | Optional browser checks and asset utilities with their own npm lockfile |
| `astro.config.mjs`, `netlify.toml`, `tsconfig.json` | Build, hosting and TypeScript settings |

## Data and assets

Coding statistics use public GitHub, contribution calendar and LeetCode services. Browser caching and profile links keep the page useful during rate limits or outages.

The mountain and shoreline artwork and portrait are provided by the portfolio owner. Technology logos come from [Devicon v2.16.0](https://github.com/devicons/devicon/tree/v2.16.0). See [the included license](public/stack/LICENSE.txt). Brand marks belong to their owners. Font licenses are included in the corresponding Fontsource packages.
