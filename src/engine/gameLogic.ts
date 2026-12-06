import type { BotDifficulty, CellValue, GridSize, Mark, WinResult } from '../types/game';

export function getWinLength(gridSize: GridSize): number {
  if (gridSize === 3) return 3;
  if (gridSize === 6) return 4;
  return 5;
}

export function createEmptyBoard(gridSize: GridSize): CellValue[] {
  return Array<CellValue>(gridSize * gridSize).fill(null);
}

export function formatCoord(index: number, gridSize: GridSize): string {
  const row = Math.floor(index / gridSize);
  const col = index % gridSize;
  const colLetter = String.fromCharCode(65 + col);
  return `${colLetter}${row + 1}`;
}

export function checkWinner(board: CellValue[], gridSize: GridSize): WinResult | null {
  const needed = getWinLength(gridSize);
  const directions: ReadonlyArray<readonly [number, number]> = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];

  for (let row = 0; row < gridSize; row++) {
    for (let col = 0; col < gridSize; col++) {
      const startIdx = row * gridSize + col;
      const mark = board[startIdx];
      if (!mark) continue;

      for (const [dr, dc] of directions) {
        const endR = row + (needed - 1) * dr;
        const endC = col + (needed - 1) * dc;
        if (endR < 0 || endR >= gridSize || endC < 0 || endC >= gridSize) {
          continue;
        }

        const line: number[] = [startIdx];
        let matched = true;
        for (let step = 1; step < needed; step++) {
          const r = row + step * dr;
          const c = col + step * dc;
          const idx = r * gridSize + c;
          if (board[idx] !== mark) {
            matched = false;
            break;
          }
          line.push(idx);
        }

        if (matched) {
          return { winner: mark, line, reason: 'line' };
        }
      }
    }
  }

  return null;
}

export function checkMarkWin(board: CellValue[], gridSize: GridSize, mark: Mark): number[] | null {
  const res = checkWinner(board, gridSize);
  if (res && res.winner === mark) return res.line;
  return null;
}

export function isBoardFull(board: CellValue[]): boolean {
  return board.every((cell) => cell !== null);
}

export function calculateMatchPoints(
  outcome: 'win' | 'loss' | 'draw',
  gridSize: GridSize,
  difficulty: BotDifficulty,
  streakAfter: number,
  isLocalPvP: boolean
): number {
  if (outcome === 'loss') return 0;
  if (outcome === 'draw') return 15;

  const gridBonus = gridSize === 3 ? 50 : gridSize === 6 ? 85 : 130;
  const diffMultiplier = isLocalPvP
    ? 1.0
    : difficulty === 'easy'
      ? 1.0
      : difficulty === 'medium'
        ? 1.35
        : 1.85;
  const streakBonus = Math.min(streakAfter * 15, 120);

  return Math.round(gridBonus * diffMultiplier + streakBonus);
}

export function getBotLabel(difficulty: BotDifficulty): string {
  switch (difficulty) {
    case 'easy':
      return 'Scout Bot';
    case 'medium':
      return 'Tactician Bot';
    case 'hard':
      return 'Grandmaster Bot';
  }
}
