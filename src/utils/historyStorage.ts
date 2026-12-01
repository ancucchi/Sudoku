import type { GameHistoryEntry } from './sudokuEngine';

const STORAGE_KEY = 'suduko_ancucchi_history_v1';

export function loadGameHistory(): GameHistoryEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is GameHistoryEntry =>
        typeof item === 'object' &&
        item !== null &&
        typeof item.id === 'string' &&
        typeof item.playedAtISO === 'string' &&
        typeof item.durationSeconds === 'number' &&
        typeof item.difficultyLabel === 'string'
    );
  } catch {
    return [];
  }
}

export function appendGameHistory(entry: GameHistoryEntry): GameHistoryEntry[] {
  const existing = loadGameHistory();
  const updated = [entry, ...existing].slice(0, 100);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota errors
    }
  }
  return updated;
}

export function clearGameHistory(): GameHistoryEntry[] {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }
  return [];
}

export function formatItalianDateTime(isoString: string): string {
  try {
    const date = new Date(isoString);
    return new Intl.DateTimeFormat('it-IT', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return isoString;
  }
}
