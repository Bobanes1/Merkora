/**
 * ChessLab – Pure Complete Chess Rules, FEN Parser, SAN Formatter & 3-Level Alpha-Beta Engine (Node-safe):
 * - Full legal move generation incl. castling, en passant, promotions, discovered checks & pins
 * - MVV-LVA move ordering + Piece-Square Tables + Alpha-Beta search for smooth responsive offline play
 */

export type Color = 'w' | 'b';
export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
export type PromoType = 'q' | 'r' | 'b' | 'n';

export type Piece = {
  color: Color;
  type: PieceType;
};

export type CastlingRights = {
  K: boolean;
  Q: boolean;
  k: boolean;
  q: boolean;
};

export type ChessPosition = {
  board: Array<Piece | null>; // 0 = a8 .. 63 = h1
  turn: Color;
  castling: CastlingRights;
  ep: number | null;
  halfmove: number;
  fullmove: number;
};

export type ChessMove = {
  from: number;
  to: number;
  piece: PieceType;
  capture?: PieceType;
  promo?: PromoType;
  isEp?: boolean;
  castle?: 'K' | 'Q' | 'k' | 'q';
};

export const INITIAL_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export function squareToIndex(sq: string): number {
  if (sq.length < 2) return -1;
  const file = sq.charCodeAt(0) - 97;
  const rank = 8 - Number(sq[1]);
  if (file < 0 || file > 7 || rank < 0 || rank > 7) return -1;
  return rank * 8 + file;
}

export function indexToSquare(idx: number): string {
  const file = idx % 8;
  const rank = 8 - Math.floor(idx / 8);
  return `${String.fromCharCode(97 + file)}${rank}`;
}

export function moveToUci(m: Pick<ChessMove, 'from' | 'to' | 'promo'>): string {
  return `${indexToSquare(m.from)}${indexToSquare(m.to)}${m.promo ?? ''}`;
}

const CHAR_TO_PIECE: Record<string, Piece> = {
  p: { color: 'b', type: 'p' },
  n: { color: 'b', type: 'n' },
  b: { color: 'b', type: 'b' },
  r: { color: 'b', type: 'r' },
  q: { color: 'b', type: 'q' },
  k: { color: 'b', type: 'k' },
  P: { color: 'w', type: 'p' },
  N: { color: 'w', type: 'n' },
  B: { color: 'w', type: 'b' },
  R: { color: 'w', type: 'r' },
  Q: { color: 'w', type: 'q' },
  K: { color: 'w', type: 'k' },
};

export function parseFen(fen: string): ChessPosition {
  const parts = fen.trim().split(/\s+/);
  const rows = (parts[0] || '').split('/');
  const board: Array<Piece | null> = new Array(64).fill(null);
  for (let r = 0; r < 8; r++) {
    let f = 0;
    const row = rows[r] || '';
    for (const ch of row) {
      if (ch >= '1' && ch <= '8') {
        f += Number(ch);
      } else {
        const p = CHAR_TO_PIECE[ch];
        if (p && f < 8) board[r * 8 + f] = { ...p };
        f++;
      }
    }
  }
  const turn: Color = parts[1] === 'b' ? 'b' : 'w';
  const cStr = parts[2] || '-';
  const castling: CastlingRights = {
    K: cStr.includes('K'),
    Q: cStr.includes('Q'),
    k: cStr.includes('k'),
    q: cStr.includes('q'),
  };
  const ep = parts[3] && parts[3] !== '-' ? squareToIndex(parts[3]) : null;
  const halfmove = Number(parts[4] || 0) || 0;
  const fullmove = Number(parts[5] || 1) || 1;
  return { board, turn, castling, ep: ep !== null && ep >= 0 ? ep : null, halfmove, fullmove };
}

