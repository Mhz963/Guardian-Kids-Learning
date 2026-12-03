# Guardian Kids Learning

Learn English and Urdu with **Noor**, the little guardian of light. Songs, letters, Urdu qaida, numbers, tracing, colouring, stories, good habits, duas and games for children aged 2 to 8.

Free, no ads, no accounts, no data collected. Everything is bundled, so the app works fully offline (as a PWA on the web, and later inside an Android webview).

## Develop

```bash
npm install
npm run dev            # local dev server
npm run build          # production build in dist/
```

## Content

| Folder | What |
|---|---|
| `src/art/` | the illustration library (SVG in code, colourable) |
| `src/noor/` | Noor, the animated mascot |
| `src/data/*.json` | learning content: phonics, qaida, world, numbers, colours, shapes, habits, islamic, stories, phrases, songs |
| `public/voice/` + `src/data/voice-map.json` | pre-generated voice clips (`python scripts/voice.py`) |
| `public/songs`, `public/music`, `public/sfx` | music and sounds generated in code (`python scripts/music/build.py`) |
| `SPEC.md` | the shared style and data spec |

After changing any spoken text in `src/data` or the screens, run `python scripts/voice.py` to create the new clips (existing clips are reused). Recorded human voices can replace any clip in `public/voice/` with the same file name.

## Licensing of content

All art, music, melodies of original songs, stories and code are Guardian Kids originals. Nursery rhyme texts and tunes are traditional (public domain). Urdu poems by Allama Muhammad Iqbal and Ismail Merathi are public domain.
