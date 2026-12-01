import type { MouseEvent } from 'react';
import type { SudokuCell } from '../utils/sudokuEngine';

interface SudokuBoardProps {
  cells: SudokuCell[][];
  selectedCell: { row: number; col: number } | null;
  lastAnimatedCell: { row: number; col: number; kind: 'valid' | 'invalid'; tick: number } | null;
  conflictKeys: Set<string>;
  onSelectCell: (row: number, col: number) => void;
  onCellContextMenu: (e: MouseEvent<HTMLButtonElement>, row: number, col: number) => void;
}

export function SudokuBoard({
  cells,
  selectedCell,
  lastAnimatedCell,
  conflictKeys,
  onSelectCell,
  onCellContextMenu,
}: SudokuBoardProps) {
  const selectedValue =
    selectedCell && cells[selectedCell.row]?.[selectedCell.col]?.value
      ? cells[selectedCell.row][selectedCell.col].value
      : 0;

  return (
    <div
      data-testid="sudoku-board"
      role="grid"
      aria-label="Griglia Sudoku 9 per 9"
      className="mx-auto w-full max-w-[468px] overflow-hidden rounded-xl border-2 border-[#14532D] bg-[#14532D] shadow-sm"
    >
      <div className="grid grid-cols-9 bg-white">
        {cells.map((rowArr, r) =>
          rowArr.map((cell, c) => {
            const isSelected = selectedCell?.row === r && selectedCell?.col === c;
            const isSameRowOrCol =
              selectedCell !== null && (selectedCell.row === r || selectedCell.col === c);
            const isSameBox =
              selectedCell !== null &&
              Math.floor(selectedCell.row / 3) === Math.floor(r / 3) &&
              Math.floor(selectedCell.col / 3) === Math.floor(c / 3);
            const isSameDigit = selectedValue !== 0 && cell.value === selectedValue;
            const isConflictPeer = conflictKeys.has(`${r}-${c}`);

            const isAnimated =
              lastAnimatedCell !== null &&
              lastAnimatedCell.row === r &&
              lastAnimatedCell.col === c;

            // Subgrid borders
            const rightBorder =
              c === 2 || c === 5
                ? 'border-r-2 border-r-[#14532D]'
                : c < 8
                  ? 'border-r border-r-[#D1DDD6]'
                  : '';
            const bottomBorder =
              r === 2 || r === 5
                ? 'border-b-2 border-b-[#14532D]'
                : r < 8
                  ? 'border-b border-b-[#D1DDD6]'
                  : '';

            let bgClass = 'bg-white hover:bg-[#F1F6F3]';
            let textClass = 'text-[#111C16]';

            if (cell.status === 'invalid') {
              bgClass = 'bg-[#FEF2F2] hover:bg-[#FEE2E2]';
              textClass = 'text-[#B91C1C] font-bold';
            } else if (isConflictPeer) {
              bgClass = 'bg-[#FFF1F2]';
              textClass = cell.isClue ? 'text-[#9F1239] font-bold' : 'text-[#BE123C] font-semibold';
            } else if (isSelected) {
              bgClass = 'bg-[#DCFCE7]';
              textClass =
                cell.status === 'valid'
                  ? 'text-[#047857] font-bold'
                  : cell.isClue
                    ? 'text-[#14532D] font-bold'
                    : 'text-[#14532D] font-bold';
            } else if (cell.status === 'valid') {
              bgClass = isSameDigit ? 'bg-[#D1FAE5]' : 'bg-[#ECFDF5] hover:bg-[#D1FAE5]';
              textClass = 'text-[#047857] font-bold';
            } else if (isSameDigit) {
              bgClass = 'bg-[#E2EFE7]';
              textClass = cell.isClue ? 'text-[#14532D] font-bold' : 'text-[#14532D] font-semibold';
            } else if (cell.isClue) {
              bgClass = isSameRowOrCol || isSameBox ? 'bg-[#E9F0EC]' : 'bg-[#F3F6F4]';
              textClass = 'text-[#111C16] font-bold';
            } else if (isSameRowOrCol || isSameBox) {
              bgClass = 'bg-[#F4F8F5] hover:bg-[#E9F2EC]';
            }

            const animClass = isAnimated
              ? lastAnimatedCell.kind === 'invalid'
                ? 'animate-cell-shake'
                : 'animate-cell-pop'
              : '';

            const statusText = cell.isClue
              ? 'indizio fisso'
              : cell.status === 'valid'
                ? 'mossa valida'
                : cell.status === 'invalid'
                  ? 'mossa errata'
                  : 'casella vuota';

            return (
              <button
                key={`${r}-${c}-${isAnimated ? lastAnimatedCell.tick : 0}`}
                type="button"
                data-cell={`${r}-${c}`}
                data-status={cell.status}
                onClick={() => onSelectCell(r, c)}
                onContextMenu={(e) => onCellContextMenu(e, r, c)}
                aria-label={`Riga ${r + 1}, Colonna ${c + 1}, ${cell.value !== 0 ? `valore ${cell.value}` : 'vuota'}, ${statusText}`}
                className={`relative flex aspect-square w-full select-none items-center justify-center font-mono text-lg sm:text-xl md:text-[22px] tabular-nums transition-colors duration-150 focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#14532D] ${rightBorder} ${bottomBorder} ${bgClass} ${textClass} ${animClass} ${
                  isSelected ? 'ring-2 ring-inset ring-[#14532D]' : ''
                } ${cell.status === 'invalid' && !isSelected ? 'ring-2 ring-inset ring-[#DC2626]' : ''}`}
              >
                <span>{cell.value !== 0 ? cell.value : ''}</span>

                {cell.status === 'invalid' && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0.5 right-1 text-[10px] leading-none font-bold text-[#DC2626]"
                  >
                    !
                  </span>
                )}

                {cell.status === 'valid' && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0.5 right-1 text-[9px] leading-none font-bold text-[#059669]"
                  >
                    ✓
                  </span>
                )}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
