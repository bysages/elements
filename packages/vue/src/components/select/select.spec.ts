// @vitest-environment happy-dom
import { Field as ArkField } from "@ark-ui/vue/field";
import { Select as ArkSelect, createListCollection } from "@ark-ui/vue/select";
import { beforeEach, describe, expect, it } from "vite-plus/test";
import { createApp, createSSRApp, defineComponent, h, nextTick, ref, Suspense } from "vue";
import { renderToString } from "vue/server-renderer";

import { Field } from "../field";
import { Select, type NativeSelectOption } from "./index";

const options: NativeSelectOption[] = [
  { label: "React", value: "react" },
  { label: "Vue", value: "vue" },
];

beforeEach(() => {
  document.body.replaceChildren();
});

describe("select facade SSR", () => {
  it("generates a different machine id for each instance", async () => {
    const page = defineComponent({
      render: () => [
        h(Select, { options, modelValue: "vue", label: "Framework" }),
        h(Select, { options, modelValue: ["vue"], multiple: true, label: "Frameworks" }),
      ],
    });

    const html = await renderToString(createSSRApp(page));
    const ids = [...html.matchAll(/id="select:(bs-select-[^"]+:control)"/g)].map(
      (match) => match[1],
    );

    expect(ids).toHaveLength(2);
    expect(new Set(ids).size).toBe(2);
    expect(html).toContain('value="vue"');
  });

  it("honors an explicit id", async () => {
    const page = defineComponent({
      render: () => h(Select, { options, modelValue: "vue", label: "Framework", id: "explicit" }),
    });

    const html = await renderToString(createSSRApp(page));

    expect(html).toContain('id="select:explicit:control"');
  });

  it("keeps HiddenSelect ids stable through hydration", async () => {
    const page = defineComponent({
      render: () =>
        h(Select, { options, modelValue: "vue", label: "Framework", name: "framework" }),
    });

    const html = await renderToString(createSSRApp(page));
    const container = document.createElement("div");
    container.innerHTML = html;
    document.body.append(container);
    const before = [...container.querySelectorAll('select[name="framework"]')].map(
      (node) => node.id,
    );

    createSSRApp(page).mount(container);
    const after = [...container.querySelectorAll('select[name="framework"]')].map(
      (node) => node.id,
    );

    expect(before).toHaveLength(1);
    expect(new Set(after)).toEqual(new Set(before));
    container.remove();
  });

  it("keeps Field-wrapped HiddenSelect ids stable through hydration", async () => {
    const page = defineComponent({
      render: () =>
        h(Field.Root, () =>
          h(Select, { options, modelValue: "vue", label: "Framework", name: "framework" }),
        ),
    });

    const html = await renderToString(createSSRApp(page));
    const container = document.createElement("div");
    container.innerHTML = html;
    document.body.append(container);
    const before = [...container.querySelectorAll('select[name="framework"]')].map(
      (node) => node.id,
    );

    createSSRApp(page).mount(container);
    const after = [...container.querySelectorAll('select[name="framework"]')].map(
      (node) => node.id,
    );

    expect(before).toHaveLength(1);
    expect(after).toEqual(before);
    container.remove();
  });

  it("renders hidden options with a custom itemToString", async () => {
    const collection = createListCollection({
      items: [{ label: "React", value: "react" }],
      itemToString: (item: { label: string }) => `React ${item.label}`,
    });
    const page = defineComponent({
      render: () =>
        h(Select.Root, { collection, defaultValue: ["react"], name: "framework" }, () => [
          h(Select.Control, () => [h(Select.HiddenSelect)]),
        ]),
    });

    const html = await renderToString(createSSRApp(page));
    const container = document.createElement("div");
    container.innerHTML = html;
    document.body.append(container);

    expect(
      [...container.querySelectorAll('select[name="framework"] option')].map((option) =>
        option.textContent?.trim(),
      ),
    ).toEqual(["React React"]);
    container.remove();
  });
  it("renders hidden options from item labels without separators", async () => {
    const page = defineComponent({
      render: () =>
        h(Select, { options, modelValue: "vue", label: "Framework", name: "framework" }),
    });

    const html = await renderToString(createSSRApp(page));
    const container = document.createElement("div");
    container.innerHTML = html;
    document.body.append(container);

    const optionText = [...container.querySelectorAll('select[name="framework"] option')].map(
      (option) => option.textContent?.trim(),
    );

    expect(optionText).toEqual(["React", "Vue"]);
    expect(optionText.join("|")).not.toContain(">");
    container.remove();
  });
  it("passes ids.hiddenSelect to the hidden native select", async () => {
    const page = defineComponent({
      render: () =>
        h(Select, {
          options,
          modelValue: "vue",
          label: "Framework",
          ids: { hiddenSelect: "named-hidden-select" },
        }),
    });

    const html = await renderToString(createSSRApp(page));

    expect(html).toContain('id="named-hidden-select"');
  });
});

