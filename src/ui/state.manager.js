/**
 * state.manager.js — Merkezi durum yönetimi (Observer / Pub-Sub).
 * Durum noktalı yollarla ('trip.distance') okunur/yazılır. Değer değişmediyse bildirim gitmez.
 * Birden çok değişiklik update() ile tek bildirimde toplanır.
 */

export const getPath = (obj, path) =>
  path.split('.').reduce((acc, key) => (acc == null ? undefined : acc[key]), obj);

export function setPath(obj, path, value) {
  const keys = path.split('.');
  const last = keys.pop();
  let target = obj;
  for (const k of keys) {
    if (typeof target[k] !== 'object' || target[k] === null) target[k] = {};
    target = target[k];
  }
  target[last] = value;
}

const isSame = (a, b) =>
  a === b || (typeof a === 'object' && a !== null && b !== null && JSON.stringify(a) === JSON.stringify(b));

export function createStore(initial) {
  const state = structuredClone(initial);
  const subscribers = new Set();   // { prefix: string|null, fn }

  function notify(changed) {
    subscribers.forEach(({ prefix, fn }) => {
      const relevant = !prefix ||
        changed.some(c => c === prefix || c.startsWith(prefix + '.') || prefix.startsWith(c + '.'));
      if (relevant) fn(state, changed);
    });
  }

  /** { 'yol': değer, ... } uygular; en az bir değişiklik olduysa true döner. */
  function update(changes) {
    const changed = [];
    for (const [path, value] of Object.entries(changes)) {
      if (isSame(getPath(state, path), value)) continue;
      setPath(state, path, value);
      changed.push(path);
    }
    if (changed.length) notify(changed);
    return changed.length > 0;
  }

  return {
    get state() { return state; },
    get: (path) => getPath(state, path),
    set: (path, value) => update({ [path]: value }),
    update,
    /** subscribe(fn) ya da subscribe('trip', fn). Abonelikten çıkış fonksiyonu döner. */
    subscribe(a, b) {
      const sub = typeof a === 'function' ? { prefix: null, fn: a } : { prefix: a, fn: b };
      subscribers.add(sub);
      return () => subscribers.delete(sub);
    }
  };
}
