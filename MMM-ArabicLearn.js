/**
 * MMM-ArabicLearn
 * Displays n Arabic words every x hours — passive learning display.
 */

Module.register("MMM-ArabicLearn", {

  defaults: {
    // ── Content ────────────────────────────────────────────────────────────
    contentFile: null,        // path to custom txt file; null = built-in content.txt
    themes:      null,        // null = all themes, or e.g. ["animals","colors"]
    wordsCount:  4,           // how many words to show at a time
    rotateEvery: 2,           // rotate every N units
    rotateUnit:  "hours",     // "minutes" | "hours"
    cardsPerRow: 2,           // how many cards per row (null = auto)

    // ── Display ───────────────────────────────────────────────────────────
    // "both"     — show emoji + Arabic + transliteration + English
    // "en-to-ar" — show English label above Arabic (learning direction)
    // "ar-to-en" — show Arabic label above English (recall direction)
    displayMode:       "both",
    showTranslit:      true,
    translitChance:    100,   // % chance translit shows on each card (0–100)
    showEmoji:         true,

    // ── Alphabet reference strip ──────────────────────────────────────────
    showAlphabet:         false,    // show full Arabic alphabet above the cards
    alphabetLetterSize:   "1.1em",  // letter size
    alphabetTranslitSize: "0.48em", // transliteration size below each letter
    alphabetRandom:       false,    // randomize letter order each rotation
    alphabetPerRow:       null,     // max letters per row (null = wrap freely)
    alphabetForms:        false,    // show all 3 forms (initial ـبـ, medial ـب, final بـ) per card
    alphabetColors:        false,    // colorize each alphabet card with a modern color
    alphabetColorsOpacity: 70,      // gradient transparency: 0 = solid, 100 = fully transparent
    alphabetBorder:        true,    // show border on alphabet cards

    // ── Word card colors ──────────────────────────────────────────────────
    wordColors:           false,    // colorize each word card with a modern color
    wordColorsOpacity:    70,       // gradient transparency: 0 = solid, 100 = fully transparent
    wordBorder:           true,     // show border on word cards

    // ── Text sizes ────────────────────────────────────────────────────────
    emojiSize:    "1.8em",    // emoji
    arabicSize:   "1.3em",    // Arabic script
    translitSize: "0.6em",    // transliteration
    englishSize:  "0.7em",    // English label

    // ── Style ─────────────────────────────────────────────────────────────
    accentColor:    "#40bfff",
    animationSpeed: 1000,

    // ── Progress bar ──────────────────────────────────────────────────────
    showProgress:   true,     // show countdown progress bar until next rotation
  },

  /* ─────────────────────── LIFECYCLE ─────────────────────────────────── */
  start () {
    Log.info("[MMM-ArabicLearn] Starting…");
    this.words       = [];
    this.loaded      = false;
    this._rotateMs   = null;
    this._lastRotate = null;
    this._progressTimer = null;

    setTimeout(() => {
      const unit = this.config.rotateUnit === "minutes" ? 60 * 1000 : 60 * 60 * 1000;
      this._rotateMs = this.config.rotateEvery * unit;
      this.sendSocketNotification("AL_INIT", {
        themes:      this.config.themes,
        count:       this.config.wordsCount,
        rotateMs:    this._rotateMs,
        contentFile: this.config.contentFile || null,
      });
    }, 1000);
  },

  getStyles () { return ["MMM-ArabicLearn.css"]; },

  socketNotificationReceived (notification, payload) {
    if (notification === "AL_WORDS") {
      this.words       = payload.words;
      this.loaded      = true;
      this._lastRotate = Date.now();
      this.updateDom(this.config.animationSpeed);
      this._startProgressTick();
    }
  },

  /* ─────────────────────── DOM ────────────────────────────────────────── */
  getDom () {
    const wrapper = document.createElement("div");
    wrapper.className = "MMM-ArabicLearn";
    wrapper.style.setProperty("--al-accent", this.config.accentColor);

    if (!this.loaded) {
      wrapper.innerHTML = `<div class="al-loading">جاري التحميل…</div>`;
      return wrapper;
    }

    if (this.config.showAlphabet) {
      wrapper.appendChild(this._buildAlphabet());
    }

    const grid = document.createElement("div");
    grid.className = "al-grid";
    const cpr = this.config.cardsPerRow || Math.min(this.words.length, 4);
    grid.style.setProperty("--al-cpr",          cpr);
    grid.style.setProperty("--al-emoji-size",   this.config.emojiSize);
    grid.style.setProperty("--al-arabic-size",  this.config.arabicSize);
    grid.style.setProperty("--al-translit-size",this.config.translitSize);
    grid.style.setProperty("--al-english-size", this.config.englishSize);

    for (let i = 0; i < this.words.length; i++) {
      grid.appendChild(this._buildCard(this.words[i], i));
    }

    wrapper.appendChild(grid);

    if (this.config.showProgress && this._rotateMs) {
      wrapper.appendChild(this._buildProgressBar());
    }

    return wrapper;
  },

  /* ─────────────────────── PROGRESS BAR ──────────────────────────────── */
  _buildProgressBar () {
    const container = document.createElement("div");
    container.className = "al-progress-container";

    const track = document.createElement("div");
    track.className = "al-progress-track";

    const bar = document.createElement("div");
    bar.className = "al-progress-bar";
    bar.id = `al-progress-${this.identifier}`;

    const elapsed  = Date.now() - (this._lastRotate || Date.now());
    const pct      = Math.min(100, (elapsed / this._rotateMs) * 100);
    bar.style.width = `${pct}%`;

    track.appendChild(bar);
    container.appendChild(track);

    const label = document.createElement("div");
    label.className = "al-progress-label";
    label.id = `al-progress-label-${this.identifier}`;
    label.textContent = this._formatTimeLeft(this._rotateMs - elapsed);
    container.appendChild(label);

    return container;
  },

  _startProgressTick () {
    if (!this.config.showProgress || !this._rotateMs) return;

    clearInterval(this._progressTimer);
    this._progressTimer = setInterval(() => {
      const bar   = document.getElementById(`al-progress-${this.identifier}`);
      const label = document.getElementById(`al-progress-label-${this.identifier}`);
      if (!bar || !label) return;

      const elapsed  = Date.now() - (this._lastRotate || Date.now());
      const pct      = Math.min(100, (elapsed / this._rotateMs) * 100);
      bar.style.width = `${pct}%`;
      label.textContent = this._formatTimeLeft(Math.max(0, this._rotateMs - elapsed));
    }, 10000); // update every 10 seconds
  },

  _formatTimeLeft (ms) {
    if (ms <= 0) return "جاري التحديث…";
    const totalSec = Math.round(ms / 1000);
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    if (h > 0) return `${h}h ${m}m`;
    if (m > 0) return `${m}m`;
    return "<1m";
  },

  /* ─────────────────────── COLOR PALETTE ─────────────────────────────── */
  _modernColors () {
    return [
      "#ef5350","#ec407a","#ab47bc","#7e57c2","#5c6bc0",
      "#42a5f5","#26c6da","#26a69a","#66bb6a","#d4e157",
      "#ffca28","#ffa726","#ff7043","#8d6e63","#78909c",
      "#f06292","#4dd0e1","#81c784","#ffb74d","#ba68c8",
    ];
  },

  _pickColor (idx) {
    const palette = this._modernColors();
    return palette[idx % palette.length];
  },

  _randomColor () {
    const palette = this._modernColors();
    return palette[Math.floor(Math.random() * palette.length)];
  },

  _hexToRgba (hex, alpha) {
    const r = parseInt(hex.slice(1,3), 16);
    const g = parseInt(hex.slice(3,5), 16);
    const b = parseInt(hex.slice(5,7), 16);
    if (isNaN(r)) return null;
    return `rgba(${r},${g},${b},${alpha})`;
  },

  _gradient (colorA, colorB, opacity = 70, angle = 135) {
    const peak = (100 - opacity) / 100;
    const fade = peak * 0.27;
    const a = this._hexToRgba(colorA, peak);
    const b = this._hexToRgba(colorB, fade);
    if (!a || !b) return null;
    return `linear-gradient(${angle}deg, ${a}, ${b})`;
  },

  /* ─────────────────────── ALPHABET ──────────────────────────────────── */
  _buildAlphabet () {
    // All 28 letters with isolated, initial (beginning), medial (middle), final (end) forms
    const LETTERS = [
      { t:"ʾa", iso:"أ",  ini:"أ",  med:"ـأ", fin:"ـأ" },
      { t:"b",  iso:"ب",  ini:"بـ", med:"ـبـ",fin:"ـب" },
      { t:"t",  iso:"ت",  ini:"تـ", med:"ـتـ",fin:"ـت" },
      { t:"th", iso:"ث",  ini:"ثـ", med:"ـثـ",fin:"ـث" },
      { t:"j",  iso:"ج",  ini:"جـ", med:"ـجـ",fin:"ـج" },
      { t:"ḥ",  iso:"ح",  ini:"حـ", med:"ـحـ",fin:"ـح" },
      { t:"kh", iso:"خ",  ini:"خـ", med:"ـخـ",fin:"ـخ" },
      { t:"d",  iso:"د",  ini:"د",  med:"ـد", fin:"ـد" },
      { t:"dh", iso:"ذ",  ini:"ذ",  med:"ـذ", fin:"ـذ" },
      { t:"r",  iso:"ر",  ini:"ر",  med:"ـر", fin:"ـر" },
      { t:"z",  iso:"ز",  ini:"ز",  med:"ـز", fin:"ـز" },
      { t:"s",  iso:"س",  ini:"سـ", med:"ـسـ",fin:"ـس" },
      { t:"sh", iso:"ش",  ini:"شـ", med:"ـشـ",fin:"ـش" },
      { t:"ṣ",  iso:"ص",  ini:"صـ", med:"ـصـ",fin:"ـص" },
      { t:"ḍ",  iso:"ض",  ini:"ضـ", med:"ـضـ",fin:"ـض" },
      { t:"ṭ",  iso:"ط",  ini:"طـ", med:"ـطـ",fin:"ـط" },
      { t:"ẓ",  iso:"ظ",  ini:"ظـ", med:"ـظـ",fin:"ـظ" },
      { t:"ʿ",  iso:"ع",  ini:"عـ", med:"ـعـ",fin:"ـع" },
      { t:"gh", iso:"غ",  ini:"غـ", med:"ـغـ",fin:"ـغ" },
      { t:"f",  iso:"ف",  ini:"فـ", med:"ـفـ",fin:"ـف" },
      { t:"q",  iso:"ق",  ini:"قـ", med:"ـقـ",fin:"ـق" },
      { t:"k",  iso:"ك",  ini:"كـ", med:"ـكـ",fin:"ـك" },
      { t:"l",  iso:"ل",  ini:"لـ", med:"ـلـ",fin:"ـل" },
      { t:"m",  iso:"م",  ini:"مـ", med:"ـمـ",fin:"ـم" },
      { t:"n",  iso:"ن",  ini:"نـ", med:"ـنـ",fin:"ـن" },
      { t:"h",  iso:"ه",  ini:"هـ", med:"ـهـ",fin:"ـه" },
      { t:"w",  iso:"و",  ini:"و",  med:"ـو", fin:"ـو" },
      { t:"y",  iso:"ي",  ini:"يـ", med:"ـيـ",fin:"ـي" },
    ];

    const wrap = document.createElement("div");
    wrap.className = "al-alphabet";
    wrap.style.setProperty("--al-alpha-letter",  this.config.alphabetLetterSize);
    wrap.style.setProperty("--al-alpha-translit", this.config.alphabetTranslitSize);
    if (this.config.alphabetPerRow) {
      wrap.style.setProperty("--al-alpha-per-row", this.config.alphabetPerRow);
      wrap.classList.add("al-alphabet-grid");
    }

    const letters = this.config.alphabetRandom
      ? [...LETTERS].sort(() => Math.random() - 0.5)
      : LETTERS;

    letters.forEach((entry, idx) => {
      const card = document.createElement("div");
      card.className = "al-alpha-card";

      // Apply color
      if (this.config.alphabetColors) {
        const colorA = this.config.alphabetRandom ? this._randomColor() : this._pickColor(idx);
        const colorB = this.config.alphabetRandom ? this._randomColor() : this._pickColor(idx + 1);
        card.style.background  = this._gradient(colorA, colorB, this.config.alphabetColorsOpacity) || this._hexToRgba(colorA, 0.18);
        card.style.borderColor = this._hexToRgba(colorA, 0.5);
        card.style.setProperty("--al-alpha-accent", colorA);
      }

      if (!this.config.alphabetBorder) card.style.border = "none";

      if (this.config.alphabetForms) {
        // Show isolated form large, then 3 forms below
        card.classList.add("al-alpha-card-forms");
        card.innerHTML = `
          <span class="al-alpha-letter">${entry.iso}</span>
          <div class="al-alpha-forms">
            <span class="al-alpha-form" title="initial">${entry.ini}</span>
            <span class="al-alpha-form" title="medial">${entry.med}</span>
            <span class="al-alpha-form" title="final">${entry.fin}</span>
          </div>
          <span class="al-alpha-translit">${entry.t}</span>
        `;
      } else {
        card.innerHTML = `
          <span class="al-alpha-letter">${entry.ini}</span>
          <span class="al-alpha-translit">${entry.t}</span>
        `;
      }

      wrap.appendChild(card);
    });

    return wrap;
  },

  _buildCard (word, idx) {
    const card = document.createElement("div");
    card.className = "al-card";
    const mode = this.config.displayMode;

    // Apply word color if enabled
    if (this.config.wordColors) {
      const colorA = this._pickColor(idx);
      const colorB = this._pickColor(idx + 1);
      card.style.background  = this._gradient(colorA, colorB, this.config.wordColorsOpacity) || this._hexToRgba(colorA, 0.18);
      card.style.borderColor = this._hexToRgba(colorA, 0.5);
      card.style.setProperty("--al-word-accent", colorA);
    }

    if (!this.config.wordBorder) card.style.border = "none";

    if (this.config.showEmoji) {
      const emoji = document.createElement("div");
      emoji.className = "al-emoji";
      emoji.textContent = word.emoji;
      card.appendChild(emoji);
    }

    if (mode === "both" || mode === "ar-to-en") {
      const arabic = document.createElement("div");
      arabic.className = "al-arabic";
      arabic.textContent = word.arabic;
      card.appendChild(arabic);

      // Show translit based on probability
      const showTranslit = this.config.showTranslit &&
        (this.config.translitChance >= 100 || Math.random() * 100 < this.config.translitChance);
      if (showTranslit) {
        const translit = document.createElement("div");
        translit.className = "al-translit";
        translit.textContent = word.translit;
        card.appendChild(translit);
      }
    }

    if (mode === "both" || mode === "en-to-ar") {
      const eng = document.createElement("div");
      eng.className = mode === "both" ? "al-english" : "al-arabic-alt";
      if (this.config.wordColors) eng.style.color = "var(--al-word-accent, var(--al-accent))";
      eng.textContent = word.english;
      card.appendChild(eng);
    }

    return card;
  },
});
