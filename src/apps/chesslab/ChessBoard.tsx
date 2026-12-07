/**
 * ChessLab – Interactive SVG Staunton Chessboard:
 * - Custom crisp SVG Staunton silhouettes (never broken by OS font differences)
 * - Legal target dots & capture rings, last-move highlight, check indicator, SVG hint arrow, and promotion picker
 */
import { useEffect, useMemo, useState } from 'react';
import {
  findKing,
  getLegalMoves,
  indexToSquare,
  isInCheck,
  type ChessMove,
  type ChessPosition,
  type Color,
  type Piece,
  type PromoType,
} from './chessEngine';
import type { BoardTheme } from './chessStore';

export function ChessPieceSvg({ piece, size = '82%' }: { piece: Piece; size?: string | number }) {
  const isW = piece.color === 'w';
  const fill = isW ? '#f8fafc' : '#1e1b4b';
  const stroke = isW ? '#1e293b' : '#cbd5e1';
  const accent = isW ? '#94a3b8' : '#8b5cf6';

  return (
    <svg width={size} height={size} viewBox="0 0 45 45" className="ch-piece-svg" aria-hidden="true">
      {piece.type === 'p' && (
        <path
          d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47C28.06 24.84 29 23.03 29 21c0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z"
          fill={fill}
          stroke={stroke}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      )}
      {piece.type === 'r' && (
        <g fill={fill} stroke={stroke} strokeWidth="2.1" strokeLinejoin="round">
          <path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5" />
          <path d="M34 14l-3 3H14l-3-3M31 17v12.5H14V17M31 29.5l1.5 2.5h-20l1.5-2.5" />
        </g>
      )}
      {piece.type === 'n' && (
        <g fill={fill} stroke={stroke} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
          <path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" />
          <path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.04-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.99-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.99 2.5-3c1 0 1 3 1 3" />
          <circle cx="15" cy="15.5" r="1.2" fill={stroke} />
        </g>
      )}
      {piece.type === 'b' && (
        <g fill={fill} stroke={stroke} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
          <path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.94 3-2 3-2z" />
          <path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z" />
          <circle cx="22.5" cy="8" r="2.3" />
          <path d="M17.5 26h10M22.5 15.5v5M20 18h5" stroke={accent} strokeWidth="1.8" />
        </g>
      )}
      {piece.type === 'q' && (
        <g fill={fill} stroke={stroke} strokeWidth="2" strokeLinejoin="round">
          <circle cx="6" cy="12" r="2.2" />
          <circle cx="14" cy="9" r="2.2" />
          <circle cx="22.5" cy="8" r="2.2" />
          <circle cx="31" cy="9" r="2.2" />
          <circle cx="39" cy="12" r="2.2" />
          <path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z" />
          <path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" />
        </g>
      )}
      {piece.type === 'k' && (
        <g fill={fill} stroke={stroke} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
          <path d="M22.5 11.63V6M20 8h5" stroke={stroke} strokeWidth="2.2" />
          <path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" />
          <path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" />
          <path d="M11.5 30c5.5-3 15.5-3 21 0M11.5 33.5c5.5-3 15.5-3 21 0" stroke={accent} strokeWidth="1.4" />
        </g>
      )}
    </svg>
  );
}

type Props = {
  position: ChessPosition;
  orientation: Color;
  theme?: BoardTheme;
  showCoords?: boolean;
  interactive?: boolean;
  lastMove?: { from: number; to: number } | null;
  hintSquares?: { from: number; to: number } | null;
  onMove: (move: ChessMove) => void;
};

