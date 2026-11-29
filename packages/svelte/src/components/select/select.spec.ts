import { mount, tick, unmount } from "svelte";
// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from "vite-plus/test";

import { Select } from "./index";

const options = [
  { label: "English", value: "English" },
  { label: "中文", value: "zh" },
];

beforeEach(() => {
  document.body.replaceChildren();
});

describe("select facade", () => {
  it("renders an optional group heading", async () => {
    const container = document.createElement("div");
    document.body.append(container);
    const component = mount(Select, {
      target: container,
      props: {
        options,
        groupLabel: "Languages",
        defaultValue: "English",
        open: true,
        portal: false,
      },
    });
    await tick();
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(container.querySelector('[data-part="item-group-label"]')?.textContent).toBe(
      "Languages",
    );
    expect(container.querySelector('[data-part="item-text"]')?.textContent).toBe("English");
    void unmount(component);
  });
});
