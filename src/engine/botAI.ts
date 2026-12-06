import type { BotDifficulty, CellValue, GridSize, Mark } from '../types/game';
import { checkMarkWin, getWinLength, isBoardFull } from './gameLogic';

const DIRECTIONS: ReadonlyArray<readonly [number, number]> = [
  [0, 1],
  [1, 0],
  [1, 1],
  [1, -1],
];

function getEmptyIndices(board: CellValue[]): number[] {
  const empty: number[] = [];
  for (let i = 0; i < board.length; i++) {
    if (board[i] === null) empty.push(i);
  }
  return empty;
}

function findImmediateWinningMove(
  board: CellValue[],
  candidates: number[],
  gridSize: GridSize,
  mark: Mark
): number | null {
  for (const idx of candidates) {
    board[idx] = mark;
    const wins = checkMarkWin(board, gridSize, mark) !== null;
    board[idx] = null;
    if (wins) return idx;
  }
  return null;
}

function minimax3x3(
  board: CellValue[],
  depth: number,
  isMaximizing: boolean,
  botMark: Mark,
  humanMark: Mark,
  alpha: number,
  beta: number
): number {
  if (checkMarkWin(board, 3, botMark)) return 10 - depth;
  if (checkMarkWin(board, 3, humanMark)) return depth - 10;
  if (isBoardFull(board)) return 0;

  let a = alpha;
  let b = beta;

  if (isMaximizing) {
    let best = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (board[i] !== null) continue;
      board[i] = botMark;
      const score = minimax3x3(board, depth + 1, false, botMark, humanMark, a, b);
      board[i] = null;
      if (score > best) best = score;
      if (best > a) a = best;
      if (b <= a) break;
    }
    return best;
  }

  let best = Infinity;
  for (let i = 0; i < 9; i++) {
    if (board[i] !== null) continue;
    board[i] = humanMark;
    const score = minimax3x3(board, depth + 1, true, botMark, humanMark, a, b);
    board[i] = null;
    if (score < best) best = score;
    if (best < b) b = best;
    if (b <= a) break;
  }
  return best;
}

function getNearbyCandidates(board: CellValue[], emptyIndices: number[], gridSize: GridSize): number[] {
  if (gridSize === 3 || emptyIndices.length === board.length) {
    return emptyIndices;
  }

  const placed: Array<[number, number]> = [];
  for (let i = 0; i < board.length; i++) {
    if (board[i] !== null) {
      placed.push([Math.floor(i / gridSize), i % gridSize]);
    }
  }

  if (placed.length === 0) {
    const mid = Math.floor(gridSize / 2);
    return [mid * gridSize + mid];
  }

  const nearby = emptyIndices.filter((idx) => {
    const r = Math.floor(idx / gridSize);
    const c = idx % gridSize;
    return placed.some(([pr, pc]) => Math.abs(r - pr) <= 2 && Math.abs(c - pc) <= 2);
  });

  return nearby.length > 0 ? nearby : emptyIndices;
}

function evaluateCell(
  board: CellValue[],
  idx: number,
  gridSize: GridSize,
  botMark: Mark,
  humanMark: Mark
): number {
  const needed = getWinLength(gridSize);
  const row = Math.floor(idx / gridSize);
  const col = idx % gridSize;
  let totalScore = 0;

  for (const [dr, dc] of DIRECTIONS) {
    for (let offset = 0; offset < needed; offset++) {
      const startR = row - offset * dr;
      const startC = col - offset * dc;
      const endR = startR + (needed - 1) * dr;
      const endC = startC + (needed - 1) * dc;

      if (
        startR < 0 ||
        startR >= gridSize ||
        startC < 0 ||
        startC >= gridSize ||
        endR < 0 ||
        endR >= gridSize ||
        endC < 0 ||
        endC >= gridSize
      ) {
        continue;
      }

      let countBot = 0;
      let countHuman = 0;

      for (let step = 0; step < needed; step++) {
        const r = startR + step * dr;
        const c = startC + step * dc;
        const checkIdx = r * gridSize + c;
        if (checkIdx === idx) continue;
        if (board[checkIdx] === botMark) countBot++;
        else if (board[checkIdx] === humanMark) countHuman++;
      }

      if (countBot > 0 && countHuman === 0) {
        totalScore += Math.pow(11, countBot + 1);
      } else if (countHuman > 0 && countBot === 0) {
        totalScore += Math.pow(10, countHuman + 1);
      } else if (countBot === 0 && countHuman === 0) {
        totalScore += 2;
      }
    }
  }

  const center = (gridSize - 1) / 2;
  const distFromCenter = Math.abs(row - center) + Math.abs(col - center);
  totalScore += (gridSize * 2 - distFromCenter) * 1.5;

  return totalScore;
}

export function computeBotMove(
  sourceBoard: CellValue[],
  gridSize: GridSize,
  difficulty: BotDifficulty,
  botMark: Mark,
  humanMark: Mark
): number | null {
  const board = [...sourceBoard];
  const emptyIndices = getEmptyIndices(board);
  if (emptyIndices.length === 0) return null;

  const candidates = getNearbyCandidates(board, emptyIndices, gridSize);

  // Easy: mostly casual nearby moves, occasionally takes a win
  if (difficulty === 'easy') {
    if (Math.random() < 0.35) {
      const win = findImmediateWinningMove(board, candidates, gridSize, botMark);
      if (win !== null) return win;
    }
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  // Always check immediate win or block for Medium and Hard
  const immediateWin = findImmediateWinningMove(board, candidates, gridSize, botMark);
  if (immediateWin !== null) return immediateWin;

  const immediateBlock = findImmediateWinningMove(board, candidates, gridSize, humanMark);
  if (immediateBlock !== null) return immediateBlock;

  // Medium: tactical heuristic with occasional imperfection
  if (difficulty === 'medium') {
    if (Math.random() < 0.32) {
      return candidates[Math.floor(Math.random() * candidates.length)];
    }
  }

  // Hard on 3x3: optimal alpha-beta minimax
  if (gridSize === 3 && difficulty === 'hard') {
    if (emptyIndices.length === 9) {
      const openings = [0, 2, 4, 6, 8];
      return openings[Math.floor(Math.random() * openings.length)];
    }

    let bestScore = -Infinity;
    let bestMoves: number[] = [];

    for (const idx of emptyIndices) {
      board[idx] = botMark;
      const score = minimax3x3(board, 0, false, botMark, humanMark, -Infinity, Infinity);
      board[idx] = null;
      if (score > bestScore) {
        bestScore = score;
        bestMoves = [idx];
      } else if (score === bestScore) {
        bestMoves.push(idx);
      }
    }

    return bestMoves[Math.floor(Math.random() * bestMoves.length)];
  }

  // Heuristic threat & positional scoring for 6x6, 9x9, and Medium 3x3
  let bestScore = -Infinity;
  let bestMoves: number[] = [];

  for (const idx of candidates) {
    const score = evaluateCell(board, idx, gridSize, botMark, humanMark);
    if (score > bestScore) {
      bestScore = score;
      bestMoves = [idx];
    } else if (score === bestScore) {
      bestMoves.push(idx);
    }
  }

  return bestMoves[Math.floor(Math.random() * bestMoves.length)];
}
