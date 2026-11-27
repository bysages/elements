import { afterEach, describe, expect, it } from "vite-plus/test";
import { userEvent } from "vitest/browser";

import { tabsCss } from "../src/styles/components/tabs";

describe("scrollable tabs", () => {
  afterEach(() => {
    document.head.querySelector("style[data-tabs-test]")?.remove();
    document.body.replaceChildren();
    document.documentElement.style.cssText = "";
  });

  it("scrolls tabs horizontally without enabling vertical scrolling", async () => {
    const style = document.createElement("style");
    style.dataset.tabsTest = "";
    style.textContent = `${tabsCss}
      html, body { margin: 0; }
      body { width: 320px; height: 720px; overflow: auto; }
      [data-scope="tabs"][data-part="root"] { width: 320px; }
      [data-scope="tabs"][data-part="list"] { box-sizing: border-box; width: 246px; height: 31px; }
      [data-scope="tabs"][data-part="trigger"] { box-sizing: border-box; flex: 0 0 auto; height: 32px; white-space: nowrap; }
    `;
    document.head.append(style);

    const root = document.createElement("div");
    root.dataset.scope = "tabs";
    root.dataset.part = "root";
    root.innerHTML = `<div data-scope="tabs" data-part="list" data-scrollable>
      <button data-scope="tabs" data-part="trigger">Overview</button>
      <button data-scope="tabs" data-part="trigger">Security</button>
      <button data-scope="tabs" data-part="trigger">Organizations</button>
      <button data-scope="tabs" data-part="trigger">Notifications</button>
      <button data-scope="tabs" data-part="trigger">Advanced settings</button>
    </div>`;
    document.body.append(root);

    const list = root.querySelector<HTMLElement>('[data-part="list"]')!;
    expect(list.scrollWidth).toBeGreaterThan(list.clientWidth);
    expect(list.scrollHeight).toBeGreaterThan(list.clientHeight);
    expect(getComputedStyle(list).overflowY).toBe("hidden");
    expect(document.documentElement.scrollHeight).toBe(window.innerHeight);

    await userEvent.wheel(list, { delta: { x: 100, y: 20 } });
    expect(list.scrollTop).toBe(0);
    expect(document.body.scrollTop).toBe(0);
    expect(list.scrollLeft).toBeGreaterThan(0);
    expect(document.documentElement.scrollTop).toBe(0);

    list.scrollLeft = list.scrollWidth;
    const lastTab = list.lastElementChild!.getBoundingClientRect();
    const listBounds = list.getBoundingClientRect();
    expect(lastTab.right).toBeLessThanOrEqual(listBounds.right + 1);
    expect(lastTab.left).toBeGreaterThanOrEqual(listBounds.left - 1);
  });
});