export function toFen(pos: ChessPosition): string {
  const rows: string[] = [];
  for (let r = 0; r < 8; r++) {
    let empty = 0;
    let out = '';
    for (let f = 0; f < 8; f++) {
      const p = pos.board[r * 8 + f];
      if (!p) {
        empty++;
      } else {
        if (empty) {
          out += String(empty);
          empty = 0;
        }
        out += p.color === 'w' ? p.type.toUpperCase() : p.type;
      }
    }
    if (empty) out += String(empty);
    rows.push(out);
  }
  const c =
    `${pos.castling.K ? 'K' : ''}${pos.castling.Q ? 'Q' : ''}${pos.castling.k ? 'k' : ''}${pos.castling.q ? 'q' : ''}` || '-';
  const ep = pos.ep !== null ? indexToSquare(pos.ep) : '-';
  return `${rows.join('/')} ${pos.turn} ${c} ${ep} ${pos.halfmove} ${pos.fullmove}`;
}

function opp(c: Color): Color {
  return c === 'w' ? 'b' : 'w';
}

const KNIGHT_DELTAS = [
  [-2, -1],
  [-2, 1],
  [-1, -2],
  [-1, 2],
  [1, -2],
  [1, 2],
  [2, -1],
  [2, 1],
];

const BISHOP_DIRS = [
  [-1, -1],
  [-1, 1],
  [1, -1],
  [1, 1],
];

const ROOK_DIRS = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

const ALL_DIRS = [...BISHOP_DIRS, ...ROOK_DIRS];

export function isSquareAttacked(pos: ChessPosition, sq: number, byColor: Color): boolean {
  const r = Math.floor(sq / 8);
  const f = sq % 8;
  const b = pos.board;

  // Pawn attacks (from attacker's perspective)
  const pawnDir = byColor === 'w' ? 1 : -1;
  for (const df of [-1, 1]) {
    const pr = r + pawnDir;
    const pf = f + df;
    if (pr >= 0 && pr < 8 && pf >= 0 && pf < 8) {
      const p = b[pr * 8 + pf];
      if (p && p.color === byColor && p.type === 'p') return true;
    }
  }

  // Knights
  for (const [dr, df] of KNIGHT_DELTAS) {
    const nr = r + dr;
    const nf = f + df;
    if (nr >= 0 && nr < 8 && nf >= 0 && nf < 8) {
      const p = b[nr * 8 + nf];
      if (p && p.color === byColor && p.type === 'n') return true;
    }
  }

  // King
  for (const [dr, df] of ALL_DIRS) {
    const kr = r + dr;
    const kf = f + df;
    if (kr >= 0 && kr < 8 && kf >= 0 && kf < 8) {
      const p = b[kr * 8 + kf];
      if (p && p.color === byColor && p.type === 'k') return true;
    }
  }

  // Diagonals (Bishop / Queen)
  for (const [dr, df] of BISHOP_DIRS) {
    let nr = r + dr;
    let nf = f + df;
    while (nr >= 0 && nr < 8 && nf >= 0 && nf < 8) {
      const p = b[nr * 8 + nf];
      if (p) {
        if (p.color === byColor && (p.type === 'b' || p.type === 'q')) return true;
        break;
      }
      nr += dr;
      nf += df;
    }
  }

  // Orthogonals (Rook / Queen)
  for (const [dr, df] of ROOK_DIRS) {
    let nr = r + dr;
    let nf = f + df;
    while (nr >= 0 && nr < 8 && nf >= 0 && nf < 8) {
      const p = b[nr * 8 + nf];
      if (p) {
        if (p.color === byColor && (p.type === 'r' || p.type === 'q')) return true;
        break;
      }
      nr += dr;
      nf += df;
    }
  }

  return false;
}

export function findKing(pos: ChessPosition, color: Color): number {
  for (let i = 0; i < 64; i++) {
    const p = pos.board[i];
    if (p && p.color === color && p.type === 'k') return i;
  }
  return -1;
}

export function isInCheck(pos: ChessPosition, color: Color): boolean {
  const k = findKing(pos, color);
  return k >= 0 && isSquareAttacked(pos, k, opp(color));
}

