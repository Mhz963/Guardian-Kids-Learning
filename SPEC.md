# Guardian Kids Learning: shared build spec

Web app (Vite, React 19, TypeScript) at `D:\gk`. It later becomes an Android webview app, so everything must work fully offline: no APIs, no CDNs, no external URLs. All content is our own or verified public domain / CC0.

Audience: children aged 2 to 8 and their parents, English and Urdu. Mascot: **Noor**, a little guardian of light (round glowing sprite with small gold wings and a star above the head).

UI rule: no emojis anywhere (not in UI text, not in data).

## Palette

| Token | Hex |
|---|---|
| sky | #7EC8F2 |
| sky dark | #3FA3DD |
| mint | #8FDCC2 |
| peach | #FFC9A8 |
| sunshine | #FFD966 |
| gold (Guardian) | #F2D56B / dark #C9A227 |
| coral | #FF8A80 |
| lilac | #C7B3F5 |
| grass | #7ED67A |
| navy (text, outlines) | #1B2A4A |
| outline | #2B3550 |
| cream | #FFF8EC |

## Art library

Every picture in the app comes from `src/art/`. Each file exports a record of id to a function returning SVG **content** (a `<g>`), drawn in a `0 0 100 100` viewBox. The app wraps it in its own `<svg>`.

```tsx
import type { ArtFn } from './types'
export const ANIMALS: Record<string, ArtFn> = {
  cat: () => (<g>...</g>),
}
```

`src/art/types.ts` (already exists): `export type ArtFn = () => React.JSX.Element`

### Style rules
- Flat, cute, rounded, friendly kids style (think quality picture-book stickers). Simple shapes, big readable silhouettes, centered, filling roughly 80 to 90 percent of the box.
- Every coloured shape is its own closed element with a plain `fill="#hex"` attribute and an outline `stroke="#2B3550" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round"`. This is required: the colouring game finds each filled shape and lets children recolour it by tapping.
- Small details (eyes, nostrils, smile lines) use `fill="#2B3550"` (these are kept dark in colouring) or `fill="none"` stroke lines. Eye highlights may use `fill="#FFFFFF"` with `stroke="none"`.
- Animals and food may have simple cute faces (dot eyes, small smile).
- No `<defs>`, no gradients, no `id` attributes, no filters, no text, no images, no CSS classes, no external references. Only `g, path, circle, ellipse, rect, polygon, line, polyline`.
- Keep each item reasonably compact (typically 5 to 25 elements).

### Art ids (the complete list; content may only reference these)

**ANIMALS** (`src/art/animals.tsx`): cat, dog, cow, goat, sheep, horse, hen, duck, fish, bird, crow, parrot, owl, dove, rabbit, lion, tiger, elephant, monkey, bear, giraffe, zebra, camel, frog, butterfly, bee, ant, spider, mouse, turtle, snake, fox, yak, pig, ox, wolf, grasshopper, deer, peacock, whale

**BODY** (`src/art/body.tsx`): eye, ear, nose, mouth, hand, foot, tooth, hair

**NATURE** (`src/art/nature.tsx`): sun, moon, star, cloud, rain, rainbow, tree, flower, leaf, mountain, water, fire, nest, web, snowflake, river, grass

**FOOD** (`src/art/food.tsx`): apple, banana, mango, orange, grapes, strawberry, watermelon, pineapple, pear, cherry, lemon, pomegranate, coconut, carrot, potato, tomato, onion, peas, corn, cucumber, pumpkin, egg, milk, bread, jam, cake, honey, rice, plate, icecream

**VEHICLES** (`src/art/vehicles.tsx`): car, bus, train, plane, boat, ship, bicycle, truck, rickshaw, helicopter, rocket, van

**OBJECTS** (`src/art/objects.tsx`): ball, bat, cup, mug, jug, drum, fan, gift, hat, key, kite, net, pen, pencil, book, bag, clock, watch, bed, chair, door, box, umbrella, vase, ring, sock, tent, quilt, zip, yoyo, igloo, ink, glasses, balloon, envelope, spoon, top, soap, toothbrush, bin, traffic_light, house, queen, crown, shoe, shirt, comb, towel, lamp, bell, fork, mosque

Notes: `top` is a spinning top (lattu). `queen` is a friendly cartoon queen bust with a crown. `ink` is an ink bottle. `zip` is a zipper. `igloo` is a snow house. `mosque` is a simple friendly mosque with a dome and minaret (no text). `water` is a big water drop. `hair` is a cute hair-tuft/comb-over shape on a head outline. `traffic_light` is a pole with red, yellow, green lights.

## Data (JSON in `src/data/`)

Text fields that are spoken aloud: `en` (English) and `ur` (Urdu in Urdu script). `roman` is Roman Urdu for parents. The voice script finds every `en`, `ur`, `say_en`, `say_ur` string and generates an audio clip, so keep them short, natural and spoken-friendly.

- `phonics.json`: `[{ "letter": "A", "upper": "A", "lower": "a", "say_en": "A says a, as in apple", "words": [{ "en": "apple", "art": "apple" }, ...] }]` (26 letters, 3 or 4 words each)
- `qaida.json`: `[{ "ch": "ا", "name_en": "alif", "say_ur": "الف", "word": { "ur": "انار", "roman": "anaar", "en": "pomegranate", "art": "pomegranate" } }]` (all Urdu alphabet letters in standard qaida order; `art` may be null)
- `world.json`: `[{ "id": "animals", "en": "Animals", "ur": "جانور", "roman": "jaanwar", "color": "#hex", "items": [{ "id": "cow", "en": "cow", "ur": "گائے", "roman": "gaaye", "art": "cow", "sound_en": "moo" }] }]`
- `numbers.json`: `[{ "n": 1, "en": "one", "ur": "ایک", "roman": "aik" }]` (1 to 100)
- `colours.json`, `shapes.json`: `[{ "id": "red", "hex": "#E53935", "en": "red", "ur": "لال", "roman": "laal" }]`; shapes: circle, square, triangle, rectangle, star, heart, oval, diamond
- `habits.json`, `islamic.json`, `stories.json`, `phrases.json` (see the content agent brief)
- `songs.json` and audio under `public/songs/` (see the music agent brief)
