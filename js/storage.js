const KEY = 'results';

export function getResults() {
  try { 
    const save = JSON.parse(localStorage.getItem(KEY)); 
    return Array.isArray(save) ? save : [];
  } catch { return []; }
}

export function saveResult(result) {
  const results = [...getResults(), result].slice(-12);
  localStorage.setItem(KEY, JSON.stringify(results));
  return results;
}

export function clearResults() { localStorage.removeItem(KEY); }
