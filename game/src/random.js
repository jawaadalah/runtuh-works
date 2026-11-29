// random.js — one job: a seeded RNG so every screenshot scene is exact.
// Mulberry32: small, deterministic, no Math.random in shot scenes.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick an item from an array with the seeded RNG.
export function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

// A jitter in [-amount, +amount], for hand-placed-looking builds.
export function jitter(rng, amount) {
  return (rng() * 2 - 1) * amount;
}
