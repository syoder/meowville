export interface LevelProgress {
  cleared: boolean;
  bestYarn: number;
  bestTime: number | null;
  clearedWithCats: string[];
}

export interface SaveData {
  lastCatId: string;
  levels: Record<string, LevelProgress>;
}

const STORAGE_KEY = 'meowville2_save_v1';

export function loadSaveData(): SaveData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { lastCatId: 'mochi', levels: {} };
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    return {
      lastCatId: parsed.lastCatId ?? 'mochi',
      levels: parsed.levels ?? {},
    };
  } catch {
    return { lastCatId: 'mochi', levels: {} };
  }
}

export function saveSaveData(data: SaveData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota / private-mode errors
  }
}

export function recordLevelCompletion(
  data: SaveData,
  levelId: string,
  catId: string,
  yarnCollected: number,
  timeSeconds: number
): { isNewBestTime: boolean; isNewBestYarn: boolean } {
  const prev = data.levels[levelId] ?? {
    cleared: false,
    bestYarn: 0,
    bestTime: null,
    clearedWithCats: [],
  };

  const isNewBestTime = prev.bestTime === null || timeSeconds < prev.bestTime;
  const isNewBestYarn = yarnCollected > prev.bestYarn;

  const cats = prev.clearedWithCats.includes(catId)
    ? prev.clearedWithCats
    : [...prev.clearedWithCats, catId];

  data.levels[levelId] = {
    cleared: true,
    bestYarn: Math.max(prev.bestYarn, yarnCollected),
    bestTime: prev.bestTime === null ? timeSeconds : Math.min(prev.bestTime, timeSeconds),
    clearedWithCats: cats,
  };
  saveSaveData(data);

  return { isNewBestTime, isNewBestYarn };
}

export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return mins > 0 ? `${mins}:${secs.toFixed(1).padStart(4, '0')}` : `${secs.toFixed(1)}s`;
}
