import sudokuConfig from '../config/sudokuConfig.json';

export type DifficultyId = 'facile' | 'medio' | 'difficile' | 'esperto' | 'personalizzato';

export type CellStatus = 'clue' | 'empty' | 'valid' | 'invalid';

export type BoardGrid = number[][];

export interface SudokuCell {
  row: number;
  col: number;
  value: number; // 0 = empty, 1-9 = filled
  isClue: boolean;
  status: CellStatus;
}

export interface SudokuPuzzle {
  initialBoard: BoardGrid;
  solutionBoard: BoardGrid;
  difficultyId: DifficultyId;
  difficultyLabel: string;
  emptyCells: number;
}

export interface MoveValidationResult {
  isCorrect: boolean;
  conflicts: Array<[number, number]>;
}

export interface GameHistoryEntry {
  id: string;
  playedAtISO: string;
  durationSeconds: number;
  difficultyId: DifficultyId;
  difficultyLabel: string;
  mistakes: number;
}

function shuffleArray<T>(items: T[], rng: () => number = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function createEmptyGrid(): BoardGrid {
  return Array.from({ length: 9 }, () => Array(9).fill(0));
}

export function cloneGrid(grid: BoardGrid): BoardGrid {
  return grid.map((row) => [...row]);
}

export function isPlacementSafe(grid: BoardGrid, row: number, col: number, num: number): boolean {
  for (let i = 0; i < 9; i++) {
    if (grid[row][i] === num || grid[i][col] === num) {
      return false;
    }
  }
  const boxRow = Math.floor(row / 3) * 3;
  const boxCol = Math.floor(col / 3) * 3;
  for (let r = boxRow; r < boxRow + 3; r++) {
    for (let c = boxCol; c < boxCol + 3; c++) {
      if (grid[r][c] === num) {
        return false;
      }
    }
  }
  return true;
}

export function generateSolvedBoard(rng: () => number = Math.random): BoardGrid {
  const grid = createEmptyGrid();

  const fillCell = (index: number): boolean => {
    if (index === 81) return true;
    const row = Math.floor(index / 9);
    const col = index % 9;
    const candidates = shuffleArray([1, 2, 3, 4, 5, 6, 7, 8, 9], rng);

    for (const num of candidates) {
      if (isPlacementSafe(grid, row, col, num)) {
        grid[row][col] = num;
        if (fillCell(index + 1)) {
          return true;
        }
        grid[row][col] = 0;
      }
    }
    return false;
  };

  fillCell(0);
  return grid;
}

export function getDifficultyMeta(
  difficultyId: DifficultyId,
  customEmptyCells?: number
): { label: string; emptyCells: number } {
  if (difficultyId === 'personalizzato') {
    const min = sudokuConfig.customRange.minEmptyCells;
    const max = sudokuConfig.customRange.maxEmptyCells;
    const fallback = sudokuConfig.customRange.defaultEmptyCells;
    const raw = typeof customEmptyCells === 'number' ? customEmptyCells : fallback;
    const clamped = Math.max(min, Math.min(max, Math.round(raw)));
    return {
      label: `Personalizzato (${clamped} vuote)`,
      emptyCells: clamped,
    };
  }

  const preset = sudokuConfig.difficulties.find((d) => d.id === difficultyId);
  if (preset) {
    return {
      label: preset.label,
      emptyCells: preset.emptyCells,
    };
  }

  return {
    label: 'Medio',
    emptyCells: 44,
  };
}

export function createPuzzle(
  difficultyId: DifficultyId,
  customEmptyCells?: number,
  rng: () => number = Math.random
): SudokuPuzzle {
  const solutionBoard = generateSolvedBoard(rng);
  const initialBoard = cloneGrid(solutionBoard);
  const { label, emptyCells } = getDifficultyMeta(difficultyId, customEmptyCells);

  const positions = shuffleArray(
    Array.from({ length: 81 }, (_, idx) => [Math.floor(idx / 9), idx % 9] as [number, number]),
    rng
  );

  for (let i = 0; i < emptyCells; i++) {
    const [r, c] = positions[i];
    initialBoard[r][c] = 0;
  }

  return {
    initialBoard,
    solutionBoard,
    difficultyId,
    difficultyLabel: label,
    emptyCells,
  };
}

export function buildCellsFromPuzzle(puzzle: SudokuPuzzle): SudokuCell[][] {
  return puzzle.initialBoard.map((rowArr, row) =>
    rowArr.map((val, col) => ({
      row,
      col,
      value: val,
      isClue: val !== 0,
      status: val !== 0 ? 'clue' : 'empty',
    }))
  );
}

export function findPeerConflicts(
  cells: SudokuCell[][],
  row: number,
  col: number,
  value: number
): Array<[number, number]> {
  if (value < 1 || value > 9) return [];
  const conflicts: Array<[number, number]> = [];
  const seen = new Set<string>();

  const addConflict = (r: number, c: number) => {
    if (r === row && c === col) return;
    const key = `${r}-${c}`;
    if (!seen.has(key) && cells[r][c].value === value) {
      seen.add(key);
      conflicts.push([r, c]);
    }
  };

  for (let i = 0; i < 9; i++) {
    addConflict(row, i);
    addConflict(i, col);
  }

  const boxRow = Math.floor(row / 3) * 3;
  const boxCol = Math.floor(col / 3) * 3;
  for (let r = boxRow; r < boxRow + 3; r++) {
    for (let c = boxCol; c < boxCol + 3; c++) {
      addConflict(r, c);
    }
  }

  return conflicts;
}

export function validateMove(
  solutionBoard: BoardGrid,
  cells: SudokuCell[][],
  row: number,
  col: number,
  value: number
): MoveValidationResult {
  if (value < 1 || value > 9) {
    return { isCorrect: false, conflicts: [] };
  }
  const conflicts = findPeerConflicts(cells, row, col, value);
  const isCorrect = solutionBoard[row][col] === value && conflicts.length === 0;
  return {
    isCorrect,
    conflicts,
  };
}

export function isBoardCompleteAndValid(
  cells: SudokuCell[][],
  solutionBoard?: BoardGrid
): boolean {
  if (cells.length !== 9) return false;

  for (let r = 0; r < 9; r++) {
    const rowSet = new Set<number>();
    const colSet = new Set<number>();
    for (let c = 0; c < 9; c++) {
      const val = cells[r][c].value;
      if (val < 1 || val > 9) return false;
      if (solutionBoard && val !== solutionBoard[r][c]) return false;
      if (rowSet.has(val)) return false;
      rowSet.add(val);

      const colVal = cells[c][r].value;
      if (colVal < 1 || colVal > 9 || colSet.has(colVal)) return false;
      colSet.add(colVal);
    }
  }

  for (let br = 0; br < 9; br += 3) {
    for (let bc = 0; bc < 9; bc += 3) {
      const boxSet = new Set<number>();
      for (let r = br; r < br + 3; r++) {
        for (let c = bc; c < bc + 3; c++) {
          const val = cells[r][c].value;
          if (boxSet.has(val)) return false;
          boxSet.add(val);
        }
      }
    }
  }

  return true;
}

export function countRemainingEmptyCells(cells: SudokuCell[][]): number {
  let count = 0;
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (cells[r][c].value === 0 || cells[r][c].status === 'invalid') {
        count++;
      }
    }
  }
  return count;
}

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatVersion(versionNumber: number): string {
  return versionNumber.toFixed(1);
}

export function nextVariantVersion(currentVersion: number, step = 0.1): number {
  return Math.round((currentVersion + step) * 10) / 10;
}
