# Banned in Boston - source

`build.py` turns `content/` (markdown parts, source tables and JSON data) into the static site at the repo root.

    BANNED_REPORT=src/content BANNED_OUT=. STRICT=1 python3 src/build.py
    BANNED_OUT=. python3 src/og.py <source count>

Footnotes are `[^key]` in the parts; keys map to URLs in `content/frag/*-sources.tsv`.
Datasets (`*-laws.json`, `*-banned.json`) become /laws/ and /banned/, each also published as JSON. `content/cards.json` holds the claims for the stamp game.
The hub's stamp desk lives in `app.js` and `style.css` (`.bn`).
