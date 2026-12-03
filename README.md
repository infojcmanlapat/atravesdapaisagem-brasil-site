# Através da Paisagem Brasil

Static site for [brasil.jcmsite.com](https://brasil.jcmsite.com).

## Newsletter

The form posts via [FormSubmit](https://formsubmit.co) to `brasil@jcmsite.com` (which forwards to JC's inbox). The first submission triggers a one-time activation email to that address; the recipient must click the confirmation link before later sign-ups are delivered.

## Audio

The hero waveform pill plays `assets/audio/em-bons-lencois.mp3` ("Em Bons Lençóis" — JCM Music). No autoplay; `preload="none"`.

## Português (`/portugues/`)

A static, data-driven study diary. **Never edit the generated HTML**; edit the JSON and rebuild:

```
python3 tools/build_portugues.py     # python 3, standard library only
```

It writes `portugues/index.html`, `portugues/<entry>/index.html`, `portugues/portugues.css` (from `tools/portugues/portugues.src.css`, `u` units become rem) and `portugues/portugues.js`. Commit the result and push; GitHub Pages serves it.

```
data/portugues/entries/YYYY-MM-DD-slug.json   one file per diary entry
data/portugues/study_guides.json              weekly study guides (PDF links)
data/portugues/ebooks.json                    free / paid ebooks
data/portugues/roadmap.json                   monthly units + later phases
data/portugues/site.json                      featured YouTube video (optional)
tools/build_portugues.py, tools/portugues/    generator + stylesheet source
portugues/img/                                notebook / panel art
```

**Add an entry.** Copy any file in `data/portugues/entries/`, rename it `YYYY-MM-DD-slug.json`, edit it, rebuild. Fields: `date` (YYYY-MM-DD), `title`, `category`, `unit` (shown on the list card), `intro`, `expressions` (up to 5 × `{pt, gloss}`), `notes` (JC's own note; `null` shows "Anotações do JC em breve."), `photo` (path or URL for the polaroid; `null` = placeholder beach photo), `photo_alt`, `youtube_id`, `video_title`, optional `read_min` (otherwise computed from the text). The newest date is the notebook on `/portugues/`; the next three feed "Entradas Recentes". The notebook has fixed room: intro ≤ ~190 characters (3 lines), term ≤ 19 and gloss ≤ 30 characters, notes ≤ ~120. The build fails above 5 expressions and warns on the rest.

**Add a video.** Put the 11-character YouTube ID in an entry's `youtube_id` (that entry page shows it), or in `site.json` → `featured_youtube_id` (shown on entries without their own). It loads `youtube-nocookie.com` only after a click. With no ID the slot shows an "Em breve" placeholder.

**Add or publish a study guide.** Edit `study_guides.json` (the first 4 by `order` appear in the sidebar). Every `link` is `"#"` (shows "Download em breve") until a **public** PDF URL exists. The source PDFs live in JC's private Drive and must not be linked as they are.

**Add an ebook.** Edit `ebooks.json`: `kind` `free` or `paid`, `price` (`null` = "Preço a definir"; otherwise a string like `"29,90"`), `cover` (image path or `null`), `link` (`"#"` = "Em breve").

`/portugues/` is `noindex,nofollow` and is not in `sitemap.xml` while the content is under review. To open it up, remove the robots meta line in `head()` of `build_portugues.py` and add the URL to the sitemap.
