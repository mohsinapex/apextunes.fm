'use client';

import { useEffect } from 'react';

export default function CustomCursor() {
  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!finePointer.matches) return;

    const cursor = document.querySelector<HTMLElement>('.custom-cursor');
    const root = document.documentElement;
    if (!cursor) return;

    root.classList.add('custom-cursor-enabled');
    let visible = false;

    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      cursor.style.setProperty('--cursor-x', `${event.clientX}px`);
      cursor.style.setProperty('--cursor-y', `${event.clientY}px`);
      if (!visible) {
        visible = true;
        cursor.dataset.visible = 'true';
      }

      const target = event.target instanceof Element ? event.target : null;
      cursor.dataset.hovering = String(Boolean(target?.closest(
        'a, button, [role="button"], input, select, textarea, summary, [data-cursor-hover]'
      )));
    };

    const leave = () => {
      visible = false;
      cursor.dataset.visible = 'false';
      cursor.dataset.hovering = 'false';
      cursor.dataset.pressed = 'false';
    };

    const down = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') cursor.dataset.pressed = 'true';
    };

    const up = () => {
      cursor.dataset.pressed = 'false';
    };

    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerleave', leave);
    window.addEventListener('pointerdown', down, { passive: true });
    window.addEventListener('pointerup', up, { passive: true });

    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerleave', leave);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      root.classList.remove('custom-cursor-enabled');
    };
  }, []);

  return (
    <div className="custom-cursor" aria-hidden="true" data-visible="false">
      <span className="custom-cursor-ring" />
      <span className="custom-cursor-dot" />
    </div>
  );
}
