import React, { useLayoutEffect, useRef } from 'react';

// Measure natural form height, not the animated viewport. A CSS transition
// retargets from its current height even during rapid tab changes or validation.
export default function SmoothSize({ children }) {
  const viewportRef = useRef(null);
  const contentRef = useRef(null);

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const content = contentRef.current;
    if (!viewport || !content || typeof ResizeObserver !== 'function') return;
    const update = () => {
      viewport.style.height = `${Math.ceil(content.getBoundingClientRect().height)}px`;
    };
    update();
    // Establish the initial height without animating from zero.
    const frame = requestAnimationFrame(() => { viewport.dataset.sizeReady = 'true'; });
    const observer = new ResizeObserver(update);
    observer.observe(content);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      viewport.style.removeProperty('height');
      delete viewport.dataset.sizeReady;
    };
  }, []);

  return (
    <div className="auth-size-viewport" ref={viewportRef}>
      <div className="auth-size-content" ref={contentRef}>{children}</div>
    </div>
  );
}
