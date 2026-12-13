/* Small networks and matrices for the interactive models. Pure functions, row vectors as in the course: z = xW + b. */

export const ACT = {
  relu: { g: z => Math.max(0, z), d: z => (z > 0 ? 1 : 0) },
  sigmoid: { g: z => 1 / (1 + Math.exp(-z)), d: z => { const s = 1 / (1 + Math.exp(-z)); return s * (1 - s); } },
  tanh: { g: Math.tanh, d: z => 1 - Math.tanh(z) ** 2 },
  linear: { g: z => z, d: () => 1 }
};

// One example through a network. Ws[l][i][j] connects neuron i of layer l to neuron j of layer l + 1.
export function forward(x, Ws, act, bs) {
  const hs = [x], zs = [];
  Ws.forEach((W, l) => {
    const z = W[0].map((_, j) => W.reduce((s, row, i) => s + hs[l][i] * row[j], bs ? bs[l][j] : 0));
    zs.push(z); hs.push(z.map(act.g));
  });
  return { hs, zs, y: hs[hs.length - 1] };
}

// Error signals and gradients for the squared error. Bs replaces the transposed weights on the way back.
export function backward({ hs, zs, y }, y0, Ws, act, Bs) {
  const D = [];
  for (let l = Ws.length - 1; l >= 0; l--) D[l] = zs[l].map((z, j) => act.d(z) * (l === Ws.length - 1 ? y[j] - y0[j] : D[l + 1].reduce((s, d, k) => s + d * (Bs ? Bs[l + 1][k][j] : Ws[l + 1][j][k]), 0)));
  return { deltas: D, grads: Ws.map((W, l) => W.map((row, i) => row.map((_, j) => hs[l][i] * D[l][j]))) };
}

export const update = (Ws, grads, eta) => Ws.map((W, l) => W.map((row, i) => row.map((w, j) => w - eta * grads[l][i][j])));

// Two-dimensional inputs, one tanh hidden layer, one logistic output, trained with cross-entropy.
export function newNet(n, r) {
  return { n, w: Array.from({ length: n }, () => [r.n() * .8, r.n() * .8, r.n() * .4]), v: Array.from({ length: n }, () => r.n() * .5), c: 0 };
}
export const predict = (net, a, b) => 1 / (1 + Math.exp(-net.w.reduce((s, [p, q, t], k) => s + net.v[k] * Math.tanh(p * a + q * b + t), net.c)));
export function trainNet(net, pts, steps, eta) {
  let { w, v, c } = net; w = w.map(x => [...x]); v = [...v];
  for (let s = 0; s < steps; s++) {
    const gw = w.map(() => [0, 0, 0]), gv = v.map(() => 0); let gc = 0;
    for (const [a, b, t] of pts) {
      const h = w.map(([p, q, u]) => Math.tanh(p * a + q * b + u));
      const d = 1 / (1 + Math.exp(-h.reduce((m, x, k) => m + x * v[k], c))) - t;
      gc += d;
      h.forEach((x, k) => { gv[k] += d * x; const e = d * v[k] * (1 - x * x); gw[k][0] += e * a; gw[k][1] += e * b; gw[k][2] += e; });
    }
    const m = eta / pts.length;
    c -= m * gc; w.forEach((x, k) => { v[k] -= m * gv[k]; x[0] -= m * gw[k][0]; x[1] -= m * gw[k][1]; x[2] -= m * gw[k][2]; });
  }
  return { n: net.n, w, v, c };
}

// Learning a tanh teacher with back-propagation, feedback alignment, or a frozen hidden layer.
export function alignmentRun(mode, r, { steps = 6000, eta = .02, every = 150 } = {}) {
  const I = 5, H = 12, O = 3, act = ACT.tanh, mat = (a, b, s) => Array.from({ length: a }, () => Array.from({ length: b }, () => s * r.n()));
  const T = [mat(I, 8, .9), mat(8, O, .6)], B = mat(O, H, .5);
  let Ws = [mat(I, H, .15), mat(H, O, .15)];
  const out = x => forward(x, T, act).hs[1].reduce((y, h, i) => y.map((v, j) => v + h * T[1][i][j]), [0, 0, 0]);
  const test = Array.from({ length: 60 }, () => Array.from({ length: I }, () => r.n())).map(x => [x, out(x)]);
  const run = x => { const f = forward(x, [Ws[0]], act); return { h: f.y, z: f.zs[0], y: Ws[1][0].map((_, j) => f.y.reduce((s, h, i) => s + h * Ws[1][i][j], 0)) }; };
  const err = () => test.reduce((s, [x, t]) => s + run(x).y.reduce((m, v, j) => m + (v - t[j]) ** 2, 0), 0) / test.reduce((s, [, t]) => s + t.reduce((m, v) => m + v * v, 0), 0);
  const angle = () => { let dot = 0, a = 0, b = 0; for (let i = 0; i < H; i++) for (let j = 0; j < O; j++) { dot += Ws[1][i][j] * B[j][i]; a += Ws[1][i][j] ** 2; b += B[j][i] ** 2; } return Math.acos(dot / Math.sqrt(a * b)) * 180 / Math.PI; };
  const log = [[0, err(), angle()]];
  for (let s = 1; s <= steps; s++) {
    const x = Array.from({ length: I }, () => r.n()), t = out(x), { h, z, y } = run(x), d2 = y.map((v, j) => v - t[j]);
    const d1 = z.map((v, i) => act.d(v) * d2.reduce((m, e, j) => m + e * (mode === "fa" ? B[j][i] : Ws[1][i][j]), 0));
    Ws = [mode === "shallow" ? Ws[0] : Ws[0].map((row, i) => row.map((w, j) => w - eta * x[i] * d1[j])), Ws[1].map((row, i) => row.map((w, j) => w - eta * h[i] * d2[j]))];
    if (s % every === 0) log.push([s, err(), angle()]);
  }
  return log;
}

// Eigenvalues and eigenvectors of a symmetric matrix (Jacobi), largest first. vectors[k] belongs to values[k].
export function eigen(M) {
  const n = M.length, A = M.map(r => [...r]), V = A.map((_, i) => A.map((__, j) => +(i === j)));
  for (let sweep = 0; sweep < 60; sweep++) {
    let off = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += A[i][j] ** 2;
    if (off < 1e-18) break;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      if (Math.abs(A[p][q]) < 1e-14) continue;
      const t = .5 * Math.atan2(2 * A[p][q], A[q][q] - A[p][p]), c = Math.cos(t), s = Math.sin(t);
      for (let k = 0; k < n; k++) { const a = A[k][p], b = A[k][q]; A[k][p] = c * a - s * b; A[k][q] = s * a + c * b; }
      for (let k = 0; k < n; k++) { const a = A[p][k], b = A[q][k]; A[p][k] = c * a - s * b; A[q][k] = s * a + c * b; }
      for (let k = 0; k < n; k++) { const a = V[k][p], b = V[k][q]; V[k][p] = c * a - s * b; V[k][q] = s * a + c * b; }
    }
  }
  const order = A.map((_, i) => i).sort((a, b) => A[b][b] - A[a][a]);
  return { values: order.map(i => A[i][i]), vectors: order.map(i => V.map(r => r[i])) };
}

export function covariance(X) {
  const n = X.length, m = X[0].map((_, j) => X.reduce((s, r) => s + r[j], 0) / n);
  return { mean: m, C: m.map((_, i) => m.map((__, j) => X.reduce((s, r) => s + (r[i] - m[i]) * (r[j] - m[j]), 0) / (n - 1))) };
}
