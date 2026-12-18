export type Match = 'plain' | 'straight' | 'half-drop';
export type WindowSpec = { name: string; coverage: number; drop: number; fullness: number; panels: number };
export type Project = { unit: 'cm' | 'in'; match: Match; width: number; repeat: number; phase: number; top: number; bottom: number; hem: number; seam: number; reserve: number; increment: number; supported: boolean; windows: WindowSpec[] };
export type Piece = { id: string; window: string; windowIndex: number; panel: number; widthIndex: number; length: number; start: number; end: number; gap: number; rawPhase: number | null; topPhase: number | null };
export type Panel = { id: string; window: string; windowIndex: number; panel: number; count: number; target: number; achieved: number; fullness: number; length: number };
export type Plan = { project: Project; pieces: Piece[]; panels: Panel[]; cuts: number; gaps: number; consumed: number; reserved: number; purchase: number; surplus: number; experimental: boolean };
export class PlanError extends Error { field: string; constructor(field: string, message: string) { super(message); this.field = field; } }
const near = (a: number, b = 0) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
export function mod(n: number, r: number): number { const m = ((n % r) + r) % r; return near(m, 0) || near(m, r) ? 0 : m; }
function numberIn(value: number, min: number, max: number, field: string, label: string, exclusive = false) {
  if (typeof value !== 'number' || !Number.isFinite(value) || (exclusive ? value <= min : value < min) || value > max) throw new PlanError(field, `${label} must be ${exclusive ? 'above' : 'at least'} ${min} and no more than ${max}. Length limits are in cm.`);
}
export function calculate(p: Project): Plan {
  if (!p || !['cm', 'in'].includes(p.unit)) throw new PlanError('unit', 'Choose centimetres or inches.');
  if (!['plain', 'straight', 'half-drop'].includes(p.match)) throw new PlanError('match', 'Choose a supported pattern type.');
  if (!p.supported) throw new PlanError('supported', 'Confirm that this fabric and construction fit the supported scope.');
  numberIn(p.width, 10, 1000, 'width', 'Usable fabric width');
  for (const key of ['top','bottom','hem','seam'] as const) numberIn(p[key], 0, 100, key, key);
  numberIn(p.reserve, 0, 1000, 'reserve', 'Purchase reserve');
  numberIn(p.increment, 0, 100, 'increment', 'Selling increment', true);
  if (p.width <= 2 * p.seam || p.width <= 2 * p.hem) throw new PlanError('width', 'Usable fabric width must exceed twice the joining allowance and twice the side-hem consumption.');
  if (p.match === 'plain') {
    if (p.repeat !== 0 || p.phase !== 0) throw new PlanError('repeat', 'Plain cloth uses zero repeat and zero motif phase.');
  } else {
    numberIn(p.repeat, 0, 1000, 'repeat', 'Full vertical repeat', true);
    numberIn(p.phase, 0, p.repeat, 'phase', 'Finished-top motif phase');
    if (p.phase >= p.repeat) throw new PlanError('phase', 'Motif phase must be smaller than the full repeat.');
  }
  if (!Array.isArray(p.windows) || p.windows.length < 1 || p.windows.length > 3) throw new PlanError('windows', 'Use between one and three windows.');
  const pieces: Piece[] = [], panels: Panel[] = [];
  let cursor = 0, cuts = 0, gaps = 0;
  p.windows.forEach((w, wi) => {
    if (typeof w.name !== 'string' || !w.name.trim() || w.name.length > 50) throw new PlanError(`w${wi}-name`, 'Give each window a name of 1–50 characters.');
    numberIn(w.coverage, 0, 2000, `w${wi}-coverage`, 'Window coverage', true);
    numberIn(w.drop, 0, 2000, `w${wi}-drop`, 'Finished drop', true);
    numberIn(w.fullness, 1, 4, `w${wi}-fullness`, 'Fullness');
    if (![1,2].includes(w.panels)) throw new PlanError(`w${wi}-panels`, 'Choose a single panel or equal pair.');
    const target = w.coverage * w.fullness / w.panels;
    const rawCount = (target + 2 * p.hem - 2 * p.seam) / (p.width - 2 * p.seam);
    const count = Math.max(1, Math.ceil(rawCount - 1e-10));
    if (pieces.length + count * w.panels > 50) throw new PlanError(`w${wi}-coverage`, 'This project needs more than 50 full-width cuts. Reduce its size or plan separate batches.');
    const achieved = count * p.width - 2 * p.seam * (count - 1) - 2 * p.hem;
    const length = w.drop + p.top + p.bottom;
    for (let panel = 1; panel <= w.panels; panel++) {
      panels.push({ id: `W${wi+1}-P${panel}`, window: w.name.trim(), windowIndex: wi, panel, count, target, achieved, fullness: achieved * w.panels / w.coverage, length });
      for (let widthIndex = 1; widthIndex <= count; widthIndex++) {
        const topPhase = p.match === 'plain' ? null : mod(p.phase + (p.match === 'half-drop' && widthIndex % 2 === 0 ? p.repeat / 2 : 0), p.repeat);
        const rawPhase = topPhase === null ? null : mod(topPhase - p.top, p.repeat);
        const gap = rawPhase === null ? 0 : mod(rawPhase - mod(cursor, p.repeat), p.repeat);
        const start = cursor + gap, end = start + length;
        pieces.push({ id: `W${wi+1}-P${panel}-${String(widthIndex).padStart(2,'0')}`, window: w.name.trim(), windowIndex: wi, panel, widthIndex, length, start, end, gap, rawPhase, topPhase });
        cursor = end; cuts += length; gaps += gap;
      }
    }
  });
  const reserved = cursor + p.reserve;
  const purchase = Math.ceil(reserved / p.increment - 1e-10) * p.increment;
  return { project: p, pieces, panels, cuts, gaps, consumed: cursor, reserved, purchase, surplus: purchase - reserved, experimental: p.match === 'half-drop' };
}
export const example: Project = { unit:'cm', match:'straight', width:137, repeat:64, phase:0, top:10, bottom:20, hem:4, seam:1.5, reserve:30, increment:25, supported:true, windows:[{name:'Living room',coverage:160,drop:220,fullness:2,panels:2},{name:'Reading nook',coverage:90,drop:180,fullness:1.8,panels:1}] };
export function defaultProject(): Project { return structuredClone(example); }
