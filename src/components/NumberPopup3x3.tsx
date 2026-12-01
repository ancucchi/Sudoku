import { useEffect, useRef } from 'react';
import { Eraser, X } from 'lucide-react';

interface NumberPopup3x3Props {
  x: number;
  y: number;
  row: number;
  col: number;
  currentValue: number;
  onSelectNumber: (num: number) => void;
  onClear: () => void;
  onClose: () => void;
}

export function NumberPopup3x3({
  x,
  y,
  row,
  col,
  currentValue,
  onSelectNumber,
  onClear,
  onClose,
}: NumberPopup3x3Props) {
  const popupRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key >= '1' && e.key <= '9') {
        e.preventDefault();
        onSelectNumber(Number(e.key));
      } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        e.preventDefault();
        onClear();
      }
    };

    const handlePointerDown = (e: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('mousedown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mousedown', handlePointerDown);
    };
  }, [onClose, onSelectNumber, onClear]);

  // Clamp popup coordinates cleanly inside viewport bounds
  const popupWidth = 176;
  const popupHeight = currentValue !== 0 ? 236 : 196;
  const margin = 12;
  const safeLeft =
    typeof window !== 'undefined'
      ? Math.max(margin, Math.min(x, window.innerWidth - popupWidth - margin))
      : x;
  const safeTop =
    typeof window !== 'undefined'
      ? Math.max(margin, Math.min(y, window.innerHeight - popupHeight - margin))
      : y;

  return (
    <div
      ref={popupRef}
      role="dialog"
      aria-label={`Seleziona numero per riga ${row + 1}, colonna ${col + 1}`}
      data-testid="number-popup"
      style={{ left: `${safeLeft}px`, top: `${safeTop}px`, width: `${popupWidth}px` }}
      onContextMenu={(e) => e.preventDefault()}
      className="fixed z-50 rounded-xl border border-[#14532D]/25 bg-white p-2.5 shadow-xl shadow-[#14532D]/15 animate-popup-in"
    >
      <div className="mb-2 flex items-center justify-between px-0.5 text-[11px] font-semibold text-[#14532D]">
        <span>
          R{row + 1} · C{col + 1}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Chiudi tastierino"
          className="rounded p-0.5 text-[#4A6355] hover:bg-[#EEF3F0] hover:text-[#14532D] focus-visible:outline-2 focus-visible:outline-[#14532D]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-3 gap-1.5" role="grid" aria-label="Tastierino numerico 3 per 3">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => {
          const isCurrent = currentValue === num;
          return (
            <button
              key={num}
              type="button"
              onClick={() => onSelectNumber(num)}
              aria-label={`Inserisci numero ${num}`}
              className={`flex h-11 w-full items-center justify-center rounded-lg border font-mono text-lg font-bold tabular-nums transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#14532D] ${
                isCurrent
                  ? 'border-[#14532D] bg-[#14532D] text-white'
                  : 'border-[#D1DDD6] bg-[#F8FAF9] text-[#111C16] hover:border-[#14532D] hover:bg-[#14532D]/10 hover:text-[#14532D]'
              }`}
            >
              {num}
            </button>
          );
        })}
      </div>

      {currentValue !== 0 && (
        <button
          type="button"
          onClick={onClear}
          className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#D1DDD6] bg-[#F8FAF9] px-2 py-1.5 text-xs font-semibold text-[#3B5245] transition-colors hover:border-[#B91C1C]/40 hover:bg-[#FEF2F2] hover:text-[#B91C1C] focus-visible:outline-2 focus-visible:outline-[#14532D]"
        >
          <Eraser className="h-3.5 w-3.5" />
          <span>Cancella</span>
        </button>
      )}
    </div>
  );
}