export function ChessBoard({
  position,
  orientation,
  theme = 'classic',
  showCoords = true,
  interactive = true,
  lastMove = null,
  hintSquares = null,
  onMove,
}: Props) {
  const [selectedSq, setSelectedSq] = useState<number | null>(null);
  const [promoPending, setPromoPending] = useState<ChessMove[] | null>(null);

  useEffect(() => {
    setSelectedSq(null);
    setPromoPending(null);
  }, [position]);

  const legalMoves = useMemo(() => (interactive ? getLegalMoves(position) : []), [position, interactive]);
  const selectedTargets = useMemo(() => {
    if (selectedSq === null) return new Map<number, ChessMove[]>();
    const map = new Map<number, ChessMove[]>();
    for (const m of legalMoves) {
      if (m.from !== selectedSq) continue;
      const arr = map.get(m.to) ?? [];
      arr.push(m);
      map.set(m.to, arr);
    }
    return map;
  }, [legalMoves, selectedSq]);

  const checkedKingSq = useMemo(
    () => (isInCheck(position, position.turn) ? findKing(position, position.turn) : -1),
    [position],
  );

  // Order squares visually by orientation
  const displaySquares = useMemo(() => {
    const out: number[] = [];
    for (let vr = 0; vr < 8; vr++) {
      const r = orientation === 'w' ? vr : 7 - vr;
      for (let vf = 0; vf < 8; vf++) {
        const f = orientation === 'w' ? vf : 7 - vf;
        out.push(r * 8 + f);
      }
    }
    return out;
  }, [orientation]);

  const sqToPercent = (sq: number): { x: number; y: number } => {
    const r = Math.floor(sq / 8);
    const f = sq % 8;
    const vr = orientation === 'w' ? r : 7 - r;
    const vf = orientation === 'w' ? f : 7 - f;
    return { x: vf * 12.5 + 6.25, y: vr * 12.5 + 6.25 };
  };

  const handleSquareClick = (sq: number) => {
    if (!interactive) return;
    const candList = selectedTargets.get(sq);
    if (candList && candList.length > 0) {
      if (candList.length === 1) {
        setSelectedSq(null);
        setPromoPending(null);
        onMove(candList[0]);
      } else {
        setPromoPending(candList);
      }
      return;
    }

    const clickedPiece = position.board[sq];
    if (clickedPiece && clickedPiece.color === position.turn) {
      setSelectedSq((prev) => (prev === sq ? null : sq));
      setPromoPending(null);
    } else {
      setSelectedSq(null);
      setPromoPending(null);
    }
  };

  return (
    <div className={`ch-board-wrap theme-${theme}`}>
      <div className="ch-board-grid" role="grid" aria-label="Schachbrett">
        {displaySquares.map((sq, dispIdx) => {
          const r = Math.floor(sq / 8);
          const f = sq % 8;
          const dark = (r + f) % 2 === 1;
          const piece = position.board[sq];
          const isSel = selectedSq === sq;
          const isTarget = selectedTargets.has(sq);
          const isLast = lastMove && (lastMove.from === sq || lastMove.to === sq);
          const isCheck = checkedKingSq === sq;
          const vr = Math.floor(dispIdx / 8);
          const vf = dispIdx % 8;
          const coordLabel = indexToSquare(sq);

          return (
            <button
              key={sq}
              type="button"
              role="gridcell"
              aria-label={`${coordLabel}${piece ? ` ${piece.color === 'w' ? 'Weiß' : 'Schwarz'} ${piece.type}` : ''}`}
              className={`ch-sq ${dark ? 'dark' : 'light'}${isSel ? ' sel' : ''}${isLast ? ' last' : ''}${isCheck ? ' check' : ''}`}
              onClick={() => handleSquareClick(sq)}
            >
              {showCoords && vf === 0 && <span className="ch-coord rank">{8 - r}</span>}
              {showCoords && vr === 7 && <span className="ch-coord file">{String.fromCharCode(97 + f)}</span>}
              {piece && <ChessPieceSvg piece={piece} />}
              {isTarget && <i className={`ch-target-dot${piece ? ' cap' : ''}`} aria-hidden="true" />}
            </button>
          );
        })}

        {hintSquares && (() => {
          const p1 = sqToPercent(hintSquares.from);
          const p2 = sqToPercent(hintSquares.to);
          return (
            <svg className="ch-hint-svg" viewBox="0 0 100 100" aria-hidden="true">
              <defs>
                <marker id="chArrowHead" markerWidth="4" markerHeight="4" refX="2.5" refY="2" orient="auto">
                  <path d="M0,0 L4,2 L0,4 Z" fill="#fbbf24" />
                </marker>
              </defs>
              <line
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke="rgba(251, 191, 36, 0.85)"
                strokeWidth="2.4"
                strokeLinecap="round"
                markerEnd="url(#chArrowHead)"
              />
            </svg>
          );
        })()}
      </div>

      {promoPending && (
        <div className="ch-promo-bar" role="dialog" aria-label="Bauernumwandlung wählen">
          <span>Umwandeln in:</span>
          {(['q', 'r', 'b', 'n'] as PromoType[]).map((pt) => {
            const m = promoPending.find((x) => x.promo === pt);
            if (!m) return null;
            return (
              <button
                key={pt}
                type="button"
                className="ch-promo-btn"
                onClick={() => {
                  setPromoPending(null);
                  setSelectedSq(null);
                  onMove(m);
                }}
              >
                <ChessPieceSvg piece={{ color: position.turn, type: pt }} size={30} />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
