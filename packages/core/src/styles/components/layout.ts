export const layoutCss = /* css */ `
/* The application skeleton: a full-height grid that holds the header on
   top, the footer at the foot, and the flow between them. When a sider
   is declared a fixed rail joins the columns; the minmax(0, 1fr) — not
   a bare 1fr — keeps a wide child from stretching its track and
   shoving every sibling aside. */
[data-scope="layout"][data-part="root"] {
  display: grid;
  max-inline-size: 100%;
  min-inline-size: 0;
  min-block-size: 100dvh;
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: auto minmax(0, 1fr) auto;
  grid-template-areas:
    "header"
    "content"
    "footer";
}

/* With a sider the rail owns one whole row span, so the header and the
   footer reach it only on the flow side. */
[data-scope="layout"][data-part="root"][data-sider="start"] {
  grid-template-columns: auto minmax(0, 1fr);
  grid-template-areas:
    "sider header"
    "sider content"
    "sider footer";
}

[data-scope="layout"][data-part="root"][data-sider="end"] {
  grid-template-columns: minmax(0, 1fr) auto;
  grid-template-areas:
    "header sider"
    "content sider"
    "footer sider";
}

[data-scope="layout"][data-part="header"] {
  display: flex;
  min-inline-size: 0;
  align-items: center;
  gap: var(--bs-gap-md);
  grid-area: header;
  padding: var(--bs-padding-md) var(--bs-padding-xl);
  border-block-end: var(--bs-hairline) solid var(--bs-color-border);
}

[data-scope="layout"][data-part="footer"] {
  display: flex;
  min-inline-size: 0;
  align-items: center;
  gap: var(--bs-gap-md);
  grid-area: footer;
  padding: var(--bs-padding-md) var(--bs-padding-xl);
  border-block-start: var(--bs-hairline) solid var(--bs-color-border);
}

/* The rail: its own quiet slot. Navigation is a tool the eye visits,
   not the content it rests on — the rail leans a step below the page,
   blended from ground toward inset, while vessels rise above the
   ground. The blend keeps the step perceptible but subordinated: a
   full inset rung turns the rail into the page's loudest surface. The
   inline size rides the variable the wrapper writes — a layout
   parameter, not a visual token — so the collapse animates by
   re-pointing it, and the resizable rail's floor and ceiling clamp it
   between the caller's bounds. */
[data-scope="layout"][data-part="sider"] {
  position: relative;
  grid-area: sider;
  inline-size: clamp(
    var(--bs-layout-sider-min, 12rem),
    var(--bs-layout-sider-width, 16rem),
    var(--bs-layout-sider-max, 24rem)
  );
  background: color-mix(in oklab, var(--bs-color-surface-0) 60%, var(--bs-color-surface-inset));
  border-inline-end: var(--bs-hairline) solid var(--bs-color-border);
  /* When Ark sizes the rail, flex-basis 0px outranks inline-size and the
     fold re-points flex-grow and the clamps instead — so the resizable
     path must ease those too or the fold snaps. */
  transition:
    inline-size var(--bs-duration-slow) var(--bs-ease-out),
    flex-grow var(--bs-duration-slow) var(--bs-ease-out),
    min-width var(--bs-duration-slow) var(--bs-ease-out),
    max-width var(--bs-duration-slow) var(--bs-ease-out);
}

/* Ark writes fixed basis and bounds on the resizable panel; the caller-owned variables remain the source of truth, including a narrower demo rail on tiny containers. */
[data-scope="layout"][data-part="sider"] {
  flex-basis: var(--bs-layout-sider-width, 16rem) !important;
  min-width: var(--bs-layout-sider-min, 12rem) !important;
  max-width: var(--bs-layout-sider-max, 24rem) !important;
}

/* The hand leads: while Ark resizes, the rail follows without the
   collapse easing catching up behind it. */
[data-scope="layout"][data-part="sider"][data-dragging] {
  transition: none;
}

/* Ark's panels are logical members of the split, but this skeleton still
   lays them out in semantic grid areas. Undo only the flex assumptions
   that would offset the rail or clip the flow. */
[data-scope="layout"]:is([data-part="sider"], [data-part="content"]) > [data-scope="splitter"][data-part="panel"] {
  display: block;
  block-size: 100%;
  overflow: visible !important;
}

/* Ark owns the separator semantics and interaction. Its button becomes
   the same generous, hairline-edged strip: no thumb, no shadow, and no
   space taken from either grid track. */
[data-scope="layout"][data-part="sider"]
  [data-scope="splitter"][data-part="resize-trigger"] {
  position: absolute;
  inset-block: 0;
  inset-inline-end: 0;
  inline-size: var(--bs-space-2);
  border: none;
  padding: 0;
  background: transparent;
}

[data-scope="layout"][data-part="sider"]
  [data-scope="splitter"][data-part="resize-trigger"]::before {
  content: "";
  position: absolute;
  inset-block: 0;
  inset-inline-end: 0;
  inline-size: 1px;
  background: var(--bs-color-border);
  transition: background-color var(--bs-duration-fast) var(--bs-ease-out);
}

[data-scope="layout"][data-part="sider"]
  [data-scope="splitter"][data-part="resize-trigger"]:hover::before,
[data-scope="layout"][data-part="sider"]
  [data-scope="splitter"][data-part="resize-trigger"]:focus-visible::before,
[data-scope="layout"][data-part="sider"]
  [data-scope="splitter"][data-part="resize-trigger"][data-focus]::before,
[data-scope="layout"][data-part="sider"]
  [data-scope="splitter"][data-part="resize-trigger"][data-dragging]::before {
  background: var(--bs-color-primary);
}

[data-scope="layout"][data-part="sider"]
  [data-scope="splitter"][data-part="resize-trigger"]:focus-visible {
  outline: none;
}

/* An end-side rail wears its handle on the other edge; Ark's panel order
   also mirrors so ArrowLeft remains the key that widens the rail. */
[data-scope="layout"][data-part="root"][data-sider="end"]
  [data-scope="layout"][data-part="sider"]
  [data-scope="splitter"][data-part="resize-trigger"] {
  inset-inline-end: auto;
  inset-inline-start: 0;
}

[data-scope="layout"][data-part="root"][data-sider="end"]
  [data-scope="layout"][data-part="sider"]
  [data-scope="splitter"][data-part="resize-trigger"]::before {
  inset-inline-end: auto;
  inset-inline-start: 0;
}

/* The hairline always faces the flow, so an end sider wears it on its
   other edge. */
[data-scope="layout"][data-part="root"][data-sider="end"]
  [data-scope="layout"][data-part="sider"] {
  border-inline-end: none;
  border-inline-start: var(--bs-hairline) solid var(--bs-color-border);
}

/* An expanded resizable rail retires its own border: the Ark separator
   hairline at the flow edge is the one line. A folded rail keeps the
   structural border because its handle is absent. */
[data-scope="layout"][data-part="root"][data-sider="start"]
  [data-scope="layout"][data-part="sider"] {
  border-inline-end: none;
}

[data-scope="layout"][data-part="root"][data-sider="end"]
  [data-scope="layout"][data-part="sider"] {
  border-inline-start: none;
}

[data-scope="layout"][data-part="content"] {
  grid-area: content;
  min-inline-size: 0;
  padding: var(--bs-padding-xl);
}
`;
