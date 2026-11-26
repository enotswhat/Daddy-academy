# Daddy's Academy — Refresh-only welcome header

## Update GitHub Pages

Replace `index.html` and `README.md` in the root of your existing repository and commit to the configured publishing branch (normally `main`). Do not delete or rename the existing `assets` folder. No new assets are required.

GitHub Pages can take up to 10 minutes after a commit to publish changes. Check the repository's Actions tab for the latest Pages deployment; after it succeeds, open your site and use Ctrl+F5 on Windows to bypass cached files if necessary. If deployment fails, open the failed run to see the build error.

Official instructions: https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site

## Welcome photographs

The welcome header selects exactly one full-width background on each page load and holds that image until the next refresh or reopening. There is no slideshow timer, animation, gallery control, or thumbnail strip. The sequence is:

1. `assets/academy-library.jpg`
2. `assets/academy-lounge.jpg`
3. `assets/academy-modern-study.jpg`
4. `assets/academy-campus.jpg`
5. Repeat from the first image.

The browser remembers the last selected index via localStorage, falling back to sessionStorage if available. Each browser has its own sequence. If both forms of storage are blocked, the library is the fallback. All four file names are case-sensitive on GitHub Pages and must match the listed paths.

## Unchanged

The cascading course layout, scrolling, course wording and details, fonts, crest, color palette, navigation, and topographic map background remain unchanged. The existing external relief map and embedded decorative fallback remain in place.

Only the two replacement files are provided in this update. Keep the existing photos in the repository.
