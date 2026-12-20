# RayNote download site

A Next.js and Tailwind CSS site for RayNote with a universal installer for Apple Silicon and Intel. The interactive preview uses sample notes in the browser.

## Run locally

Use Node.js 22.12 or newer. From this directory:

```sh
npm ci
npm run dev
```

## Verify and build

```sh
npm test
npm run build
npm start
```

## Downloads

Deploy to a Next.js host that supports route handlers. Both download buttons and existing `?arch=aarch64` and `?arch=x64` bookmarks use `/download`. It redirects to [the latest stable universal installer](https://github.com/rashmiofficial45/RayNote/releases/latest/download/rayNote.dmg) without caching the redirect or querying the GitHub API.

The RayNote release workflow must attach `rayNote.dmg` before marking each stable release latest. The website never substitutes an older build. If GitHub is unavailable, retry later or check the [release page](https://github.com/rashmiofficial45/RayNote/releases/latest).
