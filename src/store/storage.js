import { STORAGE_KEYS } from "../constants";

function safeParse(raw, fallback) {
  try {
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function loadMeetings() {
  try {
    const v = safeParse(localStorage.getItem(STORAGE_KEYS.meetings), []);
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

export function saveMeetings(arr) {
  try {
    localStorage.setItem(STORAGE_KEYS.meetings, JSON.stringify(Array.isArray(arr) ? arr : []));
  } catch {}
}

export function loadTeam() {
  try {
    const v = safeParse(localStorage.getItem(STORAGE_KEYS.team), []);
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

export function saveTeam(arr) {
  try {
    localStorage.setItem(STORAGE_KEYS.team, JSON.stringify(Array.isArray(arr) ? arr : []));
  } catch {}
}

export function loadSettings() {
  try {
    const v = safeParse(localStorage.getItem(STORAGE_KEYS.settings), {});
    return v && typeof v === "object" ? v : {};
  } catch {
    return {};
  }
}

export function saveSettings(obj) {
  try {
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(obj && typeof obj === "object" ? obj : {}));
  } catch {}
}

