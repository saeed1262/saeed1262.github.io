// The light/dark toggle in the header (ThemeToggle.astro), without a framework. The palette follows the sun (the
// script in BaseLayout's head); a click holds light or dark until the next phase change.

declare global {
  interface Window { __isfahan?: { apply: () => void; hold: (dark: boolean) => void } }
}

const PHASE_NAME: Record<string, string> = { dawn: 'Dawn', workday: 'Workday', evening: 'Evening', night: 'Night' };

/** The toggle's accessible name for the current phase and mode. */
export function toggleLabel(phase: string, isDark: boolean): string {
  const name = PHASE_NAME[phase] ?? (isDark ? 'Dark' : 'Light');
  return `${name} palette, following the sun. Switch to ${isDark ? 'light' : 'dark'} until the next phase.`;
}

function init(button: HTMLButtonElement) {
  const root = document.documentElement;
  const sync = () => {
    const label = toggleLabel(root.getAttribute('data-phase') ?? '', root.classList.contains('dark'));
    button.setAttribute('aria-label', label);
    button.title = label;
  };
  button.addEventListener('click', () => {
    const next = !root.classList.contains('dark');
    if (window.__isfahan) window.__isfahan.hold(next);
    else root.classList.toggle('dark', next);
  });
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['class', 'data-phase'] });
  sync();
}

// The header persists across client-side navigations, so each toggle is set up once.
if (typeof document !== 'undefined') {
  document.addEventListener('astro:page-load', () => {
    document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]').forEach((b) => {
      if (b.dataset.ready) return;
      b.dataset.ready = '1';
      init(b);
    });
  });
}
