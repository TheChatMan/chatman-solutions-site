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

The form posts to [FormSubmit](https://formsubmit.co/). The alias is set in **one place**:

`index.html`, the `action` on `#contact-form`

```
https://formsubmit.co/f5e3fbe34f93d6f3de31b1617048d4ff
```

`js/main.js` reads that action into `FORM_ENDPOINT` and posts to the `/ajax/` form of the same alias. Do not paste an email address into the repository. To point the form somewhere else, replace that action and only that action.

With JavaScript, a failed request shows a short message and the booking link. The visitor stays on the page.

Without JavaScript, the browser posts the form and FormSubmit redirects to `_next`:

```
https://thechatman.github.io/chatman-solutions-site/thanks.html#message-sent
```

`_next` has to be an absolute URL because the form is submitted on formsubmit.co. It points at the GitHub Pages copy of [thanks.html](thanks.html). Change it if the public site URL changes. The home page canonical URL is `https://chatman.solutions/` and is separate from `_next`.

Hidden fields:

- `_subject` — `New inquiry from chatmansolutions site`
- `_template` — `table`
- `_captcha` — `false`, so the AJAX request is not sent through a captcha page
- `_honey` — honeypot; leave it empty
- `_next` — thank-you page above

## Pages

`.github/workflows/pages.yml` checks HTML and links on pull requests, and deploys the site to GitHub Pages from `main` with `actions/upload-pages-artifact` and `actions/deploy-pages`. The deploy job sets `enablement: true` so Pages is turned on for GitHub Actions if it is still off. There is no `CNAME` file. The custom domain is not pointed at this repository yet.

## Artwork

`assets/logo.svg` is the header lockup. `assets/mark.svg` is the standalone mark, also used as the SVG favicon. `logo.webp`, `logo.png`, `mark.webp`, and `mark.png` are the same artwork with the white background removed. `assets/og-image.png` is the social image and is not loaded by the page.
