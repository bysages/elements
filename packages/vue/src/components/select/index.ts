import { useFieldContext } from "@ark-ui/vue/field";
import { createListCollection, Select as ArkSelect, useSelectContext } from "@ark-ui/vue/select";
import { injectComponentStyle } from "@bysages/core/styling";
import {
  computed,
  defineComponent,
  h,
  unref,
  type Component,
  type PropType,
  type SetupContext,
  type SlotsType,
} from "vue";

import { defineFamily } from "../../internal/family";
import { definePositioner, type FloatingPortalTarget } from "../../internal/floating";
import { iconNode } from "../../internal/icon";
import { useElementId } from "../../internal/id";
import { withPresenceEnter, withPresenceRoot } from "../../internal/presence";
import type { NativeSelectOption } from "./native";

/** Select, dressed in the paper-and-ink system: the trigger is the
 * whole control and its list dissolves open as a paper vessel, the checked
 * row taking the flat ink fill. The parts — Root, Label, Control,
 * Trigger, ValueText, Indicator, ClearTrigger, HiddenSelect, Positioner,
 * Content, List, Item, ItemText, ItemIndicator, ItemGroup, ItemGroupLabel. */

const SelectPositioner = definePositioner("SSelectPositioner", ArkSelect.Positioner);

/** Repeats the hidden form control because Ark's component appends a
 * display separator to every option's accessible label. */
const SelectHiddenSelect = defineComponent({
  name: "SSelectHiddenSelect",
  inheritAttrs: false,
  setup(_, { attrs }) {
    const context = useSelectContext();
    const field = useFieldContext();

    return () => {
      const select = unref(context);
      const collection = select.collection;
      return h(
        "select",
        {
          "aria-describedby": unref(field)?.ariaDescribedby,
          ...select.getHiddenSelectProps(),
          ...attrs,
        } as never,
        () => [
          select.value.length === 0 ? h("option", { value: "" }) : null,
          ...collection.items.map((item) =>
            h(
              "option",
              {
                key: item.value,
                value: collection.getItemValue(item),
                disabled: collection.getItemDisabled(item),
              },
              () => collection.stringifyItem(item) ?? "",
            ),
          ),
        ],
      );
    };
  },
});

const SelectRoot = defineComponent({
  name: "SSelectRoot",
  inheritAttrs: false,
  props: {
    /** One rung of the control-height ladder for the trigger. */
    size: { type: String as PropType<"sm" | "md" | "lg">, default: "md" },
  },
  setup(props, { attrs, slots }) {
    const id = useElementId("select", attrs);

    injectComponentStyle("select");

    // `as never` sidesteps the h() overload the collection prop's generic
    // cannot unroll — see the autocomplete preset for the same turn.
    return () =>
      h(
        withPresenceRoot(ArkSelect.Root as never),
        withPresenceEnter({ ...attrs, id: id.value, "data-size": props.size }),
        slots,
      );
  },
});

type SelectFacadeValue = string | string[];

type SelectParts = Omit<typeof ArkSelect, "Root" | "HiddenSelect"> & {
  Root: typeof ArkSelect.Root & typeof SelectRoot;
};

function toArkValue(value: SelectFacadeValue | undefined) {
  return value === undefined || value === "" ? [] : Array.isArray(value) ? value : [value];
}

/** The complete select behind one model value: options become the vessel's
 * rows, the label names the field when present, and single values reduce
 * the wrapped single-value list back to a scalar. */
