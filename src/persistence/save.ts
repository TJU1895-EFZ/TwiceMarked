// 存档/读档：localStorage JSON 序列化，含版本号。
import type { GameState } from '../types';

const SAVE_KEY = 'twice_marked_save_v1';
const SAVE_VERSION = 1;

interface SaveWrapper {
  version: number;
  savedAt: number;
  state: GameState;
}

export function saveGame(state: GameState): void {
  const wrapper: SaveWrapper = {
    version: SAVE_VERSION,
    savedAt: Date.now(),
    state,
  };
  localStorage.setItem(SAVE_KEY, JSON.stringify(wrapper));
}

export function loadGame(): GameState | null {
  const raw = localStorage.getItem(SAVE_KEY);
  if (!raw) return null;
  try {
    const wrapper = JSON.parse(raw) as SaveWrapper;
    if (wrapper.version !== SAVE_VERSION) return null;
    return wrapper.state;
  } catch {
    return null;
  }
}

export function hasSave(): boolean {
  return loadGame() !== null;
}

export function deleteSave(): void {
  localStorage.removeItem(SAVE_KEY);
}