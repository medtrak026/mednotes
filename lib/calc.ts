// Calculator rules: safe evaluation (no eval), standard key behaviour and number formatting.
export type Edit = { text: string; pos: number; end: number };

const FUNCS = ['sin⁻¹', 'cos⁻¹', 'tan⁻¹', 'sin', 'cos', 'tan', 'ln', 'log', 'abs', '√'];
const OPS = '+−×÷^';
const TOKEN = new RegExp(`(\\d+\\.?\\d*|\\.\\d+)|(${FUNCS.join('|')})|([+−×÷^%²()πe])`, 'gy');
const FUNC_END = new RegExp(`(${FUNCS.join('|')})\\($`);
const VALUE_END = /[\d.)%²πe]$/;

export function evaluate(expr: string, rad: boolean): number | null {
  let src = expr.replace(/[+−×÷^(]+$/, '');
  if (!src) return null;
  if (/\.\d*\./.test(src)) return NaN; // two decimal points in one number
  src += ')'.repeat(Math.max(0, src.split('(').length - src.split(')').length));
  const tokens: string[] = [];
  TOKEN.lastIndex = 0;
  let read = 0;
  for (let m = TOKEN.exec(src); m; m = TOKEN.exec(src)) { tokens.push(m[0]); read = TOKEN.lastIndex; }
  if (read !== src.length) return NaN;

  let i = 0;
  let percent = false; // was the last term a plain percentage?
  const peek = () => tokens[i];
  const angle = rad ? 1 : Math.PI / 180;
  const tidy = (v: number) => (Math.abs(v) < 1e-12 ? 0 : v);
  const apply: Record<string, (v: number) => number> = {
    sin: (v) => tidy(Math.sin(v * angle)), cos: (v) => tidy(Math.cos(v * angle)),
    tan: (v) => (Math.abs(Math.cos(v * angle)) < 1e-12 ? NaN : tidy(Math.tan(v * angle))),
    'sin⁻¹': (v) => Math.asin(v) / angle, 'cos⁻¹': (v) => Math.acos(v) / angle, 'tan⁻¹': (v) => Math.atan(v) / angle,
    ln: Math.log, log: Math.log10, abs: Math.abs, '√': Math.sqrt,
  };

  function primary(): number {
    const t = tokens[i++];
    if (t === undefined) return NaN;
    if (t === 'π') return Math.PI;
    if (t === 'e') return Math.E;
    if (t === '(') { const v = sum(); if (tokens[i++] !== ')') return NaN; return v; }
    if (apply[t]) return peek() === '(' ? apply[t](primary()) : NaN;
    return /^[\d.]/.test(t) ? Number(t) : NaN;
  }
  function postfix(): number {
    let v = primary();
    percent = false;
    while (peek() === '²' || peek() === '%') {
      if (tokens[i++] === '²') v *= v;
      else { v /= 100; percent = true; }
    }
    return v;
  }
  function power(): number {
    const base = postfix();
    if (peek() !== '^') return base;
    i++;
    const v = Math.pow(base, unary());
    percent = false;
    return v;
  }
  function unary(): number {
    if (peek() === '−') { i++; return -unary(); }
    return power();
  }
  function product(): number {
    let v = unary();
    for (;;) {
      const t = peek();
      if (t === '×' || t === '÷') { i++; const r = unary(); v = t === '×' ? v * r : v / r; percent = false; }
      else if (t !== undefined && !'+−)^%²'.includes(t)) { v *= unary(); percent = false; } // 2π, 3(4)
      else return v;
    }
  }
  function sum(): number {
    let v = product();
    while (peek() === '+' || peek() === '−') {
      const op = tokens[i++];
      let r = product();
      if (percent) r *= v; // 200+10% = 220, like a phone calculator
      v = op === '+' ? v + r : v - r;
      percent = false;
    }
    return v;
  }
  const out = sum();
  return i === tokens.length ? out : NaN;
}

/** A result written so it can be typed back into the calculator. */
export function toText(v: number): string {
  return String(Number(v.toPrecision(12))).replace(/e\+?(-?\d+)/, '×10^$1').replace(/-/g, '−');
}

export const group = (s: string) => s.replace(/(?<![\d.])\d{4,}/g, (n) => n.replace(/\B(?=(\d{3})+$)/g, ','));
export const rawIndex = (shown: string, at: number) => at - (shown.slice(0, at).match(/,/g)?.length ?? 0);
export function shownIndex(shown: string, raw: number) {
  let i = 0;
  for (let seen = 0; i < shown.length && seen < raw; i++) if (shown[i] !== ',') seen++;
  return i;
}

/** What the expression becomes when a key is pressed at the cursor. */
export function press({ text, pos, end }: Edit, key: string): Edit {
  let left = text.slice(0, pos);
  let right = text.slice(Math.max(pos, end));
  const same = { text, pos, end };
  const done = (add: string) => ({ text: left + add + right, pos: (left + add).length, end: (left + add).length });

  if (OPS.includes(key)) {
    left = left.replace(/[+−×÷^]+$/, '');
    right = right.replace(/^[+−×÷^]+/, '');
    if ((!left || left.endsWith('(')) && key !== '−') return same;
    return done(key);
  }
  if (key === 'neg') {
    // Makes the number at the cursor negative or positive; with no number yet, the next one.
    const number = left.match(/[\d.πe²%]*$/)![0];
    const before = left.slice(0, left.length - number.length);
    if (/(^|[+−×÷^(])−$/.test(before)) left = before.slice(0, -1) + number;
    else if (!before || /[+−×÷^(]$/.test(before)) left = `${before}−${number}`;
    else return same;
    return done('');
  }
  if (key === '()') {
    const open = left.split('(').length - left.split(')').length;
    return done(open > 0 && VALUE_END.test(left) ? ')' : '(');
  }
  if (key === '.') {
    const number = (left.match(/[\d.]*$/)![0]) + (right.match(/^[\d.]*/)![0]);
    if (number.includes('.')) return same;
    return done(/\d$/.test(left) ? '.' : '0.');
  }
  if (key === '%' || key === '²') return VALUE_END.test(left) && !left.endsWith(key) ? done(key) : same;
  return done(key);
}

export function backspace({ text, pos, end }: Edit): Edit {
  if (end > pos) return { text: text.slice(0, pos) + text.slice(end), pos, end: pos };
  if (!pos) return { text, pos, end };
  const left = text.slice(0, pos);
  const size = left.match(FUNC_END)?.[0].length ?? 1; // "sin(" goes in one tap
  return { text: left.slice(0, -size) + text.slice(pos), pos: pos - size, end: pos - size };
}
