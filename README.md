# MMM-ArabicLearn

A passive Arabic vocabulary display for MagicMirror². Shows a set of word cards and rotates them automatically — no interaction needed. Comes with 326 built-in words across 14 topics, or load your own word list from a plain text file.

For the full interactive quiz version with iPad remote, see **MMM-InteractiveArabicLearn**.

---

## Features

- Displays n Arabic words at a time, rotating every x minutes or hours
- 326 built-in words across 14 topics
- Load your own word list from a plain text file
- Stratified sampling — cards always show a mix across topics
- Optional Arabic alphabet reference strip (28 letters, all 3 forms, colors)
- Configurable display mode, text sizes, cards per row
- Transliteration shown with configurable probability per card
- Modern color theming for word and alphabet cards

---

## Installation

```bash
cd ~/MagicMirror/modules
git clone https://github.com/YOUR_USERNAME/MMM-ArabicLearn.git
```

---

## Word list

The module comes with a built-in word list in `content.txt`. You can edit it directly or replace it entirely with your own file — see [Custom word list](#custom-word-list) below.

### Built-in topics

Each word belongs to a **topic** — a category label that groups related words together. The module uses topics to ensure the displayed cards always come from a spread of different categories rather than all from the same one. The `themes` config option lets you filter which topics are shown.

| Topic | Words | Examples |
|---|---|---|
| `animals` | 40 | قطة (cat), أسد (lion), زرافة (giraffe)… |
| `colors` | 18 | أحمر (red), ذهبي (golden), تركوازي (turquoise)… |
| `numbers` | 24 | واحد–مئة (1–100), أول (first), نصف (half)… |
| `family` | 20 | أمي، أبي، خال، عمة، زوج… |
| `body` | 20 | رأس، يد، قلب، دماغ… |
| `food` | 30 | تفاحة، تمر، قهوة، بيتزا… |
| `home` | 20 | بيت، مطبخ، سرير، تلفزيون… |
| `nature` | 24 | شمس، بحر، جبل، قوس قزح… |
| `school` | 20 | مدرسة، قلم، حساب، رسم… |
| `transport` | 12 | سيارة، طائرة، قطار، مطار… |
| `time` | 20 | أيام الأسبوع، صباح، غداً… |
| `duas` | 15 | بسم الله، الحمد لله، ماشاء الله… |
| `phrases` | 25 | السلام عليكم، صباح الخير، يلّا… |
| `shia` | 38 | 14 Masoomeen, Usul al-Din, Ashura, Eid al-Ghadir… |

---

## Custom word list

You can supply your own word list instead of (or as well as) the built-in one.

### File format

A plain text file, one word per line, fields separated by `|`:

```
arabic|translit|english|emoji|topic|difficulty
```

| Field | Description |
|---|---|
| `arabic` | Arabic text (with or without diacritics) |
| `translit` | Latin transliteration |
| `english` | English meaning |
| `emoji` | A single emoji |
| `topic` | Category label — any string you choose (e.g. `greetings`, `quran`). Words are grouped by topic so the display shows a mix across categories. Used by the `themes` config option to filter which topics appear. |
| `difficulty` | `1` easy · `2` medium · `3` hard |

Lines starting with `#` are treated as comments and ignored, which is useful for section headings:

```
# Greetings
مَرْحَباً|Marḥaban|Hello|🌟|greetings|1
شُكْراً|Shukran|Thank you|😊|greetings|1

# Food
تُفَّاحَة|tuffāḥa|Apple|🍎|food|1
```

An optional 7th field `draft` marks an entry to be skipped:

```
كَلِمَة|kalima|Word|📝|misc|2|draft
```

### Using a custom file

Set `contentFile` in your config to a path relative to your MagicMirror root:

```js
contentFile: "my-words.txt"           // ~/MagicMirror/my-words.txt
contentFile: "config/arabic.txt"      // ~/MagicMirror/config/arabic.txt
```

Absolute paths also work. The built-in `content.txt` is a good starting point to copy and customise.

---

## Configuration

```js
{
  module: "MMM-ArabicLearn",
  position: "top_right",
  header: "تعلَّم العربية",
  config: {

    // ── Word list ──────────────────────────────────────────────────────
    contentFile: null,
    // null = use the built-in content.txt.
    // Set to a path (relative to the MagicMirror root) to use your own file:
    //   contentFile: "my-words.txt"
    //   contentFile: "config/arabic.txt"

    themes: null,
    // null = show all topics. Or limit to a subset:
    // ["animals","colors","numbers","family","body","food","home",
    //  "nature","school","transport","time","duas","phrases","shia"]
    // When using a custom file, use whatever topic names you defined there.

    wordsCount:  4,         // words shown at a time
    rotateEvery: 2,         // rotate every N units
    rotateUnit:  "hours",   // "minutes" | "hours"

    // ── Display ────────────────────────────────────────────────────────
    displayMode: "both",
    // "both"     — emoji + Arabic + transliteration + English
    // "en-to-ar" — English only (learn direction)
    // "ar-to-en" — Arabic + transliteration only (recall direction)

    showTranslit:   true,   // show transliteration under Arabic
    translitChance: 100,    // % chance translit shows per card (0–100)
    // e.g. 50 = half the cards show translit — gentle challenge

    showEmoji: true,        // show emoji on each card

    // ── Word card colors ────────────────────────────────────────────────
    wordColors:        false,  // colorize each word card with a gradient
    wordColorsOpacity: 70,     // gradient transparency: 0 = solid, 100 = fully transparent
    wordBorder:        true,   // show border on word cards

    // ── Alphabet reference strip ────────────────────────────────────────
    // Shows all 28 Arabic letters above the word cards
    showAlphabet:          false,
    alphabetLetterSize:    "1.1em",   // letter size
    alphabetTranslitSize:  "0.48em",  // transliteration size below each letter
    alphabetRandom:        false,     // randomize letter order each rotation
    alphabetPerRow:        null,      // max letters per row (null = wrap freely)
    //   7  → 4 rows of 7
    //   14 → 2 rows of 14
    //   28 → single row
    alphabetForms:         false,     // show all 3 forms per card (initial/medial/final)
    alphabetColors:        false,     // colorize each letter card with a gradient
    alphabetColorsOpacity: 70,        // gradient transparency: 0 = solid, 100 = fully transparent
    alphabetBorder:        true,      // show border on alphabet cards

    // ── Text sizes ──────────────────────────────────────────────────────
    emojiSize:    "1.8em",   // any valid CSS value (em, px, vw…)
    arabicSize:   "1.3em",
    translitSize: "0.6em",
    englishSize:  "0.7em",

    // ── Layout ─────────────────────────────────────────────────────────
    cardsPerRow: 2,          // word cards per row

    // ── Style ──────────────────────────────────────────────────────────
    accentColor: "#40bfff",

    // ── Progress bar ────────────────────────────────────────────────────
    showProgress: true,      // thin bar + countdown until next rotation
  }
}
```

---

## Display modes

| Mode | Shows |
|---|---|
| `"both"` | 🐱 + قِطَّة + qiṭṭa + Cat |
| `"ar-to-en"` | 🐱 + قِطَّة + qiṭṭa |
| `"en-to-ar"` | 🐱 + Cat |

---

## Alphabet strip

When `showAlphabet: true`, all 28 Arabic letters appear above the word cards, each in its own card.

```
┌────┐ ┌────┐ ┌────┐ ┌────┐
│ بـ │ │ تـ │ │ ثـ │ │ جـ │  …
│ b  │ │ t  │ │ th │ │ j  │
└────┘ └────┘ └────┘ └────┘
```

### Forms mode (`alphabetForms: true`)

Each card shows the isolated form (large) plus all 3 connected forms:

```
┌──────────┐
│    ب     │  ← isolated (large)
│ بـ ـبـ ـب│  ← initial · medial · final
│    b     │  ← transliteration
└──────────┘
```

### Color options

| Option | Effect |
|---|---|
| `alphabetColors: true` | Each letter card gets a diagonal two-color gradient from the palette |
| `alphabetColorsOpacity: 0–100` | Gradient transparency — `0` = solid, `100` = fully transparent. Default `70` |
| `alphabetRandom: true` | Colors are randomized on each rotation; otherwise each letter always gets the same color |
| `alphabetBorder: false` | Hide the border on alphabet cards |
| `wordColors: true` | Each word card gets a diagonal two-color gradient |
| `wordColorsOpacity: 0–100` | Gradient transparency — `0` = solid, `100` = fully transparent. Default `70` |
| `wordBorder: false` | Hide the border on word cards |

---

## License

MIT
