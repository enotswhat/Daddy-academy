# Daddy's Academy — Complete website package — approved logo edition

This archive includes the existing refresh-only website, all four welcome photographs, and the four user-approved sans-serif crest images. The old HTML-drawn crests have been replaced with image assets in the navigation and welcome header. The artwork is not redrawn; only unused transparent canvas was trimmed.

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
assets/crest-burnt-orange.png
assets/crest-antique-gold.png
assets/crest-oxblood.png
assets/crest-deep-purple.png
```

If GitHub does not preserve the folder when uploading, open or create the lowercase `assets` folder in the repository and upload all four JPGs and all four crest PNGs into that folder. Upload the HTML and README at the root, not inside `assets`.

5. Check Actions → pages build and deployment for the run associated with your newest commit. A successful deployment may take up to 10 minutes. Refresh the live site (Ctrl+F5 on Windows).
6. Check that all eight image URLs work directly: append each `assets/...` path above to your website URL. If a direct URL returns 404, verify the published branch, folder, filename and capitalization.

## Photo behavior

Each page load selects the next photo in order: library → lounge → modern study → campus → library. The photo stays fixed until a refresh or reopening. No timed slideshow or clickable photo gallery. The browser remembers the last image using localStorage or sessionStorage. If both storage mechanisms are unavailable, the library remains the default.

## Unchanged

Course content, cascading cards, scrolling, fonts, school colors, and map background remain unchanged. The topographic relief map remains an external image with an embedded decorative fallback; the four welcome photos are included locally.

## Approved crest and school colors (owner only)
The default remains black and burnt orange. There is no public color switcher. In `index.html`, search for `OWNER SCHOOL COLORS` and set both `--accent` and `--accentdark` to the same chosen value. The page automatically selects the corresponding approved PNG for both crest locations. Existing accent values are retained to avoid changing the visual theme.

| Theme | Existing CSS value | Logo asset |
|---|---|---|
| Burnt orange (default) | `#bd5a22` | `assets/crest-burnt-orange.png` |
| Antique gold | `#b89552` | `assets/crest-antique-gold.png` |
| Oxblood | `#84333b` | `assets/crest-oxblood.png` |
| Deep purple | `#70408c` | `assets/crest-deep-purple.png` |

If you later choose a custom accent shade, update the logo mapping in the final script if needed. Do not redraw or reposition the letters. Keep the approved images as the master website assets.