function generatePseudoMoves(pos: ChessPosition, onlyFrom?: number): ChessMove[] {
  const moves: ChessMove[] = [];
  const side = pos.turn;
  const enemy = opp(side);
  const startSq = onlyFrom !== undefined ? onlyFrom : 0;
  const endSq = onlyFrom !== undefined ? onlyFrom : 63;

  for (let sq = startSq; sq <= endSq; sq++) {
    const p = pos.board[sq];
    if (!p || p.color !== side) continue;
    const r = Math.floor(sq / 8);
    const f = sq % 8;

    if (p.type === 'p') {
      const dir = side === 'w' ? -1 : 1;
      const startRank = side === 'w' ? 6 : 1;
      const promoRank = side === 'w' ? 0 : 7;
      const oneR = r + dir;
      if (oneR >= 0 && oneR < 8) {
        const oneSq = oneR * 8 + f;
        if (!pos.board[oneSq]) {
          if (oneR === promoRank) {
            for (const pr of ['q', 'r', 'b', 'n'] as const) {
              moves.push({ from: sq, to: oneSq, piece: 'p', promo: pr });
            }
          } else {
            moves.push({ from: sq, to: oneSq, piece: 'p' });
            if (r === startRank) {
              const twoSq = (r + dir * 2) * 8 + f;
              if (!pos.board[twoSq]) {
                moves.push({ from: sq, to: twoSq, piece: 'p' });
              }
            }
          }
        }
        // Captures + En Passant
        for (const df of [-1, 1]) {
          const cf = f + df;
          if (cf < 0 || cf > 7) continue;
          const capSq = oneR * 8 + cf;
          const target = pos.board[capSq];
          if (target && target.color === enemy) {
            if (oneR === promoRank) {
              for (const pr of ['q', 'r', 'b', 'n'] as const) {
                moves.push({ from: sq, to: capSq, piece: 'p', capture: target.type, promo: pr });
              }
            } else {
              moves.push({ from: sq, to: capSq, piece: 'p', capture: target.type });
            }
          } else if (pos.ep === capSq) {
            moves.push({ from: sq, to: capSq, piece: 'p', capture: 'p', isEp: true });
          }
        }
      }
      continue;
    }

    if (p.type === 'n') {
      for (const [dr, df] of KNIGHT_DELTAS) {
        const nr = r + dr;
        const nf = f + df;
        if (nr < 0 || nr > 7 || nf < 0 || nf > 7) continue;
        const to = nr * 8 + nf;
        const target = pos.board[to];
        if (!target || target.color === enemy) {
          moves.push({ from: sq, to, piece: 'n', capture: target?.type });
        }
      }
      continue;
    }

    if (p.type === 'b' || p.type === 'r' || p.type === 'q') {
      const dirs = p.type === 'b' ? BISHOP_DIRS : p.type === 'r' ? ROOK_DIRS : ALL_DIRS;
      for (const [dr, df] of dirs) {
        let nr = r + dr;
        let nf = f + df;
        while (nr >= 0 && nr < 8 && nf >= 0 && nf < 8) {
          const to = nr * 8 + nf;
          const target = pos.board[to];
          if (!target) {
            moves.push({ from: sq, to, piece: p.type });
          } else {
            if (target.color === enemy) {
              moves.push({ from: sq, to, piece: p.type, capture: target.type });
            }
            break;
          }
          nr += dr;
          nf += df;
        }
      }
      continue;
    }

    if (p.type === 'k') {
      for (const [dr, df] of ALL_DIRS) {
        const nr = r + dr;
        const nf = f + df;
        if (nr < 0 || nr > 7 || nf < 0 || nf > 7) continue;
        const to = nr * 8 + nf;
        const target = pos.board[to];
        if (!target || target.color === enemy) {
          moves.push({ from: sq, to, piece: 'k', capture: target?.type });
        }
      }
      // Castling
      if (side === 'w' && sq === 60) {
        if (
          pos.castling.K &&
          !pos.board[61] &&
          !pos.board[62] &&
          pos.board[63]?.color === 'w' &&
          pos.board[63]?.type === 'r' &&
          !isSquareAttacked(pos, 60, 'b') &&
          !isSquareAttacked(pos, 61, 'b') &&
          !isSquareAttacked(pos, 62, 'b')
        ) {
          moves.push({ from: 60, to: 62, piece: 'k', castle: 'K' });
        }
        if (
          pos.castling.Q &&
          !pos.board[59] &&
          !pos.board[58] &&
          !pos.board[57] &&
          pos.board[56]?.color === 'w' &&
          pos.board[56]?.type === 'r' &&
          !isSquareAttacked(pos, 60, 'b') &&
          !isSquareAttacked(pos, 59, 'b') &&
          !isSquareAttacked(pos, 58, 'b')
        ) {
          moves.push({ from: 60, to: 58, piece: 'k', castle: 'Q' });
        }
      } else if (side === 'b' && sq === 4) {
        if (
          pos.castling.k &&
          !pos.board[5] &&
          !pos.board[6] &&
          pos.board[7]?.color === 'b' &&
          pos.board[7]?.type === 'r' &&
          !isSquareAttacked(pos, 4, 'w') &&
          !isSquareAttacked(pos, 5, 'w') &&
          !isSquareAttacked(pos, 6, 'w')
        ) {
          moves.push({ from: 4, to: 6, piece: 'k', castle: 'k' });
        }
        if (
          pos.castling.q &&
          !pos.board[3] &&
          !pos.board[2] &&
          !pos.board[1] &&
          pos.board[0]?.color === 'b' &&
          pos.board[0]?.type === 'r' &&
          !isSquareAttacked(pos, 4, 'w') &&
          !isSquareAttacked(pos, 3, 'w') &&
          !isSquareAttacked(pos, 2, 'w')
        ) {
          moves.push({ from: 4, to: 2, piece: 'k', castle: 'q' });
        }
      }
    }
  }
  return moves;
}

