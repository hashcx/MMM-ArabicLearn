/**
 * MMM-ArabicLearn — node_helper.js
 * Picks n random words from the content pool and rotates on a timer.
 */

const NodeHelper = require("node_helper");
const fs         = require("fs");
const path       = require("path");

function loadContent(filePath) {
  const raw = fs.readFileSync(filePath, "utf8");
  const entries = [];
  for (const line of raw.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const parts = trimmed.split("|");
    if (parts.length < 6) continue;
    entries.push({
      arabic:     parts[0],
      translit:   parts[1],
      english:    parts[2],
      emoji:      parts[3],
      theme:      parts[4],
      difficulty: parseInt(parts[5], 10) || 1,
      draft:      parts[6] === "draft",
    });
  }
  return entries;
}

module.exports = NodeHelper.create({

  start () {
    console.log("[MMM-ArabicLearn] Node helper started.");
    this._timer = null;
  },

  socketNotificationReceived (notification, payload) {
    if (notification === "AL_INIT") {
      const mmRoot = path.join(__dirname, "..", "..");
      const contentFile = payload.contentFile
        ? path.resolve(mmRoot, payload.contentFile)
        : path.join(__dirname, "content.txt");
      try {
        this._content = loadContent(contentFile);
        console.log(`[MMM-ArabicLearn] Loaded ${this._content.length} entries from ${contentFile}`);
      } catch (e) {
        console.error(`[MMM-ArabicLearn] Failed to load content from ${contentFile}:`, e.message);
        this._content = [];
      }
      this._config = payload;
      this._rotate();
      clearInterval(this._timer);
      this._timer = setInterval(() => this._rotate(), payload.rotateMs);
    }
  },

  _rotate () {
    const { themes, count } = this._config;
    const content = this._content || [];

    // Group content by theme
    const allThemes = [...new Set(content.map(c => c.theme))];
    const activeThemes = themes
      ? allThemes.filter(t => themes.includes(t))
      : allThemes;

    // Build per-theme pools (exclude drafts)
    const byTheme = {};
    for (const t of activeThemes) {
      const pool = content.filter(c => !c.draft && c.theme === t);
      if (pool.length) byTheme[t] = pool.sort(() => Math.random() - 0.5);
    }

    const themeNames = Object.keys(byTheme);
    if (!themeNames.length) {
      console.warn("[MMM-ArabicLearn] No content available");
      return;
    }

    // Stratified pick: round-robin across themes until we have `count` words
    const words = [];
    const pointers = {};
    themeNames.forEach(t => pointers[t] = 0);
    let i = 0;
    while (words.length < count) {
      const theme = themeNames[i % themeNames.length];
      const ptr   = pointers[theme];
      if (ptr < byTheme[theme].length) {
        words.push(byTheme[theme][ptr]);
        pointers[theme]++;
      }
      i++;
      // Safety: if all themes exhausted, stop
      if (i > count * themeNames.length + themeNames.length) break;
    }

    // Shuffle final list so same-theme words aren't always grouped
    words.sort(() => Math.random() - 0.5);

    console.log("[MMM-ArabicLearn] Words:", words.map(w => `${w.theme}:${w.english}`).join(", "));
    this.sendSocketNotification("AL_WORDS", { words });
  },
});
