// random.js
export function createRng(seed) {
  let a = (seed >>> 0) || 0;

  function next() {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  function int(min, max) {
    return min + Math.floor(next() * (max - min + 1));
  }

  function range(min, max) {
    return min + next() * (max - min);
  }

  function pick(array) {
    if (!array || array.length === 0) return undefined;
    return array[int(0, array.length - 1)];
  }

  return { next, int, range, pick };
}
