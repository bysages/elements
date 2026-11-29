// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from "vite-plus/test";
import { createApp, createSSRApp, defineComponent, h, nextTick } from "vue";
import { renderToString } from "vue/server-renderer";

import { FloatingPortal } from "./floating";

beforeEach(() => {
  document.body.replaceChildren();
});

describe("floating portal", () => {
  it("hydrates the inline vessel before moving the same node to a target", async () => {
    const host = defineComponent({
      render: () => h(FloatingPortal, { portal: "#overlay" }, () => h("button", "Language")),
    });
    document.body.innerHTML = '<main></main><aside id="overlay"></aside>';
    const root = document.querySelector("main")!;
    root.innerHTML = await renderToString(createSSRApp(host));
    const original = root.querySelector("button");
    expect(original).toBeTruthy();
    const warnings: string[] = [];
    const app = createSSRApp(host);
    app.config.warnHandler = (message) => warnings.push(message);
    app.mount(root);
    await nextTick();
    expect(warnings).toEqual([]);
    expect(document.querySelector("#overlay button")).toBe(original);
    app.unmount();
  });

  it("mounts on body by default and stays inline when asked", async () => {
    async function render(portal: boolean) {
      const host = defineComponent({
        render: () => h(FloatingPortal, { portal }, () => h("div", { "data-part": "vessel" })),
      });
      const container = document.createElement("div");
      document.body.append(container);
      const app = createApp(host);
      app.mount(container);
      await nextTick();
      return { container, app };
    }

    const portalPage = await render(true);
    const inlinePage = await render(false);
    const vessel = document.querySelector('[data-part="vessel"]');

    expect(vessel).toBeTruthy();
    expect(portalPage.container.contains(vessel!)).toBe(false);
    expect(inlinePage.container.querySelector('[data-part="vessel"]')).toBeTruthy();

    portalPage.app.unmount();
    inlinePage.app.unmount();
  });
});
