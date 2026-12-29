// Loaded in <head>, before anything is drawn, so the page never flashes the wrong colours.
// The visitor's last choice wins. Without one, follow the system setting.
(() => {
  let saved = null;
  try { saved = localStorage.getItem('theme'); } catch { /* storage is blocked */ }
  const system = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  document.documentElement.dataset.theme = saved === 'light' || saved === 'dark' ? saved : system;
})();
