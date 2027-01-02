import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { CountUp, MotionSwitch } from '../components/shared/CrystalMotion.jsx';
import { setMotionEnabled } from '../components/shared/crystalMotionUtils.js';

describe('Academic Crystal motion preference', () => {
  let frames;
  let serial;
  beforeEach(() => {
    localStorage.removeItem('unicore-ui-motion');
    document.documentElement.dataset.uiMotion = 'on';
    frames = new Map(); serial = 0;
    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches:false })));
    vi.stubGlobal('requestAnimationFrame', vi.fn(cb => { frames.set(++serial,cb); return serial; }));
    vi.stubGlobal('cancelAnimationFrame', vi.fn(id => frames.delete(id)));
  });
  afterEach(() => {
    cleanup(); vi.unstubAllGlobals();
    localStorage.removeItem('unicore-ui-motion');
    delete document.documentElement.dataset.uiMotion;
  });
  function frame(now) {
    act(() => {
      const pending = [...frames.values()]; frames.clear();
      pending.forEach(fn => fn(now));
    });
  }
  it('counts visually while keeping the real value in the DOM and accessibility tree', () => {
    const {container} = render(<CountUp value="89.5%" />);
    const root=container.querySelector('.crystal-count');
    expect(screen.getByText('89.5%')).toBeInTheDocument();
    expect(root).toHaveAttribute('data-counting');
    const visual=root.querySelector('.crystal-count-visual');
    expect(visual).toHaveAttribute('aria-hidden','true');
    expect(visual).toHaveTextContent('0.0%');
    frame(10); frame(410);
    expect(parseFloat(visual.textContent)).toBeGreaterThan(0);
    expect(parseFloat(visual.textContent)).toBeLessThan(89.5);
    frame(810);
    expect(root).not.toHaveAttribute('data-counting');
    expect(screen.getByText('89.5%')).toBeInTheDocument();
  });
  it('persists the switch preference, stops active counts and still displays final values', () => {
    const {container, unmount} = render(<><MotionSwitch/><CountUp value={120}/></>);
    const toggle=screen.getByRole('switch',{name:'Animation and background motion'});
    expect(toggle).toHaveAttribute('aria-checked','true');
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-checked','false');
    expect(localStorage.getItem('unicore-ui-motion')).toBe('off');
    expect(container.querySelector('.crystal-count')).not.toHaveAttribute('data-counting');
    expect(screen.getByText('120')).toBeInTheDocument();
    unmount();
    render(<MotionSwitch/>);
    expect(screen.getByRole('switch')).toHaveAttribute('aria-checked','false');
  });
  it('never animates missing values or when reduced motion is requested', () => {
    vi.stubGlobal('matchMedia',vi.fn(()=>({matches:true})));
    setMotionEnabled(true);
    const {container}=render(<><MotionSwitch/><CountUp value={null}/><CountUp value={24}/></>);
    expect(screen.getByRole('switch')).toHaveAttribute('aria-checked','false');
    expect(screen.getByText('—')).toBeInTheDocument();
    expect(screen.getByText('24')).toBeInTheDocument();
    expect(container.querySelector('[data-counting]')).toBeNull();
  });
});
