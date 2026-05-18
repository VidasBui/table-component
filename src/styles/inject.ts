const CSS = `
:root {
  --rtl-color-bg-header:        #ffffff;
  --rtl-color-bg-row-hover:     #f8f9fa;
  --rtl-color-bg-skeleton:      #e9ecef;
  --rtl-color-border:           #dee2e6;
  --rtl-color-border-header:    #dee2e6;
  --rtl-color-text:             #212529;
  --rtl-color-text-muted:       #6c757d;
  --rtl-color-icon-active:      #212529;
  --rtl-color-icon-inactive:    #ced4da;
  --rtl-color-accent:           #0d6efd;
  --rtl-color-accent-fg:        #ffffff;
  --rtl-color-btn-bg:           #ffffff;
  --rtl-color-btn-border:       #dee2e6;
  --rtl-color-btn-text:         #495057;
  --rtl-color-btn-hover-bg:     #e9ecef;
  --rtl-color-btn-hover-border: #adb5bd;
  --rtl-cell-px:   12px;
  --rtl-cell-py:    8px;
  --rtl-radius:    4px;
  --rtl-radius-sm: 2px;
}

[data-rtl-theme="dark"] {
  --rtl-color-bg-header:        #1e1e2e;
  --rtl-color-bg-row-hover:     #313244;
  --rtl-color-bg-skeleton:      #313244;
  --rtl-color-border:           #45475a;
  --rtl-color-border-header:    #45475a;
  --rtl-color-text:             #cdd6f4;
  --rtl-color-text-muted:       #a6adc8;
  --rtl-color-icon-active:      #cdd6f4;
  --rtl-color-icon-inactive:    #585b70;
  --rtl-color-accent:           #89b4fa;
  --rtl-color-accent-fg:        #1e1e2e;
  --rtl-color-btn-bg:           #181825;
  --rtl-color-btn-border:       #45475a;
  --rtl-color-btn-text:         #cdd6f4;
  --rtl-color-btn-hover-bg:     #313244;
  --rtl-color-btn-hover-border: #585b70;
}

@media (prefers-color-scheme: dark) {
  :root:not([data-rtl-theme="light"]) {
    --rtl-color-bg-header:        #1e1e2e;
    --rtl-color-bg-row-hover:     #313244;
    --rtl-color-bg-skeleton:      #313244;
    --rtl-color-border:           #45475a;
    --rtl-color-border-header:    #45475a;
    --rtl-color-text:             #cdd6f4;
    --rtl-color-text-muted:       #a6adc8;
    --rtl-color-icon-active:      #cdd6f4;
    --rtl-color-icon-inactive:    #585b70;
    --rtl-color-accent:           #89b4fa;
    --rtl-color-accent-fg:        #1e1e2e;
    --rtl-color-btn-bg:           #181825;
    --rtl-color-btn-border:       #45475a;
    --rtl-color-btn-text:         #cdd6f4;
    --rtl-color-btn-hover-bg:     #313244;
    --rtl-color-btn-hover-border: #585b70;
  }
}

@keyframes rtl-shimmer {
  0%, 100% { opacity: 1; }
  50%       { opacity: .4; }
}

.rtl-table { width: 100%; border-collapse: collapse; }

.rtl-caption { caption-side: top; text-align: left; padding: 0 0 var(--rtl-cell-py); }

.rtl-th {
  padding: var(--rtl-cell-py) var(--rtl-cell-px);
  border-bottom: 2px solid var(--rtl-color-border-header);
  background: var(--rtl-color-bg-header);
}
.rtl-th--sortable { padding: 0; }
.rtl-th--sticky {
  position: sticky; top: 0; z-index: 1;
  border-bottom: none;
  box-shadow: inset 0 -2px 0 var(--rtl-color-border-header);
}

.rtl-sort-btn {
  all: unset; cursor: pointer;
  display: inline-flex; align-items: center; gap: 6px;
  width: 100%; padding: var(--rtl-cell-py) var(--rtl-cell-px);
  box-sizing: border-box;
}
.rtl-sort-btn:focus-visible {
  outline: 2px solid var(--rtl-color-accent);
  outline-offset: 2px; border-radius: var(--rtl-radius-sm);
}

.rtl-td { padding: var(--rtl-cell-py) var(--rtl-cell-px); border-bottom: 1px solid var(--rtl-color-border); }
.rtl-td--empty { padding: 24px var(--rtl-cell-px); text-align: center; color: var(--rtl-color-text-muted); }
.rtl-td--skeleton { padding: var(--rtl-cell-py) var(--rtl-cell-px); border-bottom: 1px solid var(--rtl-color-border); }

.rtl-skeleton {
  display: block; background: var(--rtl-color-bg-skeleton);
  border-radius: var(--rtl-radius-sm); width: 75%; height: .875em;
  animation: rtl-shimmer 1.5s ease-in-out infinite;
}

.rtl-tr-clickable { cursor: pointer; }
.rtl-tr-clickable:hover,
.rtl-tr-clickable:focus-within { background-color: var(--rtl-color-bg-row-hover); }

.rtl-pg {
  display: flex; flex-wrap: wrap; align-items: center;
  gap: 8px; font-size: .875rem; color: var(--rtl-color-btn-text); user-select: none;
}
.rtl-pg-info { margin-right: auto; white-space: nowrap; }

.rtl-pg-btn {
  all: unset; cursor: pointer;
  display: inline-flex; align-items: center; justify-content: center;
  min-width: 2rem; height: 2rem; padding: 0 6px;
  border-radius: var(--rtl-radius);
  border: 1px solid var(--rtl-color-btn-border);
  background: var(--rtl-color-btn-bg); color: var(--rtl-color-btn-text);
  line-height: 1; box-sizing: border-box;
  transition: background .15s, border-color .15s;
}
.rtl-pg-btn:hover:not(:disabled):not([aria-current="page"]) {
  background: var(--rtl-color-btn-hover-bg); border-color: var(--rtl-color-btn-hover-border);
}
.rtl-pg-btn:focus-visible { outline: 2px solid var(--rtl-color-accent); outline-offset: 2px; }
.rtl-pg-btn[aria-current="page"] {
  background: var(--rtl-color-accent); border-color: var(--rtl-color-accent);
  color: var(--rtl-color-accent-fg); font-weight: 600; cursor: default;
}
.rtl-pg-btn:disabled { cursor: not-allowed; opacity: .45; }

.rtl-pg-ellipsis {
  display: inline-flex; align-items: center; justify-content: center;
  min-width: 2rem; height: 2rem;
  color: var(--rtl-color-text-muted); letter-spacing: .05em;
}

.rtl-pg-size { display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; }
.rtl-pg-size select {
  all: unset; cursor: pointer;
  border: 1px solid var(--rtl-color-btn-border); border-radius: var(--rtl-radius);
  background: var(--rtl-color-btn-bg); padding: 2px 24px 2px 8px;
  height: 2rem; box-sizing: border-box; font-size: inherit; color: inherit; appearance: auto;
}
.rtl-pg-size select:focus-visible { outline: 2px solid var(--rtl-color-accent); outline-offset: 2px; }
`;

let _injected = false;

export function injectStyles(): void {
  if (_injected || typeof document === 'undefined') return;
  if (document.getElementById('rtl-styles')) {
    _injected = true;
    return;
  }
  const el = document.createElement('style');
  el.id = 'rtl-styles';
  el.textContent = CSS;
  document.head.appendChild(el);
  _injected = true;
}
