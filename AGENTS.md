# Agent notes

Static site for Chatman Solutions. HTML, CSS, and one shared script. No build step and no package.json. GitHub Pages serves the files as committed.

## Site map

- `index.html` at `/`: home. Packages, why local, about, service area, and the contact form.
- `thanks.html` at `/thanks.html`: contact form success. `noindex`.
- `404.html`: GitHub Pages 404. `noindex`.
- `own-your-ai/index.html` at `/own-your-ai/`: free guide and the cost calculator. Consult form.
- `own-your-ai/thanks/index.html` at `/own-your-ai/thanks/`: guide form success. `noindex`. Omitted from `sitemap.xml`.
- `refer/index.html` at `/refer/`: referral offer and form.
- `css/styles.css`: shared stylesheet for every page.
- `js/main.js`: shared script. Submits the three forms.
- `assets/own-your-ai-calc.js`: calculator used only by the guide. Edit `test/own-your-ai-calc.source.js`, then regenerate.
- `assets/`: logo, mark, favicons, `og-image.png`, `own-your-ai-og.png`. Pages load the SVG. PNG and WebP match that artwork.
- `robots.txt`, `sitemap.xml` (home, guide, refer only), `CNAME`, `.nojekyll`.
- `test/`: node tests for the calculator and the forms.
- `scripts/check-retired-booking-ids.sh` and `scripts/check-retired-form-host.sh`: CI guards.
- `.github/workflows/pages.yml`: checks on pull requests. Deploy only on push to `main`.

## Find code efficiently

- Start with this file's site map and the brief's "Read first" list.
- Use `rg` for the symbol or route, then open only matching files and their direct imports, callers, and tests.
- Never list or read the whole repo.
- Before editing, check what calls or imports the code being changed.
- If finding the code takes more than ~10 file reads, stop and report instead of scanning further.

## Commands

From the repository root.

Local preview:

```sh
python3 -m http.server 8080
```

Open http://127.0.0.1:8080/.

Verify:

```sh
scripts/verify
```

Stages: build (none), HTML, internal links with no network, then screenshots of `/` and `/refer/` at 390 and 1280. One PASS or FAIL line per stage. Log and PNGs go to `.verify-out/` (gitignored). Does not submit forms. Screenshots use `npx --yes playwright@1.65.2` with Chrome (`--channel chrome`).

Node tests, same files as CI:

```sh
node --test test/own-your-ai-calc.test.js test/forms.test.js
```

Regenerate the calculator after editing its source file:

```sh
npx --yes terser@5.36.0 test/own-your-ai-calc.source.js --compress --mangle --comments '/^!/' -o assets/own-your-ai-calc.js
```

## Deploy

GitHub Pages deploys from `main` only. The live site is https://chatman.solutions (`CNAME`). Pull requests upload a preview artifact and do not deploy.

## Forms

These three forms POST `application/x-www-form-urlencoded` to one Google Apps Script web app. That script is edited outside this repo.

- `#contact-form` in `index.html`, hidden `source` = `contact`
- `#consult-form` in `own-your-ai/index.html`, hidden `source` = `own-your-ai`
- `#referral-form` in `refer/index.html`, hidden `source` = `referral`

`js/main.js` sends `URLSearchParams` and treats JSON `ok: true` as success. Keep the three `action` URLs identical.

## Do not touch

- `CNAME`
- The form `action` URL
- Anything secret

## Content

- Every public fact must be accurate. If you cannot verify it, flag it and leave it unpublished.
- No em dashes. No AI-sounding filler or markers. Nothing political.
- No personal email and no home address. The only public address is info@chatman.solutions.
- Do not name Jameson Chatman's employer or manufacturer contacts, except the About text already on the home page.
- No Microsoft products.
- Mobile-first, small payload, tight Content-Security-Policy. No secrets in client code.

## Lessons

- A failed GitHub Pages deploy can 404 a new page until that job is re-run.
- The Apps Script endpoint redirects. Follow it with `curl -L` and leave the method unset. `-X POST` pins POST across the redirect and the check fails.
- Keep the referral terms exactly as approved: 5% of what they pay for their first installation, paid 30 days after we're paid.
