// In-place radix-2 FFT (length must be a power of two) and a square 2-D version.
export function fft(re, im, inverse = false) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = ((inverse ? 2 : -2) * Math.PI) / len;
    for (let k = 0; k < len / 2; k++) {
      const c = Math.cos(ang * k), s = Math.sin(ang * k);
      for (let a = k; a < n; a += len) {
        const b = a + len / 2;
        const tr = re[b] * c - im[b] * s, ti = re[b] * s + im[b] * c;
        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
      }
    }
  }
  if (inverse) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
}

export function fft2(re, im, n, inverse = false) {
  const r = new Float64Array(n), m = new Float64Array(n);
  for (let pass = 0; pass < 2; pass++) for (let a = 0; a < n; a++) {
    for (let b = 0; b < n; b++) { const i = pass ? b * n + a : a * n + b; r[b] = re[i]; m[b] = im[i]; }
    fft(r, m, inverse);
    for (let b = 0; b < n; b++) { const i = pass ? b * n + a : a * n + b; re[i] = r[b]; im[i] = m[b]; }
  }
}
