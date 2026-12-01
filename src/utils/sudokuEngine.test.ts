import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCellsFromPuzzle,
  countRemainingEmptyCells,
  createPuzzle,
  formatDuration,
  formatVersion,
  generateSolvedBoard,
  isBoardCompleteAndValid,
  nextVariantVersion,
  validateMove,
} from './sudokuEngine';

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

test('generateSolvedBoard creates a valid complete 9x9 Sudoku grid', () => {
  const rng = createSeededRng(42);
  const solved = generateSolvedBoard(rng);

  assert.equal(solved.length, 9);
  for (let r = 0; r < 9; r++) {
    const rowSet = new Set(solved[r]);
    assert.equal(rowSet.size, 9);
    for (let n = 1; n <= 9; n++) {
      assert.equal(rowSet.has(n), true);
    }
  }

  for (let c = 0; c < 9; c++) {
    const colSet = new Set(solved.map((row) => row[c]));
    assert.equal(colSet.size, 9);
  }

  for (let br = 0; br < 9; br += 3) {
    for (let bc = 0; bc < 9; bc += 3) {
      const boxSet = new Set<number>();
      for (let r = br; r < br + 3; r++) {
        for (let c = bc; c < bc + 3; c++) {
          boxSet.add(solved[r][c]);
        }
      }
      assert.equal(boxSet.size, 9);
    }
  }
});

test('createPuzzle removes exact number of cells for preset and custom difficulties', () => {
  const rng = createSeededRng(101);
  const easy = createPuzzle('facile', undefined, rng);
  const easyCells = buildCellsFromPuzzle(easy);
  assert.equal(countRemainingEmptyCells(easyCells), 32);

  const custom = createPuzzle('personalizzato', 25, rng);
  const customCells = buildCellsFromPuzzle(custom);
  assert.equal(countRemainingEmptyCells(customCells), 25);
  assert.equal(custom.difficultyLabel, 'Personalizzato (25 vuote)');
});

test('validateMove detects valid moves, wrong digits, and peer conflicts', () => {
  const rng = createSeededRng(777);
  const puzzle = createPuzzle('facile', undefined, rng);
  const cells = buildCellsFromPuzzle(puzzle);

  let targetRow = -1;
  let targetCol = -1;
  for (let r = 0; r < 9 && targetRow === -1; r++) {
    for (let c = 0; c < 9; c++) {
      if (!cells[r][c].isClue) {
        targetRow = r;
        targetCol = c;
        break;
      }
    }
  }

  assert.notEqual(targetRow, -1);
  const correctDigit = puzzle.solutionBoard[targetRow][targetCol];
  const wrongDigit = correctDigit === 9 ? 1 : correctDigit + 1;

  const validRes = validateMove(puzzle.solutionBoard, cells, targetRow, targetCol, correctDigit);
  assert.equal(validRes.isCorrect, true);
  assert.equal(validRes.conflicts.length, 0);

  const wrongRes = validateMove(puzzle.solutionBoard, cells, targetRow, targetCol, wrongDigit);
  assert.equal(wrongRes.isCorrect, false);
});

test('isBoardCompleteAndValid passes only when all 81 cells match valid Sudoku rules', () => {
  const rng = createSeededRng(2026);
  const puzzle = createPuzzle('medio', undefined, rng);
  const cells = buildCellsFromPuzzle(puzzle);

  assert.equal(isBoardCompleteAndValid(cells, puzzle.solutionBoard), false);

  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      cells[r][c].value = puzzle.solutionBoard[r][c];
      cells[r][c].status = cells[r][c].isClue ? 'clue' : 'valid';
    }
  }

  assert.equal(isBoardCompleteAndValid(cells, puzzle.solutionBoard), true);

  // Introduce a duplicate by flipping one cell
  const prev = cells[0][0].value;
  cells[0][0].value = prev === 9 ? 1 : prev + 1;
  assert.equal(isBoardCompleteAndValid(cells, puzzle.solutionBoard), false);
});

test('versioning increments cleanly by 0.1 and formats duration properly', () => {
  assert.equal(formatVersion(1), '1.0');
  assert.equal(nextVariantVersion(1.0), 1.1);
  assert.equal(nextVariantVersion(1.1), 1.2);
  assert.equal(nextVariantVersion(1.2), 1.3);
  assert.equal(formatDuration(0), '00:00');
  assert.equal(formatDuration(65), '01:05');
  assert.equal(formatDuration(3605), '60:05');
});
