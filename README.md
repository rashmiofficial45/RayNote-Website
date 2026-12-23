# RayNote website

**[Try the notebook](https://raynote.rashmiranjanparija.in/#preview)** · [Visit the site](https://raynote.rashmiranjanparija.in/) · [Native macOS app](https://github.com/rashmiofficial45/RayNote) · [Releases](https://github.com/rashmiofficial45/RayNote/releases)

A Next.js site where visitors can try RayNote before installing it and download one universal Mac build. Built with React, TypeScript, Tailwind CSS and GSAP.

## Try the preview

Open **Shoot checklist**, check off a task, add a line and change the theme. Use **Reset sample edits** to start over. The [interactive notebook](app/note-demo.tsx) keeps edits in memory for the current page. Global shortcuts, floating windows and SQLite persistence run in the native app.

The [product tour](app/product-tour.tsx) loads its animated scene as the walkthrough approaches the viewport. The [scroll animation](app/tour-motion.ts) uses GSAP ScrollTrigger. Visitors can skip the tour or turn off motion and keep a static preview.

## Downloads

Deploy to a Next.js host that supports route handlers. Both download buttons and existing `?arch=aarch64` and `?arch=x64` bookmarks use `/download`. It redirects to [the latest stable universal installer](https://github.com/rashmiofficial45/RayNote/releases/latest/download/rayNote.dmg) without caching the redirect or querying the GitHub API.

The RayNote release workflow must attach `rayNote.dmg` before marking each stable release latest. The website never substitutes an older build. If GitHub is unavailable, retry later or check the [release page](https://github.com/rashmiofficial45/RayNote/releases/latest).

## Homebrew

The manual update section uses the [RayNote Homebrew tap](https://github.com/rashmiofficial45/homebrew-raynote). The app release workflow verifies the universal installer and updates the cask automatically.

## Run locally

Install Node.js 22.12 or newer and npm.

```sh
git clone https://github.com/rashmiofficial45/RayNote-Website.git
cd RayNote-Website
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). To inspect a redirect without downloading the installer, run `curl -sS -D - -o /dev/null 'http://localhost:3000/download?arch=x64'` and check the `Location` and `Cache-Control` headers.

## Verify and build

[Continuous integration](.github/workflows/quality.yml) runs the audit, editor and redirect tests, type checks and production build.

Stop the development server before running the production build.

```sh
npm run typecheck
npm test
npm run build
npm start
```

The [release tests](tests/release.test.mjs) check the universal redirect, cache headers, legacy bookmarks and invalid requests. Verify the public DMG checksum after publishing.