export function applyMove(pos: ChessPosition, move: ChessMove): ChessPosition {
  const board = pos.board.slice();
  const moving = board[move.from]!;
  const side = pos.turn;

  board[move.from] = null;
  if (move.isEp) {
    const capSq = move.to + (side === 'w' ? 8 : -8);
    board[capSq] = null;
  }

  board[move.to] = move.promo ? { color: side, type: move.promo } : { ...moving };

  if (move.castle === 'K') {
    board[61] = board[63];
    board[63] = null;
  } else if (move.castle === 'Q') {
    board[59] = board[56];
    board[56] = null;
  } else if (move.castle === 'k') {
    board[5] = board[7];
    board[7] = null;
  } else if (move.castle === 'q') {
    board[3] = board[0];
    board[0] = null;
  }

  const castling = { ...pos.castling };
  if (move.piece === 'k') {
    if (side === 'w') {
      castling.K = false;
      castling.Q = false;
    } else {
      castling.k = false;
      castling.q = false;
    }
  }
  if (move.from === 63 || move.to === 63) castling.K = false;
  if (move.from === 56 || move.to === 56) castling.Q = false;
  if (move.from === 7 || move.to === 7) castling.k = false;
  if (move.from === 0 || move.to === 0) castling.q = false;

  let ep: number | null = null;
  if (move.piece === 'p' && Math.abs(move.from - move.to) === 16) {
    ep = (move.from + move.to) / 2;
  }

  return {
    board,
    turn: opp(side),
    castling,
    ep,
    halfmove: move.piece === 'p' || move.capture ? 0 : pos.halfmove + 1,
    fullmove: side === 'b' ? pos.fullmove + 1 : pos.fullmove,
  };
}

export function getLegalMoves(pos: ChessPosition, fromSq?: number): ChessMove[] {
  const pseudo = generatePseudoMoves(pos, fromSq);
  const side = pos.turn;
  return pseudo.filter((m) => !isInCheck(applyMove(pos, m), side));
}

function getLegalTacticalMoves(pos: ChessPosition): ChessMove[] {
  const side = pos.turn;
  return generatePseudoMoves(pos)
    .filter((m) => m.capture || m.promo)
    .filter((m) => !isInCheck(applyMove(pos, m), side));
}

