export const tabsCss = /* css */ `
[data-scope="tabs"][data-part="root"] {
  display: flex;
  flex-direction: column;
  gap: var(--bs-gap-lg);
}

/* The tab strip is a ruled line; the ink bar under the selected tab is
   drawn by the machine-positioned indicator. */
[data-scope="tabs"][data-part="list"] {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--bs-gap-sm);
  border-block-end: var(--bs-hairline) solid var(--bs-color-border);
}

[data-scope="tabs"][data-part="trigger"] {
  display: inline-flex;
  align-items: center;
  gap: var(--bs-gap-sm);
  block-size: var(--bs-control-height-md);
  margin-block-end: calc(-1 * var(--bs-hairline));
  padding: 0 var(--bs-padding-md);
  border: none;
  background: transparent;
  color: var(--bs-color-text-tertiary);
  font: inherit;
  font-size: var(--bs-control-font-size);
  font-weight: var(--bs-font-weight-medium);
  letter-spacing: var(--bs-tracking-label);
  cursor: pointer;
  transition: color var(--bs-duration-fast) var(--bs-ease-out);
}

[data-scope="tabs"][data-part="trigger"]:hover:not([data-selected], [data-disabled]) {
  color: var(--bs-color-text-primary);
}

[data-scope="tabs"][data-part="trigger"]:focus-visible {
  outline: none;
  box-shadow: var(--bs-focus-ring);
  border-radius: var(--bs-radius-sm);
}

/* The weight keeps the selected tab legible when the color cue collapses:
 * the high-contrast tier (civic pairs with it) promotes tertiary text to
 * primary strength, so ink alone can't carry the state — the breadcrumb's
 * current page makes the same move. */
[data-scope="tabs"][data-part="trigger"][data-selected] {
  color: var(--bs-color-text-primary);
  font-weight: var(--bs-font-weight-semibold);
}

[data-scope="tabs"][data-part="trigger"][data-disabled] {
  color: var(--bs-color-text-disabled);
  cursor: not-allowed;
}

/* The indicator is a measurement, not a decoration: the same 2px register
   as the toc rail. The machine inlines left and hands over --width — the
   CSS must consume it or the bar renders zero-wide. */
[data-scope="tabs"][data-part="indicator"] {
  position: absolute;
  inset-block-end: calc(-1 * var(--bs-hairline));
  inline-size: var(--width, 0);
  block-size: calc(var(--bs-hairline) * 2);
  background: var(--bs-color-primary);
  transition:
    inset-inline-start var(--bs-duration-base) var(--bs-ease-spring),
    inline-size var(--bs-duration-base) var(--bs-ease-spring);
}

[data-scope="tabs"][data-part="item"] {
  position: relative;
  display: inline-flex;
}

[data-scope="tabs"][data-part="trigger"][data-closable] {
  padding-inline-end: var(--bs-space-7);
}

[data-scope="tabs"][data-part="close"] {
  position: absolute;
  z-index: 1;
  inset-inline-end: var(--bs-space-1);
  display: grid;
  place-items: center;
  inline-size: 1.25rem;
  block-size: 1.25rem;
  padding: 0;
  border: none;
  border-radius: var(--bs-radius-full);
  background: transparent;
  color: var(--bs-color-text-tertiary);
  cursor: pointer;
  transition:
    background-color var(--bs-duration-fast) var(--bs-ease-out),
    color var(--bs-duration-fast) var(--bs-ease-out);
}

[data-scope="tabs"][data-part="close"] svg {
  inline-size: 0.75rem;
  block-size: 0.75rem;
}

[data-scope="tabs"][data-part="close"]:hover:not(:disabled) {
  background: var(--bs-color-surface-2);
  color: var(--bs-color-text-primary);
}

[data-scope="tabs"][data-part="close"]:focus-visible {
  outline: none;
  box-shadow: var(--bs-focus-ring);
}

[data-scope="tabs"][data-part="close"]:disabled {
  color: var(--bs-color-text-disabled);
  cursor: not-allowed;
}

[data-scope="tabs"][data-part="list"][data-scrollable] {
  overflow: auto hidden;
  scrollbar-width: thin;
}

[data-scope="tabs"][data-part="list"][data-scrollable]::-webkit-scrollbar {
  block-size: var(--bs-space-1);
}

[data-scope="tabs"][data-part="content"]:focus-visible {
  outline: none;
  box-shadow: var(--bs-focus-ring-inset);
  border-radius: var(--bs-radius-sm);
}

/* Size rungs: the root's data-size re-points the ladder for the tab
   rows — the rule and its ink bar ride whatever height they are given. */
[data-scope="tabs"][data-part="root"][data-size="sm"] [data-part="trigger"] {
  block-size: var(--bs-control-height-sm);
}

[data-scope="tabs"][data-part="root"][data-size="lg"] [data-part="trigger"] {
  block-size: var(--bs-control-height-lg);
}


/* Vertical hangs the same grammar on the other rail: the rule moves to
 * the start edge and the ink bar measures height instead of width. The
 * rows keep their own height — a tall row (icon over caption) must not
 * be squeezed into the control ladder — so block-size opens and the
 * ladder survives only as the minimum. */
[data-scope="tabs"][data-orientation="vertical"][data-part="root"] {
  flex-direction: row;
}

[data-scope="tabs"][data-orientation="vertical"] [data-part="list"] {
  flex-direction: column;
  align-items: stretch;
  border-block-end: none;
  border-inline-start: var(--bs-hairline) solid var(--bs-color-border);
}

[data-scope="tabs"][data-orientation="vertical"] [data-part="trigger"] {
  justify-content: flex-start;
  text-align: start;
  margin-block-end: 0;
  margin-inline-start: calc(-1 * var(--bs-hairline));
  padding-inline: var(--bs-padding-md);
}

[data-scope="tabs"][data-part="root"][data-orientation="vertical"] [data-part="trigger"] {
  block-size: auto;
  min-block-size: var(--bs-control-height-md);
}

[data-scope="tabs"][data-part="root"][data-size="sm"][data-orientation="vertical"] [data-part="trigger"] {
  min-block-size: var(--bs-control-height-sm);
}

[data-scope="tabs"][data-part="root"][data-size="lg"][data-orientation="vertical"] [data-part="trigger"] {
  min-block-size: var(--bs-control-height-lg);
}

/* The machine inlines top and hands over --height; start pins the bar
 * onto the rail the way end pins it under the strip. */
[data-scope="tabs"][data-orientation="vertical"] [data-part="indicator"] {
  inset-block-end: auto;
  inset-inline-start: calc(-1 * var(--bs-hairline));
  inline-size: calc(var(--bs-hairline) * 2);
  block-size: var(--height, 0);
  transition:
    inset-block-start var(--bs-duration-base) var(--bs-ease-spring),
    block-size var(--bs-duration-base) var(--bs-ease-spring);
}


/* The browser register: the ruled strip stays, the selected tab breaks
   the rule and merges into the pane below — one vessel, tab and panel. */
[data-scope="tabs"][data-variant="card"] {
  gap: 0;
}

[data-scope="tabs"][data-variant="card"] [data-part="trigger"] {
  position: relative;
  margin-block-end: calc(-1 * var(--bs-hairline));
  border: var(--bs-hairline) solid transparent;
  border-block-end: none;
  border-radius: var(--bs-radius-sm) var(--bs-radius-sm) 0 0;
  background: transparent;
  transition:
    color var(--bs-duration-fast) var(--bs-ease-out),
    background-color var(--bs-duration-fast) var(--bs-ease-out);
}

[data-scope="tabs"][data-variant="card"] [data-part="trigger"]:hover:not([data-selected], [data-disabled]) {
  background: var(--bs-color-surface-2);
}

/* The selected tab opens the rule: its bottom edge is painted the
   pane's paper, so the hairline seems to part for it. */
[data-scope="tabs"][data-variant="card"] [data-part="trigger"][data-selected] {
  border-color: var(--bs-color-border);
  border-block-end: var(--bs-hairline) solid var(--bs-color-surface-1);
  background: var(--bs-color-surface-1);
}

[data-scope="tabs"][data-variant="card"] [data-part="content"] {
  padding: var(--bs-padding-lg);
  border: var(--bs-hairline) solid var(--bs-color-border);
  border-block-start: none;
  border-radius: 0 var(--bs-radius-md) var(--bs-radius-md);
  background: var(--bs-color-surface-1);
}
`;
