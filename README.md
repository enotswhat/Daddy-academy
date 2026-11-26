# Daddy's Academy — Complete website package

This archive includes the existing refresh-only website and all four welcome photographs. The HTML is unchanged from the previous refresh-only release.

## Upload to GitHub Pages

1. Extract the ZIP on your computer. Do not upload the ZIP itself.
2. Open your existing repository's Code tab, on the publishing branch (normally `main`).
3. At the repository root, choose Add file → Upload files. Drag the extracted `index.html`, `README.md`, and the `assets` folder into the upload area. Do not drag the outer extracted folder; the files must be at the root.
4. Verify the upload lists the following exact paths, then commit the changes:

```
index.html
README.md
assets/academy-library.jpg
assets/academy-lounge.jpg
assets/academy-modern-study.jpg
assets/academy-campus.jpg
```

If GitHub does not preserve the folder when uploading, open or create the lowercase `assets` folder in the repository and upload the four JPGs into that folder. Upload the HTML and README at the root, not inside `assets`.

5. Check Actions → pages build and deployment for the run associated with your newest commit. A successful deployment may take up to 10 minutes. Refresh the live site (Ctrl+F5 on Windows).
6. Check that all four image URLs work directly: append each `assets/...jpg` path above to your website URL. If a direct URL returns 404, verify the published branch, folder, filename and capitalization.

## Photo behavior

Each page load selects the next photo in order: library → lounge → modern study → campus → library. The photo stays fixed until a refresh or reopening. No timed slideshow or clickable photo gallery. The browser remembers the last image using localStorage or sessionStorage. If both storage mechanisms are unavailable, the library remains the default.

## Unchanged

Course content, cascading cards, scrolling, fonts, crest, school colors, and map background remain unchanged. The topographic relief map remains an external image with an embedded decorative fallback; the four welcome photos are included locally.
