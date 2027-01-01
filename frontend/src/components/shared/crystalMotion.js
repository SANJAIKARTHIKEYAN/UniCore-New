const STORAGE_KEY = 'unicore-ui-motion';
export const MOTION_EVENT = 'unicore:ui-motion';
function systemReduced() {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
export function motionEnabled() {
  let preference = 'on';
  try { preference = localStorage.getItem(STORAGE_KEY) || 'on'; } catch { /* Private browsing/storage restriction. */ }
  return !systemReduced() && document.documentElement.dataset.uiMotion !== 'off' && preference !== 'off';
}
function sync() {
  let saved = 'on';
  try { saved = localStorage.getItem(STORAGE_KEY) || 'on'; } catch { saved = document.documentElement.dataset.uiMotion || 'on'; }
  document.documentElement.dataset.uiMotion = !systemReduced() && saved !== 'off' ? 'on' : 'off';
  window.dispatchEvent(new Event(MOTION_EVENT));
}
export function setMotionEnabled(enabled) {
  document.documentElement.dataset.uiMotion = enabled && !systemReduced() ? 'on' : 'off';
  try { localStorage.setItem(STORAGE_KEY, enabled ? 'on' : 'off'); } catch { /* Session preference still works. */ }
  sync();
}
export function initializeMotion() {
  sync();
  const preference = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  preference?.addEventListener?.('change', sync);
}