const SelectFacade = defineComponent({
  name: "SSelect",
  props: {
    modelValue: { type: [String, Array] as PropType<SelectFacadeValue>, default: undefined },
    defaultValue: { type: [String, Array] as PropType<SelectFacadeValue>, default: undefined },
    options: { type: Array as PropType<NativeSelectOption[]>, required: true },
    multiple: { type: Boolean, default: false },
    deselectable: { type: Boolean, default: false },
    /** Show the clear-value control when the machine allows it. */
    clearable: { type: Boolean, default: true },
    disabled: { type: Boolean, default: false },
    invalid: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    readOnly: { type: Boolean, default: false },
    label: { type: String, default: undefined },
    /** Heading above the flat option list. */
    groupLabel: { type: String, default: undefined },
    placeholder: { type: String, default: undefined },
    name: { type: String, default: undefined },
    form: { type: String, default: undefined },
    autoComplete: { type: String, default: undefined },
    /** One rung of the control-height ladder for the trigger. */
    size: { type: String as PropType<"sm" | "md" | "lg">, default: "md" },
    portal: { type: [Boolean, String] as PropType<FloatingPortalTarget>, default: false },
  },
  slots: Object as SlotsType<{ item: { item: NativeSelectOption } }>,
  emits: {
    "update:modelValue": (_value: SelectFacadeValue) => true,
  },
  setup(props, { attrs, emit, slots }: SetupContext) {
    injectComponentStyle("select");
    const collection = computed(() => createListCollection({ items: props.options }));

    return () => {
      const collectionValue = collection.value;
      return h(
        SelectRoot,
        {
          ...attrs,
          size: props.size,
          autoComplete: props.autoComplete,
          collection: collectionValue,
          deselectable: props.deselectable,
          disabled: props.disabled,
          form: props.form,
          invalid: props.invalid,
          lazyMount: true,
          multiple: props.multiple,
          unmountOnExit: true,
          name: props.name,
          readOnly: props.readOnly,
          required: props.required,
          defaultValue: toArkValue(props.modelValue ?? props.defaultValue),
          ...(props.modelValue === undefined ? {} : { modelValue: toArkValue(props.modelValue) }),
          "onUpdate:modelValue": (value: string[]) =>
            emit("update:modelValue", props.multiple ? value : (value.at(0) ?? "")),
        } as never,
        () => [
          ...(props.label ? [h(ArkSelect.Label, () => props.label)] : []),
          h(ArkSelect.Control, () => [
            h(ArkSelect.Trigger, props.label ? {} : { "aria-label": props.placeholder }, () =>
              h(ArkSelect.ValueText, { placeholder: props.placeholder }),
            ),
            ...(props.clearable
              ? [h(ArkSelect.ClearTrigger, () => iconNode("x", { width: 14, height: 14 }))]
              : []),
            h(ArkSelect.Indicator, () => iconNode("chevrons-up-down", { width: 14, height: 14 })),
          ]),
          h(SelectPositioner, { portal: props.portal }, () =>
            h(ArkSelect.Content, () =>
              props.groupLabel
                ? h(ArkSelect.ItemGroup, () => [
                    h(ArkSelect.ItemGroupLabel, () => props.groupLabel),
                    ...collectionValue.items.map((item) =>
                      h(ArkSelect.Item, { key: item.value, item }, () => [
                        h(ArkSelect.ItemText, () => slots.item?.({ item }) ?? item.label),
                        h(ArkSelect.ItemIndicator, () =>
                          iconNode("check", { width: 14, height: 14 }),
                        ),
                      ]),
                    ),
                  ])
                : h(ArkSelect.List, () =>
                    collectionValue.items.map((item) =>
                      h(ArkSelect.Item, { key: item.value, item }, () => [
                        h(ArkSelect.ItemText, () => slots.item?.({ item }) ?? item.label),
                        h(ArkSelect.ItemIndicator, () =>
                          iconNode("check", { width: 14, height: 14 }),
                        ),
                      ]),
                    ),
                  ),
            ),
          ),
          h(SelectHiddenSelect),
        ],
      );
    };
  },
});

/** The complete select behind one model value: options become the vessel's
 * rows, the label names the field when present, and single values reduce
 * the wrapped single-value list back to a scalar. */
/* Ark's namespace is frozen — spread copies the members as data
 * properties so Root can be the sized wrapper while the rest stay
 * Ark's own parts. */
export const Select = defineFamily(SelectFacade, {
  ...ArkSelect,
  Root: SelectRoot,
  Positioner: SelectPositioner,
  HiddenSelect: SelectHiddenSelect,
} as unknown as {
  Root: Component;
  Positioner: Component;
  HiddenSelect: Component;
} & Record<string, Component>) as typeof SelectFacade &
  Omit<SelectParts, "Positioner" | "HiddenSelect"> & {
    Positioner: Component;
    HiddenSelect: Component;
  };

export { NativeSelect } from "./native";
export type { NativeSelectOption } from "./native";
