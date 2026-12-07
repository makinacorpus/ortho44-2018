[![Netlify Status](https://api.netlify.com/api/v1/badges/7fd19e26-7eb2-45a4-82d1-4d9e3fb3c226/deploy-status)](https://app.netlify.com/sites/ortho44-2018/deploys)

# La Loire-Atlantique vue du ciel

Historical aerial photos of Loire-Atlantique, compared side by side with recent ones.

## Development

Requires Node 26 (see `.nvmrc`).

```sh
npm ci
npm run dev       # development server
npm run build     # production build in dist/
npm run preview   # serve dist/
npm test
npm run lint
```

Pages and points of interest are Markdown files in `src/pages/`; map layers are
defined in `src/settings/layers.js`.

## Deployment

Netlify builds `master` with `npm run build` and publishes `dist/` (`netlify.toml`).
