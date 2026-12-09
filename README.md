# Através da Paisagem Brasil

Static site for [brasil.jcmsite.com](https://brasil.jcmsite.com).

## Newsletter

The form posts via [FormSubmit](https://formsubmit.co) to `brasil@jcmsite.com` (which forwards to JC's inbox). The first submission triggers a one-time activation email to that address; the recipient must click the confirmation link before later sign-ups are delivered.

## Audio

The hero waveform pill plays `assets/audio/em-bons-lencois.mp3` ("Em Bons Lençóis" — JCM Music). No autoplay; `preload="none"`.

## How the site is built

GitHub Pages builds the site with **Jekyll** on every push to `main` (no Actions, no local build step). It takes about 1–2 minutes for a change to go live.

```
index.html                 home page (static markup + Liquid includes for the sprite, social links and footer)
vlogs/ paisagens/ loja/ musica/ diario/   section pages (layout `_layouts/inner.html`, styles `inner.css`, script `inner.js`)
portugues/index.html       Português study diary (layout logic in `_includes/pt-*.html`, styles `portugues/portugues.css`)
_vlogs/ _portugues/ _paisagens/ _loja/ _musica/ _diario/   one Markdown file per entry (front matter + optional body)
_data/site.yml             official social links (header + footer) and month names
_data/sections.yml         section titles / subtitles / icons
_data/portugues/*.json     study guides, ebooks, roadmap, featured video
media/                     images uploaded from the CMS (served at /media/...)
.pages.yml                 Pages CMS configuration
```

Empty sections show an «Em breve» state automatically. Vlog entries get their own page at `/vlogs/<file-name>/`; Português entries at `/portugues/<file-name>/`.

## Content editing (Pages CMS)

Open https://app.pagescms.org, sign in with GitHub (account `infojcmanlapat`), and open this repository. Each save is a commit to `main`.

Fields per section:

- **Vlogs:** title, date, YouTube link or ID (thumbnail is automatic), short description, optional notes (Markdown).
- **Português:** title, date, category, unit, intro (≤ ~190 chars), up to 5 expressions (term ≤ ~19, gloss ≤ ~30 chars), notes, photo, YouTube video, tags, optional lesson text (Markdown, shown under the notebook on the entry page).
- **Paisagens:** one entry per location (Local, optional date and description, optional cover) with a list of photos (each with an optional caption). `/paisagens/` shows location cards; `/paisagens/<location>/` shows a justified-rows collage with a lightbox.
- **Diário:** blog/journal posts (title, date, optional location, cover, excerpt, tags, rich-text body with inline photos). `/diario/` lists posts newest first; `/diario/<post>/` is the article with prev/next links.
- **Loja:** name, photo, price (free text), description, external buy link, optional button text and order. No cart or checkout.
- **Música:** title, type, release date, cover, Spotify link, optional Spotify player. The Spotify artist player is always shown.

`/portugues/` and the section pages are `noindex,nofollow` and are not in `sitemap.xml` while the content is under review. To open them up, remove the robots meta line in `_includes/pt-head.html` / `_layouts/inner.html` and add the URLs to the sitemap.

## Local preview

```
gem install github-pages webrick
jekyll serve
```

## E-books band, menu item and related-ebook card (branch `ebooks-strip`)

- **Home band** (`_includes/ebooks-strip.html`, `ebooks.js`, `ebooks.css`): sits right after the section cards. It reads the shop's catalog feed in the browser (`feed_url` in `_data/shop.yml`, default https://brasilshop.jcmsite.com/ebooks.json) and shows the heading with the real count, up to 6 covers (featured first, then by order; one row, scrolls sideways on phones) and the button «Ver todos os e-books». If the feed is empty or unreachable it stays a quiet «Em breve» band.
- **Menu and footer:** «E-books» with a small «Novo» tag, linking to `shop_url` (header on every page including Português, footer links). Desktop nav positions were re-spaced to fit the extra item.
- **Related e-book card:** add `ebook: <slug>` to a Português or Diário entry (Pages CMS field «E-book relacionado») to show a card for that e-book at the end of the page. Empty = no card.
- Merge only after the shop is live at brasilshop.jcmsite.com (HTTPS on).
