# RayNote download site

A Next.js and Tailwind CSS site for RayNote with separate Apple Silicon and Intel download choices. The interactive preview uses sample notes in the browser.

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

Deploy this repository to a Next.js host that supports route handlers. `/download` defaults to Apple Silicon and `/download?arch=x64` selects Intel. The site looks for the matching installer on GitHub Releases and needs no signing key or GitHub credentials.

The Intel download falls back to the verified Intel 0.1.3 release when the GitHub API is unavailable or a newer release only includes Apple Silicon. Intel updates are manual. Keep disk images on GitHub Releases.
