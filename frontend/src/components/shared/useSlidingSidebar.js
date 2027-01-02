import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motionEnabled } from './crystalMotionUtils.js';

const MOBILE = '(max-width: 767px)';
const isMobile = () => window.matchMedia?.(MOBILE).matches ?? window.innerWidth < 768;

export function useSlidingSidebar(activeTab, onTabChange) {
  const [pinned, setPinned] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [drawer, setDrawer] = useState('closed');
  const [mobile, setMobile] = useState(isMobile);
  const desktopRef = useRef(null);
  const drawerRef = useRef(null);
  const isExpanded = pinned || hovered;
  const mobileOpen = drawer === 'open';

  const closeDrawer = () => {
    setDrawer(previous => previous === 'closed' ? previous : motionEnabled() ? 'closing' : 'closed');
  };

  useEffect(() => {
    const media = window.matchMedia?.(MOBILE);
    const onResize = () => {
      setMobile(isMobile());
      setHovered(false);
      setDrawer('closed');
    };
    const toggle = () => {
      if (isMobile()) {
        setDrawer(previous => previous === 'open' ? (motionEnabled() ? 'closing' : 'closed') : 'open');
      } else {
        setPinned(previous => !previous);
        setHovered(false);
      }
    };
    const escape = event => {
      if (event.key === 'Escape') {
        setPinned(false);
        setHovered(false);
        closeDrawer();
      }
    };
    media?.addEventListener?.('change', onResize);
    window.addEventListener('unicore:toggle-sidebar', toggle);
    window.addEventListener('keydown', escape);
    return () => {
      media?.removeEventListener?.('change', onResize);
      window.removeEventListener('unicore:toggle-sidebar', toggle);
      window.removeEventListener('keydown', escape);
    };
  }, []);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent('unicore:sidebar-state', {
      detail: { expanded: mobile ? mobileOpen : isExpanded },
    }));
  }, [mobile, mobileOpen, isExpanded]);

  useEffect(() => {
    if (drawer !== 'closing') return;
    const timeout = window.setTimeout(() => setDrawer('closed'), 240);
    return () => window.clearTimeout(timeout);
  }, [drawer]);

  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.activeElement;
    const panel = drawerRef.current;
    const close = panel?.querySelector('[aria-label="Close Navigation Menu"]');
    close?.focus();
    const cycleFocus = event => {
      if (event.key !== 'Tab' || !panel) return;
      const items = [...panel.querySelectorAll('button:not(:disabled), a[href]')];
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    panel?.addEventListener('keydown', cycleFocus);
    return () => {
      panel?.removeEventListener('keydown', cycleFocus);
      if (previous?.isConnected) previous.focus();
    };
  }, [mobileOpen]);

  // Move a single highlight behind the active desktop item; measuring only the
  // small navigation list avoids animating the portal content layout.
  useLayoutEffect(() => {
    const nav = desktopRef.current?.querySelector('.sidebar-nav-container');
    const active = nav?.querySelector('.sidebar-nav-item[aria-current="page"]');
    if (!nav || !active) return;
    const measure = () => {
      const box = active.getBoundingClientRect();
      if (!box.height) return;
      const container = nav.getBoundingClientRect();
      nav.style.setProperty('--selection-top', `${box.top - container.top + nav.scrollTop}px`);
      nav.style.setProperty('--selection-height', `${box.height}px`);
      nav.dataset.sliderReady = 'true';
    };
    measure();
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    observer?.observe(nav);
    observer?.observe(active);
    return () => observer?.disconnect();
  }, [activeTab, isExpanded, mobile]);

  return {
    isExpanded, desktopRef, drawerRef, drawer, mobileOpen,
    handleMouseEnter: () => setHovered(true),
    handleMouseLeave: () => setHovered(false),
    closeDrawer,
    handleNavClick: tab => { onTabChange(tab); closeDrawer(); },
  };
}
