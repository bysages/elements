import { Progress as ArkProgress } from "@ark-ui/vue/progress";
import { injectComponentStyle } from "@bysages/core/styling";
import {
  computed,
  defineComponent,
  h,
  type Component,
  type PropType,
  type SetupContext,
} from "vue";

import { defineFamily } from "../../internal/family";
import { useElementId } from "../../internal/id";

/** Progress, dressed in the paper-and-ink system: a quiet hairline
 * groove that the primary ink fills at the machine's pace. The parts — Root, Label, ValueText, Track, Range, View, Circle,
 * CircleTrack, CircleRange. */
const ProgressRoot = defineComponent({
  name: "SProgressRoot",
  inheritAttrs: false,
  props: {
    /** One rung of the groove ladder — the track's thickness. */
    size: { type: String as PropType<"sm" | "md" | "lg">, default: "md" },
  },
  setup(props, { attrs, slots }) {
    injectComponentStyle("progress");
    const id = useElementId("progress", attrs);

    return () => h(ArkProgress.Root, { ...attrs, id: id.value, "data-size": props.size }, slots);
  },
});

/** The complete progress behind one value: a labelled linear groove by
 * default, with circular and dashboard dials for compact status. */
const ProgressFacade = defineComponent({
  name: "SProgress",
  props: {
    modelValue: { type: Number, default: undefined },
    defaultValue: { type: Number, default: undefined },
    min: { type: Number, default: undefined },
    max: { type: Number, default: undefined },
    label: { type: String, default: undefined },
    variant: {
      type: String as PropType<"linear" | "circle" | "dashboard">,
      default: "linear",
    },
    size: { type: String as PropType<"sm" | "md" | "lg">, default: "md" },
  },
  emits: {
    "update:modelValue": (_value: number | null) => true,
  },
  setup(props, { attrs, emit }: SetupContext) {
    // Ark exposes percent only through the inline geometry of its SVG range,
    // so the dashboard derives the same measure from the facade props to
    // drive a CSS gradient.
    const dashboardPercent = computed(() => {
      const min = props.min ?? 0;
      const max = props.max ?? 100;
      const value = props.modelValue ?? props.defaultValue ?? min + (max - min) / 2;
      const percent = ((value - min) / (max - min)) * 100;

      return !Number.isFinite(percent) ? 0 : Math.min(100, Math.max(0, percent));
    });

    return () =>
      h(
        ProgressRoot,
        {
          ...attrs,
          size: props.size,
          "data-variant": props.variant,
          defaultValue: props.defaultValue,
          modelValue: props.modelValue,
          min: props.min,
          max: props.max,
          "onUpdate:modelValue": (value: number | null) => emit("update:modelValue", value),
        },
        () => [
          ...(props.label ? [h(ArkProgress.Label, () => props.label)] : []),
          props.variant === "dashboard"
            ? h(
                "div",
                {
                  "data-scope": "progress",
                  "data-part": "view",
                  "data-view": "dashboard",
                },
                () => [
                  h("div", {
                    "aria-hidden": "true",
                    "data-scope": "progress",
                    "data-part": "dash-ring",
                    style: { "--percent": String(dashboardPercent.value) },
                  }),
                  h(ArkProgress.ValueText),
                ],
              )
            : props.variant === "circle"
              ? h(ArkProgress.View as never, { view: "circle" }, () => [
                  h(ArkProgress.Circle, () => h(ArkProgress.CircleRange)),
                ])
              : h(ArkProgress.Track, () => h(ArkProgress.Range)),
        ],
      );
  },
});

export const Progress = defineFamily(ProgressFacade, {
  ...ArkProgress,
  Root: ProgressRoot,
} as unknown as { Root: Component } & Record<string, Component>) as typeof ProgressFacade &
  Omit<typeof ArkProgress, "Root"> & { Root: typeof ProgressRoot };
