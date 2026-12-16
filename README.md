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

When there is no official Intel installer, placing the verified `rayNote_0.1.2_x64.dmg` in `public/downloads/` before starting the site enables the Intel preview button. This build uses manual updates and passed a basic launch and note persistence test on Intel macOS 15, but failed Gatekeeper assessment. The local DMG is ignored by Git. Include it separately in the deployment if you want to offer the preview there.