export function findLegalMove(pos: ChessPosition, uci: string): ChessMove | null {
  const clean = uci.trim().toLowerCase();
  if (clean.length < 4) return null;
  const from = squareToIndex(clean.slice(0, 2));
  const to = squareToIndex(clean.slice(2, 4));
  const promo = (clean[4] as PromoType | undefined) || undefined;
  if (from < 0 || to < 0) return null;
  const legal = getLegalMoves(pos, from);
  return legal.find((m) => m.to === to && (m.promo ?? undefined) === promo) ?? null;
}

export type GameStatus = 'playing' | 'checkmate' | 'stalemate' | 'draw';

function hasInsufficientMaterial(pos: ChessPosition): boolean {
  let wMinor = 0;
  let bMinor = 0;
  for (const p of pos.board) {
    if (!p || p.type === 'k') continue;
    if (p.type === 'p' || p.type === 'r' || p.type === 'q') return false;
    if (p.color === 'w') wMinor++;
    else bMinor++;
  }
  return wMinor + bMinor <= 1;
}

export function getGameStatus(pos: ChessPosition): GameStatus {
  if (pos.halfmove >= 100) return 'draw';
  const legal = getLegalMoves(pos);
  if (legal.length === 0) {
    return isInCheck(pos, pos.turn) ? 'checkmate' : 'stalemate';
  }
  if (hasInsufficientMaterial(pos)) return 'draw';
  return 'playing';
}

const SAN_LETTER: Record<PieceType, string> = { p: '', n: 'S', b: 'L', r: 'T', q: 'D', k: 'K' };

export function formatMoveSan(pos: ChessPosition, move: ChessMove): string {
  const next = applyMove(pos, move);
  const checkSuffix =
    getLegalMoves(next).length === 0 && isInCheck(next, next.turn)
      ? '#'
      : isInCheck(next, next.turn)
        ? '+'
        : '';
  if (move.castle === 'K' || move.castle === 'k') return `O-O${checkSuffix}`;
  if (move.castle === 'Q' || move.castle === 'q') return `O-O-O${checkSuffix}`;
  const toSq = indexToSquare(move.to);
  const cap = move.capture ? 'x' : '';
  const prefix =
    move.piece === 'p'
      ? move.capture
        ? indexToSquare(move.from)[0]
        : ''
      : SAN_LETTER[move.piece];
  const promo = move.promo ? `=${SAN_LETTER[move.promo]}` : '';
  return `${prefix}${cap}${toSq}${promo}${checkSuffix}`;
}

const PIECE_VAL: Record<PieceType, number> = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };

// Bonus for central control (higher for central squares e4/d4/e5/d5)
function centerBonus(sq: number): number {
  const r = Math.floor(sq / 8);
  const f = sq % 8;
  const dist = Math.abs(r - 3.5) + Math.abs(f - 3.5);
  return Math.round((7 - dist) * 4);
}

/** Static evaluation in centipawns from White's perspective (+ = White advantage). */
export function evaluatePosition(pos: ChessPosition): number {
  let score = 0;
  for (let sq = 0; sq < 64; sq++) {
    const p = pos.board[sq];
    if (!p) continue;
    let val = PIECE_VAL[p.type] + (p.type === 'k' ? 0 : centerBonus(sq));
    if (p.type === 'p') {
      const r = Math.floor(sq / 8);
      const f = sq % 8;
      if (p.color === 'w') {
        if (r <= 3) val += (4 - r) * 12 + (r === 1 ? 30 : 0);
      } else {
        if (r >= 4) val += (r - 3) * 12 + (r === 6 ? 30 : 0);
      }
      if ((f === 3 || f === 4) && (r === 3 || r === 4)) val += 15;
    }
    score += p.color === 'w' ? val : -val;
  }
  return score;
}

