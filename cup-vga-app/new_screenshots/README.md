# New App Store Screenshots (fixes Guideline 2.3.3)

Professional, branded screenshots that show the **real app in use** — this is
exactly what App Review asked for. Every slide features an actual in-app screen
(captured from the running app) inside a device frame, with a headline that
describes the feature.

## What to upload

| Order | 6.5" (1284×2778) | 6.9" (1320×2868) | Screen shown |
|------|------------------|------------------|--------------|
| 1 | `iphone-6.5/01-map.png` | `iphone-6.9/01-map.png` | Map with live deals |
| 2 | `iphone-6.5/02-list.png` | `iphone-6.9/02-list.png` | Browse / search offers |
| 3 | `iphone-6.5/03-details.png` | `iphone-6.9/03-details.png` | Offer details + directions |

- **6.5"** = "iPhone 6.5-inch Display" slot (the one Apple flagged).
- **6.9"** = "iPhone 6.9-inch Display" slot (iPhone 16/17 Pro Max).
- Upload via App Store Connect → your app → the localization → **Previews and
  Screenshots** → "View All Sizes in Media Manager", and replace the old set.
- Delete the previously-rejected screenshots (welcome / onboarding / login) —
  splash and login screens don't count as "app in use".

## Why this passes review

All three screenshots show core functionality (discover deals on a map, browse
offers, view an offer with hours & directions). None are marketing-only,
splash, or login screens. Format is opaque PNG at the exact required pixel size.

## Want more variety? (optional)

These 3 are the app's public core screens. To add Trending / Favorites /
Profile slides, capture those screens from the running app (they need a login),
drop the raw PNGs into `_work/`, add entries to `_work/generate.py`, and re-run:

```
cd new_screenshots/_work && python3 generate.py
```

The framing (background, brand, fonts, device frame) is fully reproducible from
that script.
