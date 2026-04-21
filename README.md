# Profile_3 — John Doe's Portfolio

Modern personal portfolio: Hero, About, Experience timeline,
Projects card wall, Skills radar chart, and Contact form, with
dark/light theme toggle and responsive mobile layout.

Built with **Vite + TypeScript + Tailwind CSS + Chart.js**.

## Quick start

```bash
npm install
npm run dev      # local dev server
npm run build    # produce static site in ./dist
npm run preview  # preview the production build
```

## Editing content

All copy lives in one file: [`content.md`](./content.md).

Each section is delimited by `---SECTION:NAME---` / `---END---`
markers. Plain markdown for text sections, inline JSON for the
Experience, Projects, and Skills sections.

After editing:

- Locally: `npm run dev` — hot reloads.
- Pushed to `main`: GitHub Actions rebuilds and redeploys
  to GitHub Pages automatically.

## Deployment

Configured to deploy to **GitHub Pages** via
`.github/workflows/deploy.yml`. On every push to `main`:
1. `npm ci && npm run build`
2. Upload `./dist` as the Pages artifact
3. Deploy.

To enable Pages (once, in the GitHub repo settings):
**Settings → Pages → Build and deployment → Source:
"GitHub Actions"**.

## Custom domain

1. Buy a domain (e.g. `johndoe.com`).
2. Create a `CNAME` file in the repo root containing the
   bare domain, e.g. `johndoe.com`.
3. At your DNS provider, add:
   - Apex domain: four A records pointing to
     `185.199.108.153`, `185.199.109.153`,
     `185.199.110.153`, `185.199.111.153`
   - OR a subdomain (`www`): CNAME → `<username>.github.io`
4. In GitHub → **Settings → Pages → Custom domain**, enter the
   domain, save, and tick **Enforce HTTPS** once DNS propagates.

## Project structure

```
Profile_3/
├── content.md              ← edit this for content
├── index.html
├── src/
│   ├── main.ts             ← renders sections from content.md
│   └── styles.css
├── .github/workflows/
│   └── deploy.yml          ← GitHub Pages CI
├── vite.config.ts
├── tailwind.config.js
└── package.json
```
