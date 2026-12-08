# Chatman Solutions

Static one-page site for Chatman Solutions, a local AI setup practice in Lake Country, Wisconsin.

Plain HTML, CSS, and a small script. No build step and no package install.

## Preview locally

From the repository root:

```sh
python3 -m http.server 8080
```

Open `http://127.0.0.1:8080/`. Asset paths are relative, so the same files work at `https://thechatman.github.io/chatman-solutions-site/` after GitHub Pages deploys from `main`.

## Contact form

The forms post to a Google Apps Script web app. The script emails the note to the owner and appends a row on a private Google Sheet. The endpoint is public by design. Spam protection is the honeypot, server-side validation, and an hourly cap. The same endpoint is set on three form actions:

- `index.html`, the `action` on `#contact-form`
- `own-your-ai/index.html`, the `action` on `#consult-form`
- `refer/index.html`, the `action` on `#referral-form`

```
https://script.google.com/macros/s/AKfycbxUYPCPmpUmriiTWYrNUg3j8HW3wSVkpBk0M-GPhQRpd7FZInWZfopSGb7d8clGKnY5/exec
```

Keep those three actions the same. Do not paste a personal email address into the repository. The only public address is info@chatman.solutions, as a plain mailto link. To point the forms somewhere else, replace all three actions with the same endpoint.

`js/main.js` posts `application/x-www-form-urlencoded` data (`URLSearchParams` around the form fields) with no custom headers, so the browser sends a simple cross-origin request and follows the redirect. Success is a JSON body with `ok` set to true. The script answers with HTTP 200 even when validation fails, so the page trusts that flag, not the status code. The home form then goes to [thanks.html](thanks.html) at `thanks.html#message-sent`. The guide form goes to `own-your-ai/thanks/`. The referral form stays on `/refer/` and shows "Thanks. I got your referral and I'll follow up with you." A failed request, a network error, or a non-JSON body stays on the page, shows `errors[].message` when the response includes it, and offers a mailto link to info@chatman.solutions. The submit button stays disabled while the request is in flight and is enabled again if the request fails.

Without JavaScript, the browser posts the form and shows the script's response. The email field on each form is named `email`. The script requires a valid email and uses `source` to choose the subject.

Hidden fields:

- `_gotcha`: honeypot; leave it empty and visually hidden
- `source`: `contact` on the home form, `own-your-ai` on the guide form, `referral` on the referral form
- `form_type`: `referral` on the referral form only

The referral form maps the referrer into `name` and `email`, keeps an optional `phone`, and writes the other answers into `message` as labeled lines before the request is sent. It also posts `referral_who`, `referral_contact`, `referral_aware`, and `referral_notes`. Those extra names are there if the script copies every parameter. The packed `message` is what a script that only forwards `name`, `email`, `phone`, and `message` will keep.

## Pages

`.github/workflows/pages.yml` checks HTML, tests, and links on pull requests, and fails if a retired booking id or form host shows up again. It deploys the site to GitHub Pages from `main` with `actions/upload-pages-artifact` and `actions/deploy-pages`. `CNAME` contains `chatman.solutions`. Asset paths stay relative, so the same files work at https://thechatman.github.io/chatman-solutions-site/ and at https://chatman.solutions/ .

## Own Your AI

The free guide is [own-your-ai/index.html](own-your-ai/index.html), served at `/own-your-ai/`. Its thanks page is `own-your-ai/thanks/` and is `noindex`, so it stays out of `sitemap.xml`.

## Refer a client

The referral page is [refer/index.html](refer/index.html), served at `/refer/`. The terms on that page are a draft pending owner review.

The calculator that ships is `assets/own-your-ai-calc.js` (under 4 KB). Edit `test/own-your-ai-calc.source.js`, then regenerate:

```sh
npx --yes terser@5.36.0 test/own-your-ai-calc.source.js --compress --mangle --comments '/^!/' -o assets/own-your-ai-calc.js
node --test test/own-your-ai-calc.test.js
```

## Artwork

`assets/logo.svg` is the header lockup. `assets/mark.svg` is the standalone mark, also used as the SVG favicon. `logo.webp`, `logo.png`, `mark.webp`, and `mark.png` are the same artwork with the white background removed. `assets/og-image.png` is the social image and is not loaded by the page.
