# Daymark English

A 90-day English practice app for Bangla-speaking beginners. Each study day combines vocabulary, speaking, writing and a short check. Every sixth day is a review.

**বাংলায় শুরু করো** — নমুনা পাঠে সংলাপ পড়ো, সঠিক শব্দ বেছে নাও, তারপর নিজের পরিচয় দুই বাক্যে লেখো। নমুনা পাঠে কোড লাগে না। পুরো কোর্স খুলতে আলাদা ব্যক্তিগত কোড লাগবে।

| Build | Includes | Access |
| --- | --- | --- |
| Sample | One introductory dialogue, quiz, writing practice and a three-month outline | Open |
| Full course | 75 lessons, 15 reviews, 375 vocabulary entries, 23 guides, 12 listening tracks and a 207-page workbook | Separate personal code |

## Run locally

Use Node.js 22 or 24 and Python 3. The builds need no package downloads.

### Try the free lesson

```sh
npm run demo
python3 -m http.server 8081 --bind 127.0.0.1 --directory demo-dist
```

Open [the sample lesson](http://127.0.0.1:8081). The demo contains no encrypted course files. It does not save your writing.

### Open the full app

```sh
npm run build
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Open [Daymark](http://127.0.0.1:8080) and enter the personal access code on your own trusted instance. The code is distributed separately. The app decrypts the course in the browser using Web Crypto. Use localhost or HTTPS. Use **Remember on this device** only on a device you control.

### Test

```sh
npm test
```

This rebuilds both targets, checks script syntax and local references, and verifies that course files stay out of the sample.

## Content and privacy

- The app source and sample are visible in this repository. The lessons, workbook and recordings in `content/` are encrypted. Keep the access code, editable content, notes and backups outside Git.
- Progress, drafts and saved words stay in browser storage. **Settings → Lock course** removes the saved access code from this browser. Local study data remains. Close other open course tabs on shared devices.
- Before switching devices or domains, use **Settings → Export backup**. Restore the JSON using **Settings → Import backup** on the new site. This replaces progress there. Save voice recordings separately.
- This version is for individual study. It does not provide student accounts, subscriptions, payment processing or revocable enrollment.

## Deployment

Import this repository into Vercel from the project root. The default `vercel.json` builds the locked course with `node scripts/build.mjs` and serves only `dist/`. No access code is needed for the build. To publish only the free sample, serve the output of `npm run demo` from `demo-dist/` separately. Never serve a personal working directory as a website.

## Project structure

| Path | Purpose |
| --- | --- |
| `src/` | Study dashboard, activities, unlock screen and styles |
| `preview/` | Standalone sample lesson |
| `assets/` | Artwork, local fonts and third-party notices |
| `content/` | Encrypted course data and media |
| `scripts/` | Build, content maintenance and validation |

Font licenses are bundled in [assets/fonts](assets/fonts/). See the [icon credits](assets/icons-license.txt) for Lucide and Feather. No additional license is granted for redistribution or resale of the course material.
