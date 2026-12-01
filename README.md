# shellby-legal

Static legal site for Shellby, served by GitHub Pages at **https://agizy.github.io/shellby-legal/**.
The custom domain `legal.shellby.app` has no DNS record yet, so this folder has no `CNAME` file:
publishing one would make Pages redirect every app link to a domain that does not resolve.

Three pages, no build step, no third-party requests at runtime:

| Path | Purpose |
|---|---|
| `index.html` | Landing page: what Shellby stores, links to the three pages |
| `privacy-policy.html` | Privacy Policy (the URL the app and the store listings use) |
| `terms-of-service.html` | Terms of Service (the URL the About card uses) |
| `data-deletion.html` | How to delete data on the device and by email, and what is kept |
| `404.html` | Not-found page; its links carry the `/shellby-legal/` prefix because Pages serves it at the missing URL's depth |
| `assets/` | CSS, about 110 lines of JS (scroll-spy contents, section reveals), two OFL-licensed variable fonts, app icon and favicon |
| `.nojekyll` | Skip Jekyll processing, serve the files exactly as committed |

The app opens the privacy policy and terms from the age gate, the About card and the Privacy card
(`LegalUrls` in `lib/config/app_config.dart`).

## Content source of truth

`privacy-policy.html` and `terms-of-service.html` mirror `PRIVACY_POLICY.md` and
`TERMS_OF_SERVICE.md` in the app repo. When you change either document:

1. Edit the markdown in the app repo first.
2. Run `python3 ../site-checks/render_legal.py .` to rebuild the sections, both tables of contents
   and the dates from it.
3. Run `python3 ../site-checks/check_site.py .`: it must report 0 errors.
4. Commit and push. GitHub Pages redeploys in about a minute.

`index.html`, `data-deletion.html` and `404.html` are written by hand: keep them consistent with
the policy when it changes.

## Preview locally

```bash
cd shellby-legal
python3 -m http.server 8765 --bind 127.0.0.1
# http://127.0.0.1:8765/privacy-policy.html
```

## Publish

Requires the `gh` CLI authenticated as `agizy`. The repo `agizy/shellby-legal` already exists and still serves the older plain layout (privacy
policy and terms only). To publish this redesign, clone it, replace its files with this
folder's, run the checks, then commit and push.

```bash
cd shellby-legal
git clone https://github.com/agizy/shellby-legal.git /tmp/shellby-legal-pub
rsync -a --delete --exclude .git ./ /tmp/shellby-legal-pub/
cd /tmp/shellby-legal-pub && git add -A && git commit -m "Legal site: redesign with data deletion" && git push
```

Then open the privacy, terms and data-deletion links from the app and confirm they load.

## Custom domain (later)

Once `legal.shellby.app` should go live: add the Namecheap record (CNAME, host `legal`, value
`agizy.github.io`), wait until `dig +short legal.shellby.app` answers, then set the custom domain in
the repo's Pages settings (it writes the `CNAME` file), tick **Enforce HTTPS**, and switch
`LegalUrls` in the app. Keep that order: a `CNAME` before DNS breaks every link the app ships.

## Notes

- Fonts: Fraunces and Newsreader, both SIL OFL 1.1, self-hosted as variable WOFF2. No Google
  Fonts request, so the page works offline and leaks nothing.
- Dark mode follows `prefers-color-scheme`. Print styles strip the chrome down to plain text.
- Accessibility: skip link, visible focus rings, AA contrast on both themes, focus kept clear of
  the sticky header, and the table of contents sets `aria-current` as you read.
