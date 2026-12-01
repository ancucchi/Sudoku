import { Award, History, RotateCcw } from 'lucide-react';
import { formatDuration } from '../utils/sudokuEngine';

interface VictoryModalProps {
  isOpen: boolean;
  elapsedSeconds: number;
  difficultyLabel: string;
  mistakes: number;
  onPlayAgain: () => void;
  onOpenHistory: () => void;
}

export function VictoryModal({
  isOpen,
  elapsedSeconds,
  difficultyLabel,
  mistakes,
  onPlayAgain,
  onOpenHistory,
}: VictoryModalProps) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="victory-modal-title"
      data-testid="victory-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D2115]/45 p-4"
    >
      <div className="w-full max-w-md overflow-hidden rounded-xl border border-[#14532D]/25 bg-white p-6 shadow-xl animate-popup-in">
        <div className="flex flex-col items-center text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#DCFCE7] text-[#14532D]">
            <Award className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2
            id="victory-modal-title"
            className="font-display text-2xl font-bold text-[#14532D]"
          >
            Congratulazioni!
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#3B5245]">
            Soluzione verificata e completata correttamente. Ottimo lavoro nel risolvere questa sfida di Sudoku!
          </p>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-3 border-y border-[#E3ECE7] py-4 text-center">
          <div>
            <div className="text-xs font-medium text-[#587062]">Tempo impiegato</div>
            <div
              data-testid="victory-time"
              className="mt-1 font-mono text-xl font-bold tabular-nums text-[#14532D]"
            >
              {formatDuration(elapsedSeconds)}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-[#587062]">Difficoltà</div>
            <div className="mt-1 text-sm font-semibold text-[#111C16]">
              {difficultyLabel}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-[#587062]">Errori</div>
            <div className="mt-1 font-mono text-xl font-bold tabular-nums text-[#111C16]">
              {mistakes}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            data-start="true"
            onClick={onPlayAgain}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#14532D] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0F4223] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Nuova Partita</span>
          </button>
          <button
            type="button"
            onClick={onOpenHistory}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#D1DDD6] bg-white px-4 py-2.5 text-sm font-semibold text-[#14532D] transition-colors hover:bg-[#F3F6F4] focus-visible:outline-2 focus-visible:outline-[#14532D]"
          >
            <History className="h-4 w-4" />
            <span>Cronologia</span>
          </button>
        </div>
      </div>
    </div>
  );
}
