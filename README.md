# Chatman Solutions

Static one-page site for Chatman Solutions, a local AI setup practice near Delafield, Wisconsin.

Plain HTML, CSS, and a small script. No build step and no package install.

## Preview locally

From the repository root:

```sh
python3 -m http.server 8080
```

Open `http://127.0.0.1:8080/`. Asset paths are relative, so the same files work at `https://thechatman.github.io/chatman-solutions-site/` after GitHub Pages deploys from `main`.

## Contact form

Both forms post to [Formspree](https://formspree.io/). The same endpoint is set on two form actions:

- `index.html`, the `action` on `#contact-form`
- `own-your-ai/index.html`, the `action` on `#consult-form`

```
https://formspree.io/f/xoewqzda
```

Keep those two actions the same. The free plan allows 50 submissions a month, has no custom redirect, and has reCAPTCHA turned off. Do not paste a personal email address into the repository. The only public address is info@chatman.solutions, as a plain mailto link. To point the forms somewhere else, replace both actions with the same endpoint.

`js/main.js` posts each form's `FormData` straight to that action with `Accept: application/json`. An OK response is success. The home form then goes to [thanks.html](thanks.html) at `thanks.html#message-sent`. The guide form goes to `own-your-ai/thanks/`. A failed request stays on the page, shows the provider error text when the response includes `errors[].message`, and offers a mailto link to info@chatman.solutions. The submit button stays disabled while the request is in flight and is enabled again if the request fails.

Without JavaScript, the browser posts the form and Formspree shows its own thank-you page. The email field on each form is named `email`, which Formspree uses as the reply-to address.

Hidden fields:

- `_subject` on the home form: `New contact from chatman.solutions`
- `_subject` on the guide form: `Own Your AI consult request`
- `_gotcha`: honeypot; leave it empty and visually hidden
- `source`: `contact` on the home form, `own-your-ai` on the guide form

## Pages

`.github/workflows/pages.yml` checks HTML, tests, and links on pull requests, and fails if a retired booking id or form host shows up again. It deploys the site to GitHub Pages from `main` with `actions/upload-pages-artifact` and `actions/deploy-pages`. `CNAME` contains `chatman.solutions`. Asset paths stay relative, so the same files work at https://thechatman.github.io/chatman-solutions-site/ and at https://chatman.solutions/ .

## Own Your AI

The free guide is [own-your-ai/index.html](own-your-ai/index.html), served at `/own-your-ai/`. Its thanks page is `own-your-ai/thanks/` and is `noindex`, so it stays out of `sitemap.xml`.

The calculator that ships is `assets/own-your-ai-calc.js` (under 4 KB). Edit `test/own-your-ai-calc.source.js`, then regenerate:

```sh
npx --yes terser@5.36.0 test/own-your-ai-calc.source.js --compress --mangle --comments '/^!/' -o assets/own-your-ai-calc.js
node --test test/own-your-ai-calc.test.js
```

## Artwork

`assets/logo.svg` is the header lockup. `assets/mark.svg` is the standalone mark, also used as the SVG favicon. `logo.webp`, `logo.png`, `mark.webp`, and `mark.png` are the same artwork with the white background removed. `assets/og-image.png` is the social image and is not loaded by the page.
