import { useEffect } from 'react';
import { History, Trash2, X } from 'lucide-react';
import { formatItalianDateTime } from '../utils/historyStorage';
import { formatDuration, type GameHistoryEntry } from '../utils/sudokuEngine';

interface HistoryModalProps {
  isOpen: boolean;
  entries: GameHistoryEntry[];
  onClose: () => void;
  onClearHistory: () => void;
}

export function HistoryModal({
  isOpen,
  entries,
  onClose,
  onClearHistory,
}: HistoryModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="history-modal-title"
      data-testid="history-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D2115]/45 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-[#D1DDD6] bg-white shadow-xl animate-popup-in">
        <div className="flex items-center justify-between border-b border-[#E3ECE7] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <History className="h-5 w-5 text-[#14532D]" aria-hidden="true" />
            <h2
              id="history-modal-title"
              className="font-display text-xl font-bold text-[#14532D]"
            >
              Cronologia delle Partite
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi finestra cronologia"
            className="rounded-lg p-1.5 text-[#4A6355] transition-colors hover:bg-[#EEF3F0] hover:text-[#14532D] focus-visible:outline-2 focus-visible:outline-[#14532D]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {entries.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-base font-medium text-[#2A3F33]">
                Nessuna partita completata finora.
              </p>
              <p className="mt-1.5 text-sm text-[#587062]">
                Completa una griglia Sudoku per registrare automaticamente data, orario, tempo di risoluzione e difficoltà.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#D1DDD6] text-xs font-semibold text-[#4A6355]">
                    <th className="py-2.5 pr-4">Data e Orario</th>
                    <th className="py-2.5 pr-4">Difficoltà</th>
                    <th className="py-2.5 pr-4 text-right">Tempo</th>
                    <th className="py-2.5 text-right">Errori</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDF3EF]">
                  {entries.map((entry) => (
                    <tr key={entry.id} className="hover:bg-[#F7FAF8]">
                      <td className="py-3 pr-4 font-mono text-xs sm:text-sm tabular-nums text-[#2A3F33]">
                        {formatItalianDateTime(entry.playedAtISO)}
                      </td>
                      <td className="py-3 pr-4 font-medium text-[#111C16]">
                        {entry.difficultyLabel}
                      </td>
                      <td className="py-3 pr-4 text-right font-mono font-semibold tabular-nums text-[#14532D]">
                        {formatDuration(entry.durationSeconds)}
                      </td>
                      <td className="py-3 text-right font-mono tabular-nums text-[#4A6355]">
                        {entry.mistakes}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[#E3ECE7] bg-[#F8FAF9] px-6 py-3.5">
          {entries.length > 0 ? (
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-[#B91C1C] transition-colors hover:bg-[#FEF2F2] focus-visible:outline-2 focus-visible:outline-[#B91C1C]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Svuota cronologia</span>
            </button>
          ) : (
            <span className="text-xs text-[#587062]">Salvataggio locale attivo</span>
          )}

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#14532D] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0F4223] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
          >
            Chiudi
          </button>
        </div>
      </div>
    </div>
  );
}