describe("select floating portal", () => {
  async function openSelect(props: Record<string, unknown> = {}) {
    const host = defineComponent({
      render: () =>
        h(Select, {
          options,
          label: "Framework",
          modelValue: undefined,
          ...props,
        }),
    });
    const container = document.createElement("div");
    document.body.append(container);
    const app = createApp(host);
    app.mount(container);
    await nextTick();

    const trigger = container.querySelector<HTMLElement>('[data-part="trigger"]');
    expect(trigger).toBeTruthy();
    trigger!.click();
    await nextTick();
    await new Promise((resolve) => setTimeout(resolve, 0));

    return { app, container };
  }

  it("keeps the default open positioner inline", async () => {
    const { app, container } = await openSelect();

    const positioner = container.querySelector('[data-part="positioner"]');
    expect(positioner).toBeTruthy();
    expect(container.contains(positioner!)).toBe(true);

    app.unmount();
    container.remove();
  });

  it("mounts the open positioner on body without moving the trigger", async () => {
    const { app, container } = await openSelect({ portal: true });

    const positioner = document.querySelector('[data-part="positioner"]');
    expect(positioner).toBeTruthy();
    expect(container.contains(positioner!)).toBe(false);

    app.unmount();
    container.remove();
  });

  it("mounts the open positioner in a named target", async () => {
    const target = document.createElement("div");
    target.id = "select-target";
    document.body.append(target);
    const { app, container } = await openSelect({ portal: "#select-target" });

    const positioner = target.querySelector('[data-part="positioner"]');
    expect(positioner).toBeTruthy();
    expect(container.contains(positioner!)).toBe(false);

    app.unmount();
    target.remove();
    container.remove();
  });
});

describe("select anatomy inside a field", () => {
  function anatomyPage() {
    return defineComponent({
      setup() {
        return () =>
          h(Field.Root, () => [
            h(ArkField.Label, () => "Framework"),
            h(
              ArkSelect.Root as never,
              { collection: createListCollection({ items: options }), name: "framework" },
              () => [h(ArkSelect.HiddenSelect)],
            ),
          ]);
      },
    });
  }

  function hiddenSelectIds() {
    return [...document.querySelectorAll("select")].map((node) => node.id);
  }

  it("keeps HiddenSelect ids stable through hydration", async () => {
    const page = anatomyPage();

    const html = await renderToString(createSSRApp(page));
    const container = document.createElement("div");
    container.innerHTML = html;
    document.body.append(container);
    const before = hiddenSelectIds();

    createSSRApp(page).mount(container);
    const after = hiddenSelectIds();

    expect(before).toHaveLength(1);
    expect(after).toEqual(before);
    container.remove();
  });

  it("keeps ids stable when the tree mounts inside Suspense", async () => {
    const page = anatomyPage();
    const host = defineComponent({
      render: () => h(Suspense, null, () => h(page)),
    });

    const html = await renderToString(createSSRApp(host));
    const container = document.createElement("div");
    container.innerHTML = html;
    document.body.append(container);
    const before = hiddenSelectIds();

    createSSRApp(host).mount(container);
    await new Promise((r) => setTimeout(r, 50));
    const after = hiddenSelectIds();

    expect(before).toHaveLength(1);
    expect(after).toEqual(before);
    container.remove();
  });
});

type FacadeValue = string | string[] | undefined;

type ComponentInstance = {
  type: { name?: string };
  parent?: ComponentInstance;
  vnode: { props?: Record<string, unknown> };
  props: Record<string, unknown>;
};

function selectRootInstance(container: HTMLElement) {
  const root = container.querySelector('[data-part="root"]') as
    | (HTMLElement & { __vueParentComponent?: ComponentInstance })
    | null;
  let instance = root?.__vueParentComponent;

  while (instance && instance.type.name !== "SSelectRoot") {
    instance = instance.parent;
  }
  if (!instance) throw new Error("select root instance is missing");

  return instance;
}
describe("select facade model conversion", () => {
  function mountSelect(multiple = false, initial: FacadeValue = multiple ? ["react"] : "react") {
    const updates: FacadeValue[] = [];
    const value = ref<string | string[]>(initial as string | string[]);
    const host = defineComponent({
      render: () =>
        h(Select, {
          options,
          modelValue: value.value,
          multiple,
          label: "Framework",
          "onUpdate:modelValue": (next: FacadeValue) => {
            updates.push(next);
            value.value = next as string | string[];
          },
        }),
    });
    const container = document.createElement("div");
    document.body.append(container);
    const app = createApp(host);
    app.mount(container);

    return {
      app,
      container,
      updates,
      async emitArkValue(next: string[]) {
        const root = selectRootInstance(container);
        const handler = root.vnode.props?.["onUpdate:modelValue"];
        if (typeof handler !== "function") throw new Error("update handler is missing");
        (handler as (value: string[]) => void)(next);
        await nextTick();
      },
    };
  }

  it("normalizes an empty scalar model to selection list", () => {
    const select = mountSelect(false, "");

    expect(selectRootInstance(select.container).vnode.props?.modelValue).toEqual([]);
    select.app.unmount();
  });

  it("reduces Ark's single-value list to a scalar", async () => {
    const select = mountSelect();
    await select.emitArkValue(["vue"]);

    expect(select.updates).toEqual(["vue"]);
    select.app.unmount();
  });

  it("keeps selection list for multiple selection", async () => {
    const select = mountSelect(true);
    await select.emitArkValue(["react", "vue"]);

    expect(select.updates).toEqual([["react", "vue"]]);
    select.app.unmount();
  });
});
