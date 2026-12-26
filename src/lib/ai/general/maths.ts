type Vars = Record<string, number>;

const RAD = Math.PI / 180;

function factorial(n: number) {
  if (!Number.isInteger(n) || n < 0 || n > 170) return NaN;
  let out = 1;
  for (let i = 2; i <= n; i++) out *= i;
  return out;
}

const FUNCTIONS: Record<string, (...args: number[]) => number> = {
  sqrt: Math.sqrt,
  cbrt: Math.cbrt,
  abs: Math.abs,
  exp: Math.exp,
  ln: Math.log,
  log: Math.log10,
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  asin: Math.asin,
  acos: Math.acos,
  atan: Math.atan,
  sinh: Math.sinh,
  cosh: Math.cosh,
  tanh: Math.tanh,
  sind: (x) => Math.sin(x * RAD),
  cosd: (x) => Math.cos(x * RAD),
  tand: (x) => Math.tan(x * RAD),
  asind: (x) => Math.asin(x) / RAD,
  acosd: (x) => Math.acos(x) / RAD,
  atand: (x) => Math.atan(x) / RAD,
  fact: factorial,
  ncr: (n, r) => factorial(n) / (factorial(r) * factorial(n - r)),
};

const ARITY: Record<string, number> = { ncr: 2 };

export function evaluate(source: string, vars: Vars = {}): number {
  if (source.length > 400) return NaN;
  const tokens = source.replace(/[−–]/g, "-").replace(/×/g, "*").replace(/÷/g, "/").match(/\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|[a-zA-Z]+|[-+*/^(),]|\S/g) ?? [];
  let at = 0;
  const peek = () => tokens[at];
  const take = (t: string) => peek() === t && Boolean(++at);
  const need = (t: string) => {
    if (!take(t)) throw new Error("syntax");
  };

  function sum(): number {
    let value = product();
    for (;;) {
      if (take("+")) value += product();
      else if (take("-")) value -= product();
      else return value;
    }
  }

  function product(): number {
    let value = signed();
    for (;;) {
      if (take("*")) value *= signed();
      else if (take("/")) value /= signed();
      else return value;
    }
  }

  function signed(): number {
    if (take("-")) return -signed();
    if (take("+")) return signed();
    return power();
  }

  function power(): number {
    const base = atom();
    if (!take("^")) return base;
    const exponent = signed();
    if (base < 0 && !Number.isInteger(exponent)) {
      const root = Math.round(1 / exponent);
      if (root % 2 !== 0 && Math.abs(1 / exponent - root) < 1e-9) return -Math.pow(-base, exponent);
    }
    return Math.pow(base, exponent);
  }

  function atom(): number {
    const token = tokens[at++];
    if (token === undefined) throw new Error("syntax");
    if (/^\d/.test(token)) return Number(token);
    if (token === "(") {
      const value = sum();
      need(")");
      return value;
    }
    if (!/^[a-zA-Z]+$/.test(token)) throw new Error("syntax");
    if (Object.hasOwn(vars, token)) return vars[token];
    const name = token.toLowerCase();
    if (name === "pi") return Math.PI;
    if (name === "e") return Math.E;
    if (!Object.hasOwn(FUNCTIONS, name)) throw new Error("syntax");
    need("(");
    const args = [sum()];
    while (take(",")) args.push(sum());
    need(")");
    if (args.length !== (ARITY[name] ?? 1)) throw new Error("syntax");
    return FUNCTIONS[name](...args);
  }

  try {
    const value = sum();
    return at === tokens.length ? value : NaN;
  } catch {
    return NaN;
  }
}

export type Check = { kind: "value" | "equal" | "derivative"; left: string; right: string; variable: string | null };

function tolerance(printed: string) {
  const m = /^[-−]?(\d+)(?:\.(\d+))?(?:[eE]([+-]?\d+))?$/.exec(printed.trim());
  if (!m) return null;
  const scale = 10 ** Number(m[3] ?? 0);
  if (m[2]) return 0.5000001 * 10 ** -m[2].length * scale;
  const zeros = /[1-9](0+)$/.exec(m[1])?.[1].length ?? 0;
  if (zeros === 1 && m[1].length > 3) return 0.5000001 * 10 * scale;
  return 0.5000001 * 10 ** (zeros > 1 ? zeros - 1 : 0) * scale;
}

function close(a: number, b: number, slack = 1e-6) {
  return Math.abs(a - b) <= slack * Math.max(1, Math.abs(a), Math.abs(b));
}

const SAMPLES = [0.37, 0.83, 1.29, 2.17, -0.61, -1.73, 3.41];

export function holds(check: Check): boolean {
  if (check.kind === "value") {
    const left = evaluate(check.left);
    const right = evaluate(check.right);
    if (!Number.isFinite(left) || !Number.isFinite(right)) return false;
    const slack = tolerance(check.right);
    if (slack === null) return close(left, right);
    const exact = close(left, right, 1e-9);
    return exact || (!Number.isInteger(Number(left.toFixed(9))) && Math.abs(left - right) <= slack);
  }
  const name = check.variable?.trim() || "x";
  if (!/^[a-zA-Z]$/.test(name)) return false;
  let compared = 0;
  for (const x of SAMPLES) {
    const right = evaluate(check.right, { [name]: x });
    const h = 1e-4;
    const left =
      check.kind === "equal"
        ? evaluate(check.left, { [name]: x })
        : (evaluate(check.left, { [name]: x + h }) - evaluate(check.left, { [name]: x - h })) / (2 * h);
    if (!Number.isFinite(left) || !Number.isFinite(right)) continue;
    if (!close(left, right, check.kind === "equal" ? 1e-6 : 1e-4)) return false;
    compared++;
  }
  return compared >= 2;
}
