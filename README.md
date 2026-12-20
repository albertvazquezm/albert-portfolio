# Portfolio

Run `npm install` and `npm run dev` for local development. Build the static site with `npm run build`.

Set `SITE_URL` to the final public URL when building for production, for example:

```sh
SITE_URL=https://example.com npm run build
```

This enables the canonical URL, Open Graph URL, and sitemap entry. The generated `robots.txt` links to the sitemap when `SITE_URL` is set. `SITE_URL` may include a hosting subpath, such as `https://albertvazquezm.github.io/albert-portfolio/`.

## GitHub Pages

The site deploys automatically from `main` using GitHub Actions. The workflow reads the public URL from GitHub Pages, so it supports both the default GitHub Pages URL and a custom domain.

After configuring a custom domain in the repository's Pages settings, run the **Deploy to GitHub Pages** workflow again to update asset URLs and metadata.
