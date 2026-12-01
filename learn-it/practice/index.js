// Practice problems for every language, shaped like lesson tracks so the lesson page can run them.
import py from "./python.js";
import js from "./javascript.js";
import java from "./java.js";
import web from "./web.js";
import sql from "./sql.js";

export const DIFF = { easy: { name: "Easy", level: "b", xp: 10 }, medium: { name: "Medium", level: "i", xp: 20 }, hard: { name: "Hard", level: "a", xp: 30 } };
const SETS = { python: py, javascript: js, java, web, sql };
const ORDER = ["easy", "medium", "hard"];

// tracks: the real lesson tracks (for name, color, file and runner)
export function buildPractice(tracks) {
  return tracks.map((t) => ({
    id: t.id, name: t.name, color: t.color, badge: t.badge, file: t.file, practice: true,
    lessons: (SETS[t.id] || []).slice().sort((a, b) => ORDER.indexOf(a.diff) - ORDER.indexOf(b.diff))
      .map((p) => ({ ...p, level: DIFF[p.diff].level, learn: p.tags || [] })),
  }));
}
