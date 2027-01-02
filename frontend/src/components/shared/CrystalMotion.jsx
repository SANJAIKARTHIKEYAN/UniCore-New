import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motionEnabled, setMotionEnabled, MOTION_EVENT } from './crystalMotionUtils.js';

export function MotionSwitch() {
  const [enabled, setEnabled] = useState(motionEnabled);
  useEffect(() => {
    const sync = () => setEnabled(motionEnabled());
    window.addEventListener(MOTION_EVENT, sync);
    return () => window.removeEventListener(MOTION_EVENT, sync);
  }, []);
  return (
    <button type="button" className="crystal-motion-switch" role="switch"
      aria-label="Animation and background motion" aria-checked={enabled}
      title={enabled ? 'Pause animations' : 'Enable animations (respects system motion preference)'}
      onClick={() => setMotionEnabled(!enabled)}>
      <span className="crystal-switch-track" aria-hidden="true"><span /></span>
      <span className="crystal-switch-label">Motion</span>
    </button>
  );
}

/* The original value always remains in the accessibility tree and in React.
 * Only the aria-hidden visual overlay counts up, never the underlying data. */
export function CountUp({ value }) {
  const root = useRef(null);
  const display = useRef(null);
  const full = value == null ? '—' : String(value);
  useLayoutEffect(() => {
    const host = root.current;
    const visual = display.current;
    if (!host || !visual || !motionEnabled() || typeof requestAnimationFrame !== "function") return;
    const match = /^(-?(?:\d+|\d{1,3}(?:,\d{3})+))(\.\d+)?(%?)$/.exec(full);
    if (!match) return;
    const target = Number(match[1].replace(/,/g, '') + (match[2] || ''));
    if (!Number.isFinite(target) || target === 0) return;
    const decimalPlaces = match[2] ? match[2].length - 1 : 0;
    const formatted = number => {
      const value = number.toFixed(decimalPlaces);
      const [integer, decimals] = value.split('.');
      const grouped = match[1].includes(',') ? integer.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : integer;
      return grouped + (decimals == null ? '' : '.' + decimals) + match[3];
    };
    let frame = 0;
    let start;
    const stop = () => {
      cancelAnimationFrame(frame);
      host.removeAttribute('data-counting');
      visual.textContent = '';
    };
    const tick = now => {
      if (!motionEnabled()) { stop(); return; }
      start ??= now;
      const fraction = Math.min(1, (now - start) / 800);
      if (fraction === 1) { stop(); return; }
      const eased = 1 - Math.pow(1 - fraction, 3);
      visual.textContent = formatted(target * eased);
      frame = requestAnimationFrame(tick);
    };
    visual.textContent = formatted(0);
    host.setAttribute('data-counting', '');
    frame = requestAnimationFrame(tick);
    window.addEventListener(MOTION_EVENT, stop);
    return () => { window.removeEventListener(MOTION_EVENT, stop); stop(); };
  }, [full]);
  return <span ref={root} className="crystal-count"><span className="crystal-count-final">{full}</span><span ref={display} aria-hidden="true" className="crystal-count-visual" /></span>;
}
