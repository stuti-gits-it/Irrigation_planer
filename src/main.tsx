import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Global dynamic water-droplet ripple micro-interaction on all buttons and boxes
if (typeof window !== 'undefined') {
  document.addEventListener('pointerdown', (e: PointerEvent) => {
    // Avoid triggering ripple inside form text inputs, textareas, or selects
    const formInput = (e.target as HTMLElement | null)?.closest('input, textarea, select');
    if (formInput) return;

    // Check if clicked element or its parent is a button or a dynamic box/card
    const target = (e.target as HTMLElement | null)?.closest(
      'button, [role="button"], a.btn, .dynamic-box, div[class*="rounded-xl"][class*="border"], div[class*="rounded-2xl"][class*="border"], [class*="cursor-pointer"]'
    ) as HTMLElement | null;
    if (!target) return;

    // Do not ripple on header/footer containers, main wrapper, or root
    if (target.tagName === 'HEADER' || target.tagName === 'FOOTER' || target.tagName === 'MAIN' || target.id === 'root') return;

    // Ensure target has relative positioning and overflow hidden for clean droplet clipping
    const currentPosition = window.getComputedStyle(target).position;
    if (currentPosition === 'static') {
      target.style.position = 'relative';
    }
    target.style.overflow = 'hidden';

    const rect = target.getBoundingClientRect();
    const ripple = document.createElement('span');
    ripple.className = 'droplet-ripple-effect';

    const isLargeBox = rect.width > 240 || rect.height > 120;
    const rippleSize = isLargeBox 
      ? Math.min(Math.max(rect.width, rect.height) * 0.9, 360) 
      : Math.max(rect.width, rect.height) * 1.8;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ripple.style.width = `${rippleSize}px`;
    ripple.style.height = `${rippleSize}px`;
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;

    target.appendChild(ripple);

    setTimeout(() => {
      ripple.remove();
    }, 650);
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