function orderMoves(moves: ChessMove[]): ChessMove[] {
  return [...moves].sort((a, b) => {
    const sa = (a.capture ? PIECE_VAL[a.capture] * 10 - PIECE_VAL[a.piece] : 0) + (a.promo ? 800 : 0);
    const sb = (b.capture ? PIECE_VAL[b.capture] * 10 - PIECE_VAL[b.piece] : 0) + (b.promo ? 800 : 0);
    return sb - sa;
  });
}

function quiesce(pos: ChessPosition, alpha: number, beta: number, qDepth: number): number {
  const standPat = evaluatePosition(pos);
  if (qDepth <= 0) return standPat;

  if (pos.turn === 'w') {
    if (standPat >= beta) return beta;
    if (standPat > alpha) alpha = standPat;
    const tactical = orderMoves(getLegalTacticalMoves(pos));
    for (const m of tactical) {
      const score = quiesce(applyMove(pos, m), alpha, beta, qDepth - 1);
      if (score >= beta) return beta;
      if (score > alpha) alpha = score;
    }
    return alpha;
  } else {
    if (standPat <= alpha) return alpha;
    if (standPat < beta) beta = standPat;
    const tactical = orderMoves(getLegalTacticalMoves(pos));
    for (const m of tactical) {
      const score = quiesce(applyMove(pos, m), alpha, beta, qDepth - 1);
      if (score <= alpha) return alpha;
      if (score < beta) beta = score;
    }
    return beta;
  }
}

function alphaBeta(pos: ChessPosition, depth: number, alpha: number, beta: number, useQuiesce: boolean): number {
  const legal = orderMoves(getLegalMoves(pos));
  if (legal.length === 0) {
    if (isInCheck(pos, pos.turn)) {
      // Prefer faster mates
      return (pos.turn === 'w' ? -1 : 1) * (100_000 + depth * 100);
    }
    return 0;
  }
  if (depth === 0) return useQuiesce ? quiesce(pos, alpha, beta, 2) : evaluatePosition(pos);

  if (pos.turn === 'w') {
    let best = -Infinity;
    for (const m of legal) {
      const v = alphaBeta(applyMove(pos, m), depth - 1, alpha, beta, useQuiesce);
      if (v > best) best = v;
      if (best > alpha) alpha = best;
      if (alpha >= beta) break;
    }
    return best;
  } else {
    let best = Infinity;
    for (const m of legal) {
      const v = alphaBeta(applyMove(pos, m), depth - 1, alpha, beta, useQuiesce);
      if (v < best) best = v;
      if (best < beta) beta = best;
      if (alpha >= beta) break;
    }
    return best;
  }
}

/** Chooses a legal move for the active side using 1/2/3-ply alpha-beta search. */
export function chooseAiMove(pos: ChessPosition, level: 1 | 2 | 3 = 2): ChessMove | null {
  const legal = orderMoves(getLegalMoves(pos));
  if (!legal.length) return null;
  const depth = level === 1 ? 0 : level === 2 ? 1 : 2;
  const maximizing = pos.turn === 'w';

  if (level === 1) {
    const scored = legal.map((m) => ({
      move: m,
      score: alphaBeta(applyMove(pos, m), depth, -Infinity, Infinity, false),
    }));
    scored.sort((a, b) => (maximizing ? b.score - a.score : a.score - b.score));
    if (scored.length > 1) {
      const pick = scored.slice(0, Math.min(3, scored.length));
      return pick[Math.floor(Math.random() * pick.length)].move;
    }
    return scored[0].move;
  }

  let bestMove = legal[0];
  let bestScore = maximizing ? -Infinity : Infinity;
  let alpha = -Infinity;
  let beta = Infinity;

  for (const m of legal) {
    const score = alphaBeta(applyMove(pos, m), depth, alpha, beta, true);
    if (maximizing) {
      if (score > bestScore) {
        bestScore = score;
        bestMove = m;
      }
      if (score > alpha) alpha = score;
    } else {
      if (score < bestScore) {
        bestScore = score;
        bestMove = m;
      }
      if (score < beta) beta = score;
    }
  }
  return bestMove;
}
