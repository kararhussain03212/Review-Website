function hashString(input: string): number {
  let hash = 7;
  for (let i = 0; i < input.length; i++) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function mulberry32(seed: number) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const GRID = 21;
const FINDER_SIZE = 7;

function isFinderZone(row: number, col: number) {
  const inTopLeft = row < FINDER_SIZE && col < FINDER_SIZE;
  const inTopRight = row < FINDER_SIZE && col >= GRID - FINDER_SIZE;
  const inBottomLeft = row >= GRID - FINDER_SIZE && col < FINDER_SIZE;
  return inTopLeft || inTopRight || inBottomLeft;
}

function finderPattern(row: number, col: number, originRow: number, originCol: number) {
  const r = row - originRow;
  const c = col - originCol;
  if (r < 0 || r >= FINDER_SIZE || c < 0 || c >= FINDER_SIZE) return false;
  const isBorder = r === 0 || r === FINDER_SIZE - 1 || c === 0 || c === FINDER_SIZE - 1;
  const isCore = r >= 2 && r <= 4 && c >= 2 && c <= 4;
  return isBorder || isCore;
}

export function buildQrMatrix(seedInput: string): boolean[][] {
  const rand = mulberry32(hashString(seedInput));
  const matrix: boolean[][] = [];

  for (let row = 0; row < GRID; row++) {
    const rowCells: boolean[] = [];
    for (let col = 0; col < GRID; col++) {
      if (isFinderZone(row, col)) {
        const cell =
          finderPattern(row, col, 0, 0) ||
          finderPattern(row, col, 0, GRID - FINDER_SIZE) ||
          finderPattern(row, col, GRID - FINDER_SIZE, 0);
        rowCells.push(cell);
      } else {
        rowCells.push(rand() > 0.56);
      }
    }
    matrix.push(rowCells);
  }

  return matrix;
}

interface QrPreviewProps {
  value: string;
  size?: number;
  className?: string;
  svgRef?: React.Ref<SVGSVGElement>;
}

export function QrPreview({ value, size = 200, className, svgRef }: QrPreviewProps) {
  const matrix = buildQrMatrix(value);
  const cell = size / GRID;

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${size} ${size}`}
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label="QR code preview"
    >
      <rect width={size} height={size} fill="white" rx={12} />
      {matrix.map((rowCells, row) =>
        rowCells.map((filled, col) =>
          filled ? (
            <rect
              key={`${row}-${col}`}
              x={col * cell}
              y={row * cell}
              width={cell + 0.5}
              height={cell + 0.5}
              fill="black"
            />
          ) : null
        )
      )}
    </svg>
  );
}
