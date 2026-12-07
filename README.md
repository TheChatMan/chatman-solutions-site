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

The form posts to [FormSubmit](https://formsubmit.co/). The same alias is set on two form actions:

- `index.html`, the `action` on `#contact-form`
- `own-your-ai/index.html`, the `action` on `#consult-form`

Keep those two actions the same. The guide form tags its mail with subject `Own Your AI guide consult` and a hidden `source` of `own-your-ai`. With JavaScript it posts to the `/ajax/` form of that alias, then sends the visitor to `/own-your-ai/thanks/`. Without JavaScript, FormSubmit redirects to the `_next` URL on that page. Browser checks stay on for the guide form.

```
https://formsubmit.co/f5e3fbe34f93d6f3de31b1617048d4ff
```

`js/main.js` reads each form action and posts to the `/ajax/` form of that alias. Do not paste a personal email address into the repository. The only public address is info@chatman.solutions, as a plain mailto link. To point the forms somewhere else, replace both actions with the same alias.

With JavaScript, a failed home-page request shows a short message and the booking link. The visitor stays on the page. A successful guide request goes to the guide thanks page.

Without JavaScript, the browser posts the form and FormSubmit redirects to `_next`. The home form uses:

```
https://chatman.solutions/thanks.html#message-sent
```

The guide form uses:

```
https://chatman.solutions/own-your-ai/thanks/
```

`_next` has to be an absolute URL because the form is submitted on formsubmit.co. The home target is [thanks.html](thanks.html).

Hidden fields:

- `_subject` — `New inquiry from chatmansolutions site`
- `_template` — `table`
- `_captcha` — `false`, so the AJAX request is not sent through a captcha page
- `_honey` — honeypot; leave it empty
- `_next` — thank-you page above

## Pages

`.github/workflows/pages.yml` checks HTML and links on pull requests, and deploys the site to GitHub Pages from `main` with `actions/upload-pages-artifact` and `actions/deploy-pages`. `CNAME` contains `chatman.solutions`. Asset paths stay relative, so the same files work at https://thechatman.github.io/chatman-solutions-site/ and at https://chatman.solutions/ .

## Own Your AI

The free guide is [own-your-ai/index.html](own-your-ai/index.html), served at `/own-your-ai/`. Its thanks page is `own-your-ai/thanks/` and is `noindex`, so it stays out of `sitemap.xml`.

The calculator that ships is `assets/own-your-ai-calc.js` (under 4 KB). Edit `test/own-your-ai-calc.source.js`, then regenerate:

```sh
npx --yes terser@5.36.0 test/own-your-ai-calc.source.js --compress --mangle --comments '/^!/' -o assets/own-your-ai-calc.js
node --test test/own-your-ai-calc.test.js
```

## Artwork

`assets/logo.svg` is the header lockup. `assets/mark.svg` is the standalone mark, also used as the SVG favicon. `logo.webp`, `logo.png`, `mark.webp`, and `mark.png` are the same artwork with the white background removed. `assets/og-image.png` is the social image and is not loaded by the page.
