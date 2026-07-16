const LAST_SPIN_KEY = 'bw_daily_spin_last';
const STREAK_KEY = 'bw_daily_spin_streak';
const HISTORY_KEY = 'bw_daily_spin_history';
const BONUS_KEY = 'bw_bonus_credits';

function todayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function yesterdayKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function getLastSpinDate() {
  return localStorage.getItem(LAST_SPIN_KEY);
}

export function canSpinToday() {
  return getLastSpinDate() !== todayKey();
}

export function getStreak() {
  const n = readJson(STREAK_KEY, 0);
  return typeof n === 'number' ? n : 0;
}

export function getBonusCredits() {
  const n = readJson(BONUS_KEY, 0);
  return typeof n === 'number' ? n : 0;
}

export function getSpinHistory() {
  const list = readJson(HISTORY_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function recordSpin(prize) {
  const today = todayKey();
  const last = getLastSpinDate();
  let streak = getStreak();

  if (last === yesterdayKey()) {
    streak += 1;
  } else if (last !== today) {
    streak = 1;
  }

  const bonus = getBonusCredits() + prize;
  const entry = { prize, streak, date: today, ts: Date.now() };

  localStorage.setItem(LAST_SPIN_KEY, today);
  localStorage.setItem(STREAK_KEY, JSON.stringify(streak));
  localStorage.setItem(BONUS_KEY, JSON.stringify(bonus));

  const history = getSpinHistory();
  history.unshift(entry);
  if (history.length > 30) history.length = 30;
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));

  return { streak, bonus, entry };
}

export function msUntilNextSpin() {
  const now = new Date();
  const next = new Date(now);
  next.setHours(24, 0, 0, 0);
  return Math.max(0, next.getTime() - now.getTime());
}

export function formatCountdown(ms) {
  const totalSec = Math.ceil(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}
