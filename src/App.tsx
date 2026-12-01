import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  History,
  RotateCcw,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import sudokuConfig from './config/sudokuConfig.json';
import { Footer } from './components/Footer';
import { HistoryModal } from './components/HistoryModal';
import { NumberPopup3x3 } from './components/NumberPopup3x3';
import { SudokuBoard } from './components/SudokuBoard';
import { VictoryModal } from './components/VictoryModal';
import {
  appendGameHistory,
  clearGameHistory,
  loadGameHistory,
} from './utils/historyStorage';
import {
  playInvalidMoveSound,
  playValidMoveSound,
  playVictorySound,
} from './utils/soundFx';
import {
  buildCellsFromPuzzle,
  countRemainingEmptyCells,
  createPuzzle,
  formatDuration,
  formatVersion,
  isBoardCompleteAndValid,
  validateMove,
  type DifficultyId,
  type GameHistoryEntry,
  type SudokuCell,
  type SudokuPuzzle,
} from './utils/sudokuEngine';

interface PopupState {
  row: number;
  col: number;
  x: number;
  y: number;
}

interface MoveFeedback {
  kind: 'valid' | 'invalid' | 'neutral';
  message: string;
}

export default function App() {
  const versionText = formatVersion(sudokuConfig.version);

  const [difficultyId, setDifficultyId] = useState<DifficultyId>('medio');
  const [customEmptyCells, setCustomEmptyCells] = useState<number>(
    sudokuConfig.customRange.defaultEmptyCells
  );
  const [showCustomPanel, setShowCustomPanel] = useState<boolean>(false);

  const [puzzle, setPuzzle] = useState<SudokuPuzzle>(() => createPuzzle('medio'));
  const [cells, setCells] = useState<SudokuCell[][]>(() => buildCellsFromPuzzle(puzzle));
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null);
  const [popup, setPopup] = useState<PopupState | null>(null);

  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [mistakes, setMistakes] = useState<number>(0);
  const [isVictory, setIsVictory] = useState<boolean>(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false);
  const [historyEntries, setHistoryEntries] = useState<GameHistoryEntry[]>(() =>
    loadGameHistory()
  );
  const [isMuted, setIsMuted] = useState<boolean>(false);

  const [conflictKeys, setConflictKeys] = useState<Set<string>>(() => new Set());
  const [lastAnimatedCell, setLastAnimatedCell] = useState<{
    row: number;
    col: number;
    kind: 'valid' | 'invalid';
    tick: number;
  } | null>(null);
  const [feedback, setFeedback] = useState<MoveFeedback>({
    kind: 'neutral',
    message: 'Tasto destro su una casella vuota per aprire il tastierino 3×3',
  });

  const animTickRef = useRef(0);

  // Keep document.body.dataset.state synced with game state
  useEffect(() => {
    document.body.dataset.state = isVictory ? 'gameover' : 'playing';
  }, [isVictory]);

  // Game timer (pauses on victory or open history modal)
  useEffect(() => {
    if (isVictory || isHistoryOpen) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isVictory, isHistoryOpen]);

  const remainingCells = useMemo(() => countRemainingEmptyCells(cells), [cells]);

  const startNewGame = useCallback(
    (nextDifficulty: DifficultyId, customCount?: number) => {
      const nextPuzzle = createPuzzle(nextDifficulty, customCount);
      setDifficultyId(nextDifficulty);
      setPuzzle(nextPuzzle);
      setCells(buildCellsFromPuzzle(nextPuzzle));
      setSelectedCell(null);
      setPopup(null);
      setElapsedSeconds(0);
      setMistakes(0);
      setIsVictory(false);
      setConflictKeys(new Set());
      setLastAnimatedCell(null);
      setFeedback({
        kind: 'neutral',
        message: `Nuova sfida avviata — ${nextPuzzle.difficultyLabel}`,
      });
    },
    []
  );

  const handleResetCurrentGame = useCallback(() => {
    setCells(buildCellsFromPuzzle(puzzle));
    setSelectedCell(null);
    setPopup(null);
    setElapsedSeconds(0);
    setMistakes(0);
    setIsVictory(false);
    setConflictKeys(new Set());
    setLastAnimatedCell(null);
    setFeedback({
      kind: 'neutral',
      message: 'Partita resettata allo stato iniziale',
    });
  }, [puzzle]);

  const applyDigitToCell = useCallback(
    (row: number, col: number, digit: number) => {
      if (isVictory) return;
      const target = cells[row]?.[col];
      if (!target || target.isClue) return;

      if (digit === 0) {
        const nextCells = cells.map((rArr, rIdx) =>
          rIdx === row
            ? rArr.map((cell, cIdx) =>
                cIdx === col ? { ...cell, value: 0, status: 'empty' as const } : cell
              )
            : rArr
        );
        setCells(nextCells);
        setConflictKeys(new Set());
        setFeedback({
          kind: 'neutral',
          message: `Casella R${row + 1} · C${col + 1} svuotata`,
        });
        return;
      }

      const validation = validateMove(puzzle.solutionBoard, cells, row, col, digit);
      animTickRef.current += 1;

      const nextStatus = validation.isCorrect ? ('valid' as const) : ('invalid' as const);
      const nextCells = cells.map((rArr, rIdx) =>
        rIdx === row
          ? rArr.map((cell, cIdx) =>
              cIdx === col ? { ...cell, value: digit, status: nextStatus } : cell
            )
          : rArr
      );

      setCells(nextCells);
      setLastAnimatedCell({
        row,
        col,
        kind: nextStatus,
        tick: animTickRef.current,
      });

      if (validation.isCorrect) {
        setConflictKeys(new Set());
        playValidMoveSound(isMuted);

        if (isBoardCompleteAndValid(nextCells, puzzle.solutionBoard)) {
          setIsVictory(true);
          setPopup(null);
          playVictorySound(isMuted);
          const entry: GameHistoryEntry = {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            playedAtISO: new Date().toISOString(),
            durationSeconds: elapsedSeconds,
            difficultyId: puzzle.difficultyId,
            difficultyLabel: puzzle.difficultyLabel,
            mistakes,
          };
          setHistoryEntries(appendGameHistory(entry));
          setFeedback({
            kind: 'valid',
            message: 'Griglia completata e verificata con successo!',
          });
        } else {
          setFeedback({
            kind: 'valid',
            message: `Mossa valida: ${digit} inserito in R${row + 1} · C${col + 1}`,
          });
        }
      } else {
        setMistakes((prev) => prev + 1);
        setConflictKeys(new Set(validation.conflicts.map(([r, c]) => `${r}-${c}`)));
        playInvalidMoveSound(isMuted);
        setFeedback({
          kind: 'invalid',
          message:
            validation.conflicts.length > 0
              ? `Mossa errata in R${row + 1} · C${col + 1}: il numero ${digit} è già presente`
              : `Mossa errata in R${row + 1} · C${col + 1}: il numero ${digit} non è corretto`,
        });
      }
    },
    [cells, elapsedSeconds, isMuted, isVictory, mistakes, puzzle]
  );

  // Keyboard navigation & digit entry when a cell is selected and popup is closed
  useEffect(() => {
    if (popup || isVictory || isHistoryOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!selectedCell) return;
      const { row, col } = selectedCell;

      if (e.key >= '1' && e.key <= '9') {
        e.preventDefault();
        applyDigitToCell(row, col, Number(e.key));
      } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        e.preventDefault();
        applyDigitToCell(row, col, 0);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedCell({ row: (row + 8) % 9, col });
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedCell({ row: (row + 1) % 9, col });
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setSelectedCell({ row, col: (col + 8) % 9 });
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setSelectedCell({ row, col: (col + 1) % 9 });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [applyDigitToCell, isHistoryOpen, isVictory, popup, selectedCell]);

  const handleCellSelect = (row: number, col: number) => {
    setSelectedCell({ row, col });
    setPopup(null);
  };

  const handleCellContextMenu = (
    e: MouseEvent<HTMLButtonElement>,
    row: number,
    col: number
  ) => {
    e.preventDefault();
    setSelectedCell({ row, col });
    const target = cells[row]?.[col];
    if (!target || target.isClue || isVictory) {
      setPopup(null);
      return;
    }
    setPopup({
      row,
      col,
      x: e.clientX,
      y: e.clientY,
    });
  };

  const handleSelectDifficulty = (nextId: DifficultyId) => {
    if (nextId === 'personalizzato') {
      setDifficultyId('personalizzato');
      setShowCustomPanel(true);
      return;
    }
    setShowCustomPanel(false);
    startNewGame(nextId);
  };

  const handleClearHistory = () => {
    setHistoryEntries(clearGameHistory());
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F9F7] text-[#111C16]">
      {/* Upper-right corner controls during active game */}
      <div className="fixed top-4 right-4 z-30 flex items-center gap-2 sm:top-5 sm:right-6">
        <button
          type="button"
          onClick={() => setIsMuted((prev) => !prev)}
          aria-label={isMuted ? 'Attiva suoni' : 'Disattiva suoni'}
          title={isMuted ? 'Attiva suoni' : 'Disattiva suoni'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#D1DDD6] bg-white text-[#14532D] shadow-xs transition-colors hover:bg-[#EDF3EF] focus-visible:outline-2 focus-visible:outline-[#14532D]"
        >
          {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={handleResetCurrentGame}
          data-testid="reset-button"
          aria-label="Resetta partita"
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#14532D]/25 bg-white px-4 text-sm font-semibold text-[#14532D] shadow-xs transition-colors hover:bg-[#14532D] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D] whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Resetta</span>
        </button>
      </div>

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center px-4 pt-14 pb-5 sm:px-6 sm:pt-6">
        {/* Centered Title in Dark Green */}
        <header className="w-full text-center">
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#14532D] sm:text-4xl [text-wrap:balance]">
            {sudokuConfig.title} versione {versionText}
          </h1>

          {/* Description from separate JSON configuration file */}
          <p
            data-testid="game-description"
            className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-[#3B5245]"
          >
            {sudokuConfig.description}
          </p>
        </header>

        {/* Difficulty selection & History button */}
        <section
          aria-label="Selezione difficoltà e cronologia"
          className="mt-4 flex w-full max-w-[660px] flex-col items-center gap-2.5"
        >
          <div className="flex flex-wrap items-center justify-center gap-2">
            <div
              role="group"
              aria-label="Livelli di difficoltà"
              className="flex flex-wrap items-center justify-center gap-1 rounded-xl border border-[#D1DDD6] bg-white p-1"
            >
              {sudokuConfig.difficulties.map((preset) => {
                const isActive = difficultyId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectDifficulty(preset.id as DifficultyId)}
                    title={preset.summary}
                    aria-pressed={isActive}
                    className={`rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#14532D] ${
                      isActive
                        ? 'bg-[#14532D] text-white shadow-xs'
                        : 'text-[#3B5245] hover:bg-[#EEF3F0] hover:text-[#14532D]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => handleSelectDifficulty('personalizzato')}
                aria-pressed={difficultyId === 'personalizzato'}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#14532D] ${
                  difficultyId === 'personalizzato'
                    ? 'bg-[#14532D] text-white shadow-xs'
                    : 'text-[#3B5245] hover:bg-[#EEF3F0] hover:text-[#14532D]'
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Personalizzato</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setIsHistoryOpen(true)}
              data-testid="history-button"
              className="inline-flex h-[42px] items-center gap-2 rounded-xl border border-[#D1DDD6] bg-white px-4 text-xs sm:text-sm font-semibold text-[#14532D] transition-colors hover:border-[#14532D]/40 hover:bg-[#EDF3EF] focus-visible:outline-2 focus-visible:outline-[#14532D] whitespace-nowrap shrink-0"
            >
              <History className="h-4 w-4" aria-hidden="true" />
              <span>
                Cronologia{historyEntries.length > 0 ? ` (${historyEntries.length})` : ''}
              </span>
            </button>
          </div>

          {/* Custom Difficulty Controls */}
          {showCustomPanel && (
            <div
              data-testid="custom-difficulty-panel"
              className="flex w-full max-w-[468px] flex-col gap-3 rounded-xl border border-[#D1DDD6] bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex flex-1 flex-col gap-1">
                <label
                  htmlFor="custom-empty-slider"
                  className="text-xs font-semibold text-[#14532D]"
                >
                  Caselle vuote:{' '}
                  <span className="font-mono tabular-nums">{customEmptyCells}</span>{' '}
                  <span className="font-normal text-[#587062]">
                    ({81 - customEmptyCells} indizi)
                  </span>
                </label>
                <input
                  id="custom-empty-slider"
                  type="range"
                  min={sudokuConfig.customRange.minEmptyCells}
                  max={sudokuConfig.customRange.maxEmptyCells}
                  value={customEmptyCells}
                  onChange={(e) => setCustomEmptyCells(Number(e.target.value))}
                  className="h-2 w-full cursor-pointer accent-[#14532D]"
                />
              </div>
              <button
                type="button"
                onClick={() => startNewGame('personalizzato', customEmptyCells)}
                className="rounded-lg bg-[#14532D] px-4 py-2 text-xs sm:text-sm font-semibold text-white transition-colors hover:bg-[#0F4223] focus-visible:outline-2 focus-visible:outline-[#14532D] whitespace-nowrap shrink-0"
              >
                Genera Griglia
              </button>
            </div>
          )}
        </section>

        {/* Game Status Bar (Timer, Difficulty, Mistakes, Remaining) */}
        <section
          aria-label="Stato della partita"
          className="mt-3.5 w-full max-w-[468px]"
        >
          <div className="flex items-center justify-between gap-2 px-0.5 text-xs sm:text-sm text-[#3B5245]">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="font-semibold text-[#14532D]">{puzzle.difficultyLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                Rimanenti: <strong className="text-[#111C16]">{remainingCells}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                Errori: <strong className={mistakes > 0 ? 'text-[#B91C1C]' : 'text-[#111C16]'}>{mistakes}</strong>
              </span>
            </div>

            <div className="inline-flex shrink-0 items-center gap-1.5 font-mono text-sm font-semibold tabular-nums text-[#14532D]">
              <Clock className="h-4 w-4" aria-hidden="true" />
              <span data-testid="game-timer">{formatDuration(elapsedSeconds)}</span>
            </div>
          </div>

          {/* Dynamic Immediate Move Feedback Banner */}
          <div
            role="status"
            aria-live="polite"
            data-testid="move-feedback"
            data-feedback-kind={feedback.kind}
            className={`mt-2 flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors duration-150 ${
              feedback.kind === 'valid'
                ? 'border-[#059669]/30 bg-[#ECFDF5] text-[#065F46]'
                : feedback.kind === 'invalid'
                  ? 'border-[#DC2626]/30 bg-[#FEF2F2] text-[#991B1B]'
                  : 'border-[#D1DDD6] bg-white text-[#3B5245]'
            }`}
          >
            {feedback.kind === 'valid' && (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#059669]" aria-hidden="true" />
            )}
            {feedback.kind === 'invalid' && (
              <AlertCircle className="h-4 w-4 shrink-0 text-[#DC2626]" aria-hidden="true" />
            )}
            <span>{feedback.message}</span>
          </div>
        </section>

        {/* Main 9x9 Sudoku Grid */}
        <section aria-label="Area di gioco Sudoku" className="mt-2.5 w-full max-w-[468px]">
          <SudokuBoard
            cells={cells}
            selectedCell={selectedCell}
            lastAnimatedCell={lastAnimatedCell}
            conflictKeys={conflictKeys}
            onSelectCell={handleCellSelect}
            onCellContextMenu={handleCellContextMenu}
          />

          <p className="mt-2 text-center text-xs text-[#587062]">
            Clicca con il tasto destro su una casella vuota per il tastierino 3×3, oppure seleziona una casella e digita 1–9.
          </p>
        </section>
      </main>

      {/* Right-click 3x3 Number Popup */}
      {popup && (
        <NumberPopup3x3
          x={popup.x}
          y={popup.y}
          row={popup.row}
          col={popup.col}
          currentValue={cells[popup.row]?.[popup.col]?.value ?? 0}
          onSelectNumber={(num) => {
            applyDigitToCell(popup.row, popup.col, num);
            setPopup(null);
          }}
          onClear={() => {
            applyDigitToCell(popup.row, popup.col, 0);
            setPopup(null);
          }}
          onClose={() => setPopup(null)}
        />
      )}

      {/* History Window Modal */}
      <HistoryModal
        isOpen={isHistoryOpen}
        entries={historyEntries}
        onClose={() => setIsHistoryOpen(false)}
        onClearHistory={handleClearHistory}
      />

      {/* Victory Congratulations Modal */}
      <VictoryModal
        isOpen={isVictory}
        elapsedSeconds={elapsedSeconds}
        difficultyLabel={puzzle.difficultyLabel}
        mistakes={mistakes}
        onPlayAgain={() =>
          startNewGame(
            difficultyId,
            difficultyId === 'personalizzato' ? customEmptyCells : undefined
          )
        }
        onOpenHistory={() => {
          setIsVictory(false);
          setIsHistoryOpen(true);
        }}
      />

      {/* Footer in Dark Green Italic */}
      <Footer
        releaseDate={sudokuConfig.releaseDate}
        githubLabel={sudokuConfig.githubLabel}
        githubUrl={sudokuConfig.githubUrl}
        author={sudokuConfig.author}
      />
    </div>
  );
}
