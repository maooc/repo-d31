import { TableState } from '../types';

const STORAGE_KEY = 'virtual-table-state';

const DEFAULT_STATE: TableState = {
  sortConfig: { key: null, direction: null },
  filterConfig: { status: null, searchKeyword: '' },
  scrollTop: 0,
  scrollLeft: 0,
  selectedRow: null
};

export function saveTableState(state: Partial<TableState>): void {
  try {
    const existingState = loadTableState();
    const newState = { ...existingState, ...state };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newState));
  } catch (e) {
    console.error('Failed to save table state:', e);
  }
}

export function loadTableState(): TableState {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return { ...DEFAULT_STATE, ...parsed };
    }
  } catch (e) {
    console.error('Failed to load table state:', e);
  }
  return DEFAULT_STATE;
}

export function clearTableState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    console.error('Failed to clear table state:', e);
  }
}
